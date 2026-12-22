// Har chhote tool ki ek line. Page /tools/<topic>/<slug> par banta hai.
// Form lib/tools/forms.tsx mein, likha hua text lib/tools/content.ts mein.
export type ToolMeta = [topic: string, slug: string, group: string, name: string, description: string, words: string];

export const TOOL_META: ToolMeta[] = [
  ['developer', 'markdown-previewer', 'Format', 'Markdown Previewer', 'Write Markdown and see it rendered live, then export it as HTML or PDF', 'md editor gfm github readme preview render export'],
  ['developer', 'aes-encryption-decryption', 'Encode', 'AES Encryption & Decryption', 'Encrypt and decrypt text or files with AES: GCM, CBC, CTR, ECB, 128 to 256-bit keys', 'aes-256 aes-128 gcm cbc cipher encrypt decrypt iv key crypto'],
  ['developer', 'unix-timestamp-converter', 'Convert', 'Unix Timestamp Converter', 'Turn a Unix timestamp into a readable date and back', 'epoch time date'],
  ['text', 'remove-line-breaks', 'Clean up', 'Remove Line Breaks', 'Join broken lines from PDFs and emails into clean paragraphs', 'newline paragraph pdf copy'],
  ['money', 'sip-calculator', 'Invest', 'SIP Calculator', 'Estimate what a monthly SIP in rupees can grow to', 'mutual fund investment return'],
  ['health', 'water-intake-calculator', 'Diet & water', 'Water Intake Calculator', 'A rough daily water target from weight and activity', 'paani hydration'],
  ['security', 'password-generator', 'Passwords', 'Password Generator', 'Strong random passwords made on your own device', 'random secure'],
  ['math', 'percentage-calculator', 'Percent', 'Percentage Calculator', 'Percent of a number, what percent, and percent change', 'percent change increase'],
  ['files', 'jpg-to-png-converter', 'Image', 'JPG to PNG Converter', 'Convert one or many JPG photos to PNG without uploading them', 'jpeg image convert bulk'],
  ['files', 'png-to-jpg-converter', 'Image', 'PNG to JPG Converter', 'Convert one or many PNG images to JPG without uploading them', 'jpeg image convert bulk photo'],
  ['career', 'cgpa-to-percentage-calculator', 'Exams & marks', 'CGPA to Percentage Calculator', 'Convert CGPA with the CBSE 9.5 rule or your own multiplier', 'cbse marks university'],
  ['devotional', 'jaap-counter', 'Mantra & jaap', 'Jaap Counter', 'Tap to count mantra jaap, 108 beads to a mala', 'mala mantra naam japa जाप'],
  ['india', 'number-to-words-indian', 'Govt forms', 'Number to Words (Indian)', 'Write amounts in lakh and crore, in English and Hindi', 'rupees cheque lakh crore hindi'],
  ['kids', 'multiplication-table', 'Maths', 'Multiplication Table Maker', 'Make and print times tables (pahade) for any number', 'pahada table print'],
  ['business', 'qr-code-generator', 'QR & labels', 'QR Code Generator', 'Make QR codes for links, Wi-Fi, contacts, email, SMS and phone; add colours and a logo, export PNG, SVG or PDF', 'qr code maker wifi vcard batch csv logo png svg pdf'],
  ['business', 'qr-code-scanner', 'QR & labels', 'QR Code Scanner', 'Read a QR code with your camera or from a photo or screenshot', 'qr reader scan decode camera image wifi'],
  ['business', 'profit-margin-calculator', 'Profit & pricing', 'Profit Margin Calculator', 'Profit, margin and markup from cost and selling price', 'markup price shop'],
  ['creator', 'youtube-title-length-checker', 'YouTube', 'YouTube Title Length Checker', 'Count your title and preview where it may be cut off', 'video title seo'],
  ['property', 'bigha-to-acre-converter', 'Bigha/acre/gaj', 'Bigha to Acre Converter', 'Convert bigha to acre, hectare and gaj for your area', 'land zameen guntha'],
  ['farming', 'npk-fertilizer-calculator', 'Beej & khaad', 'NPK Fertilizer Calculator', 'Urea, DAP and MOP needed for a nutrient dose', 'khaad kisan urea dap'],
  ['vehicle', 'fuel-cost-calculator', 'Trip cost', 'Fuel Cost Calculator', 'Fuel needed and cost for a journey, split per person', 'petrol diesel mileage'],
  ['travel', 'time-zone-converter', 'Time zones', 'Time Zone Converter', 'See what a time in one country is in others', 'ist gmt meeting'],
  ['kitchen', 'recipe-scaler', 'Recipe scaler', 'Recipe Scaler', 'Change ingredient amounts for more or fewer people', 'servings cooking'],
  ['events', 'wedding-budget-calculator', 'Budget', 'Wedding Budget Calculator', 'Total your wedding costs and see cost per guest', 'shaadi event'],
  ['language', 'krutidev-to-unicode-converter', 'Fonts', 'Kruti Dev to Unicode Converter', 'Turn Kruti Dev font text into Unicode Hindi', 'hindi mangal typing font'],
  ['everyday', 'spin-wheel', 'Spin wheel & random', 'Spin Wheel', 'Spin a wheel to pick a name or choice at random', 'random picker'],
  ['seo', 'meta-tag-length-checker', 'Meta & snippets', 'Meta Tag Length Checker', 'Check title and description length with a search preview', 'serp snippet seo'],
  ['design', 'color-contrast-checker', 'Colors', 'Color Contrast Checker', 'Test text and background colours against WCAG', 'accessibility colour ratio'],
];
