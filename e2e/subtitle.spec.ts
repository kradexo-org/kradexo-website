import { expect, test } from '@playwright/test';
import { decode, fmt, parse, parseOffset, transform, twoPoint, write } from '../lib/subtitle';

const SRT = `1
00:00:01,000 --> 00:00:03,500
Namaste, kaise ho?

2
00:00:04,000 --> 00:00:06,250
मैं ठीक हूँ।
Aap batao.

3
01:00:00,000 --> 01:00:02,000
Last line`;

test('SRT: shift keeps text, multi-line and Hindi; output is valid SRT', () => {
  const d = parse(SRT);
  expect(d.cues.length).toBe(3);
  const { cues } = transform(d, 1, 2500);
  const out = write(d, cues);
  expect(out).toContain('00:00:03,500 --> 00:00:06,000\nNamaste, kaise ho?');
  expect(out).toContain('00:00:06,500 --> 00:00:08,750\nमैं ठीक हूँ।\nAap batao.');
  expect(out).toContain('01:00:02,500 --> 01:00:04,500');
  expect(parse(out).cues.map(c => c.text)).toEqual(d.cues.map(c => c.text));
});

test('negative shifts never produce negative times', () => {
  const d = parse(SRT);
  const r = transform(d, 1, -3200);
  expect(r.clamped).toBe(1); expect(r.dropped).toBe(0);
  expect(r.cues[0].start).toBe(0); expect(r.cues[0].end).toBe(300);
  const r2 = transform(d, 1, -4000);
  expect(r2.dropped).toBe(1); // the first cue ends at 3.5 s, so it is gone
  const out = write(d, r2.cues);
  expect(out).not.toMatch(/-\d/);
  expect(out.startsWith('1\n')).toBe(true); // renumbered
});

test('two-point sync stretches and shifts', () => {
  const d = parse(SRT);
  // the first line should be at 11 s, the last at 3610 s (a 1.0 stretch plus a 10 s shift)
  const f = twoPoint(d, 0, 11000, 2, 3600000 + 10000)!;
  expect(f.a).toBeCloseTo(1, 9); expect(f.b).toBeCloseTo(10000, 3);
  // 25 -> 23.976 fps style stretch
  const g = twoPoint(d, 0, 1000, 2, 3600000 * (24 / 25) + 1000)!;
  const t = transform(d, g.a, g.b).cues;
  expect(t[0].start).toBe(1000); expect(t[2].start).toBe(Math.round(3600000 * 24 / 25 + 1000));
  expect(twoPoint(d, 1, 0, 1, 5)).toBeNull();
});

test('WebVTT: header, cue ids and settings are kept; SRT/VTT conversion', () => {
  const v = parse('WEBVTT - demo\n\nNOTE a note\n\nintro\n00:01.000 --> 00:02.000 align:start\nHello\n\n00:03.000 --> 00:04.000\nWorld\n');
  expect(v.kind).toBe('vtt'); expect(v.cues.length).toBe(2);
  const out = write(v, transform(v, 1, 1000).cues);
  expect(out.startsWith('WEBVTT - demo')).toBe(true);
  expect(out).toContain('intro\n00:00:02.000 --> 00:00:03.000 align:start\nHello');
  const srt = write(v, v.cues, 'srt');
  expect(srt).toContain('1\n00:00:01,000 --> 00:00:02,000\nHello');
});

test('offset text, formatting and encodings', () => {
  expect(parseOffset('-1.5')).toBe(-1500); expect(parseOffset('1:02.5')).toBe(62500); expect(parseOffset('00:00:01,250')).toBe(1250); expect(parseOffset('abc')).toBeNull();
  expect(fmt(3723456, 'srt')).toBe('01:02:03,456'); expect(fmt(-5, 'vtt')).toBe('00:00:00.000');
  const utf8 = new TextEncoder().encode('1\n00:00:01,000 --> 00:00:02,000\nनमस्ते\n').buffer;
  expect(decode(utf8, 'auto').text).toContain('नमस्ते');
  const bom16 = new Uint8Array([0xff, 0xfe, ...[...'हाँ'].flatMap(c => [c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8])]).buffer;
  expect(decode(bom16, 'auto').text).toBe('हाँ');
  const latin = new Uint8Array([0x63, 0x61, 0x66, 0xe9]).buffer; // "café" in Windows-1252, not valid UTF-8
  expect(decode(latin, 'auto').text).toBe('café');
  expect(decode(latin, 'iso-8859-1').text).toBe('café');
});
