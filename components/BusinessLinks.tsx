const ALL: [string, string, string][] = [
  ['qr-code-generator', 'QR Code Generator', 'make QR codes'],
  ['qr-code-scanner', 'QR Code Scanner', 'read QR codes'],
  ['barcode-generator', 'Barcode Generator', 'make product and stock barcodes'],
  ['barcode-scanner', 'Barcode Scanner', 'read shop barcodes'],
  ['price-tag-maker', 'Price Tag Maker', 'print price tags with barcodes'],
];
// Links between the QR, barcode and price tag tools.
export function BusinessLinks({ current }: { current: string }) {
  return (
    <p className="hint related-tools">Related: {ALL.filter(a => a[0] !== current).map((a, i) => <span key={a[0]}>{i > 0 && ' · '}<a href={`/business/${a[0]}`}>{a[1]}</a> ({a[2]})</span>)}.</p>
  );
}
