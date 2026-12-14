// Nonogram puzzles (apni banayi hui tasveerein). '#' = bhara hua.
// Har puzzle ka sirf ek hi hal hona chahiye: e2e test ye jaanchta hai.
export const PUZZLES: { name: string; rows: string[] }[] = [
  { name: 'Heart', rows: ['.#.#.', '#####', '#####', '.###.', '..#..'] },
  { name: 'House', rows: ['..#..', '.###.', '#####', '##.##', '##.##'] },
  { name: 'Cup', rows: ['####.', '#####', '####.', '.##..', '####.'] },
  { name: 'Arrow', rows: ['..#..', '.###.', '#####', '..#..', '..#..'] },
  { name: 'Tree', rows: ['....##....', '...####...', '..######..', '...####...', '..######..', '.########.', '##########', '....##....', '....##....', '..######..'] },
  { name: 'Umbrella', rows: ['....##....', '..######..', '.########.', '##########', '##########', '....##....', '....##....', '....##....', '.#..##....', '.####.....'] },
  { name: 'Boat', rows: ['....#.....', '....##....', '....###...', '....####..', '....#####.', '....#.....', '##########', '.########.', '..######..', '##########'] },
];

/** Ek line ke lagaataar bhare hisson ki lambai, jaise "##.#" -> [2, 1]. */
export function clue(line: string): number[] {
  return line.split(/[^#]+/).filter(Boolean).map(run => run.length);
}

export const columns = (rows: string[]) => [...rows[0]].map((_, c) => rows.map(r => r[c]).join(''));

/** Clues se kitne hal bante hain (limit par ruk jaata hai). */
export function countSolutions(rows: string[], limit = 2): number {
  const width = rows[0].length;
  const all = Array.from({ length: 2 ** width }, (_, n) => n.toString(2).padStart(width, '0').replace(/0/g, '.').replace(/1/g, '#'));
  const options = rows.map(r => all.filter(o => clue(o).join() === clue(r).join()));
  const cols = columns(rows).map(clue);
  // Ab tak ki column patti clue se mel kha sakti hai?
  const fits = (part: string, want: number[], done: boolean) => {
    if (done) return clue(part).join() === want.join();
    const have = clue(part);
    const open = part.endsWith('#');
    return have.length <= want.length && have.every((h, i) => (i === have.length - 1 && open ? h <= want[i] : h === want[i]));
  };
  let found = 0;
  const walk = (picked: string[]) => {
    if (found >= limit) return;
    if (picked.length === rows.length) { found++; return; }
    for (const option of options[picked.length]) {
      const next = [...picked, option];
      const done = next.length === rows.length;
      if (cols.every((want, c) => fits(next.map(r => r[c]).join(''), want, done))) walk(next);
    }
  };
  walk([]);
  return found;
}
