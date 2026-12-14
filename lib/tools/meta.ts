// Har chhote tool ki ek line. Page /tools/<topic>/<slug> par banta hai.
// Form lib/tools/forms.tsx mein, likha hua text lib/tools/content.ts mein.
export type ToolMeta = [topic: string, slug: string, group: string, name: string, description: string, words: string];

export const TOOL_META: ToolMeta[] = [
  ['developer', 'unix-timestamp-converter', 'Convert', 'Unix Timestamp Converter', 'Turn a Unix timestamp into a readable date and back', 'epoch time date'],
  ['text', 'remove-line-breaks', 'Clean up', 'Remove Line Breaks', 'Join broken lines from PDFs and emails into clean paragraphs', 'newline paragraph pdf copy'],
  ['money', 'sip-calculator', 'Invest', 'SIP Calculator', 'Estimate what a monthly SIP in rupees can grow to', 'mutual fund investment return'],
  ['health', 'water-intake-calculator', 'Diet & water', 'Water Intake Calculator', 'A rough daily water target from weight and activity', 'paani hydration'],
  ['security', 'password-generator', 'Passwords', 'Password Generator', 'Strong random passwords made on your own device', 'random secure'],
  ['math', 'percentage-calculator', 'Percent', 'Percentage Calculator', 'Percent of a number, what percent, and percent change', 'percent change increase'],
];
