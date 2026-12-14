const PATHS: Record<string, string> = {
  game: 'M7 8h10a5 5 0 0 1 4.9 6l-.6 3a2.4 2.4 0 0 1-4.2 1.100L15 16H9l-2.100 2.100a2.4 2.4 0 0 1-4.200-1.100l-.6-3A5 5 0 0 1 7 8zM7 11v4M5 13h4M16 12h.010M18 14h.010',
  puzzle: 'M9 4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v6h-5a2 2 0 1 0-4 0H4v-5a2 2 0 1 0 0-4V4z',
  phone: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2',
  board: 'M4 4h16v16H4zM4 12h16M12 4v16M4 4l16 16M20 4L4 20',
  text: 'M4 6h16M4 12h10M4 18h13',
  image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9h.01',
  rupee: 'M7 5h11M7 9h11M7 5c8 0 8 8 0 8l8 7',
  heart: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z',
  cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
  diya: 'M3 13h18c-1 5-5 7-9 7s-8-2-9-7zM12 3c3 3 3 6 0 7-3-1-3-4 0-7z',
  pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  blocks: 'M4 13h7v7H4zM13 13h7v7h-7zM8 4h8v7H8z',
  bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
  video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  sprout: 'M12 21v-9M12 12C12 7 8 6 4 6c0 4 3 7 8 6zM12 14c0-5 4-7 8-7 0 4-3 8-8 7z',
  car: 'M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v3M17 16v3',
  plane: 'M21 3L3 11l7 3 3 7zM10 14l5-5',
  pot: 'M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 10h18M9 6V4M15 6V4',
  ring: 'M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM9 10L8 5h8l-1 5',
  lock: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19',
  sigma: 'M17 5H7l6 7-6 7h10',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  palette: 'M12 3a9 9 0 1 0 0 18c2 0 1-3 2-4s7 1 7-5c0-5-4-9-9-9zM7 11h.01M10 7h.01M15 7h.01',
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
