// Bina compression wala ZIP: JPG/PNG pehle se compressed hote hain, isliye library ki zaroorat nahi.
const TABLE = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const crc32 = (data: Uint8Array) => {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = TABLE[(c ^ data[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

export async function zip(files: { name: string; blob: Blob }[]): Promise<Blob> {
  const body: BlobPart[] = [];
  const index: BlobPart[] = [];
  let offset = 0;
  let indexSize = 0;
  for (const file of files) {
    const data = new Uint8Array(await file.blob.arrayBuffer());
    const name = new TextEncoder().encode(file.name);
    // version, UTF-8 flag, method 0, time, date (1980-01-01), crc, sizes, name length
    const common = new DataView(new ArrayBuffer(26));
    [20, 0x0800, 0, 0, 0x21].forEach((v, i) => common.setUint16(i * 2, v, true));
    common.setUint32(10, crc32(data), true);
    common.setUint32(14, data.length, true);
    common.setUint32(18, data.length, true);
    common.setUint16(22, name.length, true);
    const local = new Uint8Array(30);
    local.set([0x50, 0x4b, 3, 4]);
    local.set(new Uint8Array(common.buffer), 4);
    const entry = new DataView(new ArrayBuffer(46));
    new Uint8Array(entry.buffer).set([0x50, 0x4b, 1, 2, 20, 0]);
    new Uint8Array(entry.buffer).set(new Uint8Array(common.buffer), 6);
    entry.setUint32(42, offset, true);
    body.push(local, name, data);
    index.push(entry.buffer, name);
    offset += 30 + name.length + data.length;
    indexSize += 46 + name.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, indexSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...body, ...index, end.buffer], { type: 'application/zip' });
}
