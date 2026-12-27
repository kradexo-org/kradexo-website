import { expect, test } from '@playwright/test';
import { firstChord, isChord, isChordLine, shiftChordLine, transposeChord, transposeText } from '../lib/chords';

test('chord recognition: complex and slash chords yes, words no', () => {
  for (const c of ['C', 'Am', 'F#m7b5', 'Bbmaj7', 'Dsus4', 'Gadd9', 'E7#9', 'C/G', 'D/F#', 'Am7/G', 'Cmaj9', 'Fdim', 'Gaug', 'A6/9', 'Cm(maj7)', 'B♭', 'Edim7', 'Asus2']) expect(isChord(c), c).toBe(true);
  for (const w of ['Hello', 'Am I', 'And', 'Be', 'Dad', 'Add', 'Bad', 'Cat', 'a', 'am', 'Gone', 'Eat', 'Face']) expect(isChord(w), w).toBe(false);
});

test('a lyric line with the word A or Am is left alone', () => {
  const lyric = ['A man walks home', 'Am I dreaming', 'A', 'I am', 'E major is nice', 'Dm or not Dm'];
  // a lone "A" cannot be told from a chord line, so lyric lines of one word are the known limit; the others must not change
  for (const l of lyric.filter(x => x !== 'A')) expect(isChordLine(l), l).toBe(false);
  const text = 'C        G\nA man walks home\nAm       F\nAm I dreaming';
  expect(transposeText(text, 2, 'sharps')).toBe('D        A\nA man walks home\nBm       G\nAm I dreaming');
});

test('transposing: sharps, flats, slash and complex chords', () => {
  expect(transposeChord('C', 1, 'sharps')).toBe('C#'); expect(transposeChord('C', 1, 'flats')).toBe('Db');
  expect(transposeChord('Am7/G', 2, 'sharps')).toBe('Bm7/A');
  expect(transposeChord('F#m7b5', 1, 'sharps')).toBe('Gm7b5');
  expect(transposeChord('Bb', 2, 'keep')).toBe('C'); expect(transposeChord('Bb', 3, 'keep')).toBe('Db'); expect(transposeChord('A', 1, 'keep')).toBe('A#');
  expect(transposeChord('Cmaj7', -1, 'sharps')).toBe('Bmaj7');
  expect(transposeChord('E', 12, 'sharps')).toBe('E'); expect(transposeChord('E', -13, 'sharps')).toBe('D#');
  expect(transposeChord('Dsus4/A', 5, 'flats')).toBe('Gsus4/D');
  // round trip
  for (let n = -11; n <= 11; n++) expect(transposeChord(transposeChord('Gmaj7', n, 'sharps'), -n, 'sharps')).toBe('Gmaj7');
});

test('alignment: chords stay over the same syllable; longer chords push right only when needed', () => {
  const lyric = 'Twinkle little star';
  const chords = 'C      F      G';
  const up = shiftChordLine(chords, 1, 'sharps'); // C# F# G#
  expect(up).toBe('C#     F#     G#');
  expect(up.indexOf('F#')).toBe(chords.indexOf('F'));
  expect(shiftChordLine('Am G', 1, 'sharps')).toBe('A#m G#'); // grew by one, so the next shifts right by one
  expect(shiftChordLine('  C   G7', 0, 'sharps')).toBe('  C   G7');
  expect(lyric.length).toBeGreaterThan(0);
});

test('ChordPro, bars and key', () => {
  expect(transposeText('[C]Hello [G7]world [Am]again', 2, 'sharps')).toBe('[D]Hello [A7]world [Bm]again');
  expect(isChordLine('| Am | F | C | G |')).toBe(true);
  expect(transposeText('| Am | F |', 3, 'flats')).toBe('| Cm | Ab |');
  expect(firstChord('Verse\nG   D\nlyrics')).toBe('G');
  expect(transposeText('Verse 1\n', 5, 'sharps')).toBe('Verse 1\n');
});
