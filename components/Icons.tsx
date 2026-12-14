const PATHS: Record<string, string> = {
  game: 'M7 8h10a5 5 0 0 1 4.9 6l-.6 3a2.4 2.4 0 0 1-4.2 1.100L15 16H9l-2.100 2.100a2.4 2.4 0 0 1-4.200-1.100l-.6-3A5 5 0 0 1 7 8zM7 11v4M5 13h4M16 12h.010M18 14h.010',
  puzzle: 'M9 4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v6h-5a2 2 0 1 0-4 0H4v-5a2 2 0 1 0 0-4V4z',
  phone: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2',
  board: 'M4 4h16v16H4zM4 12h16M12 4v16M4 4l16 16M20 4L4 20',
  house: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
  slab: 'M3 9l9-4 9 4-9 4zM3 9v5l9 4 9-4V9M12 13v5',
  stones: 'M4 18l2-5 5 1 1 4zM12 18l2-6 5 2 1 4zM8 11l2-5 5 1 1 4-4 1z',
  pavers: 'M3 4h8v7H3zM13 4h8v7h-8zM7 13h10v7H7zM3 13h2v7H3zM19 13h2v7h-2z',
  leaf: 'M5 19C5 9 11 5 20 4c0 10-5 15-13 15M5 20c2-5 5-8 10-11',
  fence: 'M5 21V7l2-3 2 3v14M15 21V7l2-3 2 3v14M3 10h18M3 16h18',
  wall: 'M3 5h18v14H3zM3 10h18M3 14.5h18M9 5v5M15 10v4.5M9 14.5V19',
  roller: 'M4 4h13v5H4zM17 6h3v6h-8v3M11 15h2v6h-2z',
  floor: 'M3 4h18v16H3zM3 9h18M3 15h18M9 4v5M15 9v6M9 15v5',
  ruler: 'M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2',
  batten: 'M3 3h18v18H3zM8 3v18M12 3v18M16 3v18',
  braces: 'M9 4c-3 0-2 4-3 6l-2 2 2 2c1 2 0 6 3 6M15 4c3 0 2 4 3 6l2 2-2 2c-1 2 0 6-3 6',
};

export function Icon({ name }: { name: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
