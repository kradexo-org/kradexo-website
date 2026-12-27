// New pages that are built and live but kept out of the sitemap for now: add only about 10-15 URLs a day.
// Released so far: the 9 image tools, the /image hub, barcode generator and barcode scanner.
// To release a page, delete its line. The pages stay reachable from the site and from the home page.
export const HELD = new Set<string>([
  '/career/typing-master', 
  '/games/tambola-ticket-generator', '/design/photo-to-cross-stitch-pattern', '/property/plot-area-calculator',
  '/kids/hindi-tracing-worksheet-maker', '/games/dumb-charades-generator', '/business/price-tag-maker', '/events/family-tree-maker', '/career/omr-sheet-maker',
  '/devotional/online-tanpura', '/creator/subtitle-shifter', '/creator/chord-transposer', '/career/question-paper-maker', 
]);
