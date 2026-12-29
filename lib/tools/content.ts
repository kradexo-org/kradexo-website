// Har tool page ka apna likha hua text. Template se bhara text mat daalo.
export type Article = {
  lead: string;
  how: string[];
  faq: [string, string][];
  sources?: [string, string][];
};

export const ARTICLES: Record<string, Article> = {
  'unix-timestamp-converter': {
    lead: 'Paste a timestamp to see the date, or pick a date to get the timestamp.',
    how: [
      'A Unix timestamp counts the seconds since 1 January 1970, 00:00 UTC. Servers, databases and log files store time this way because it is a single number with no time zone attached.',
      'Paste a number into the first box. A 10 digit value is read as seconds, a 13 digit value as milliseconds, which is what JavaScript and many APIs use. You see the same moment in UTC, in your own time zone and in ISO 8601 form.',
      'To go the other way, choose a date and time in the second box. It is read as your local time, and both the seconds and milliseconds values are shown.',
    ],
    faq: [
      ['Why is my date in 1970?', 'A small number is being read as seconds shortly after the start. Check that you copied the whole value.'],
      ['What is the year 2038 problem?', 'Systems that keep the timestamp in a signed 32 bit integer overflow on 19 January 2038. Modern systems use 64 bits.'],
      ['Does a timestamp have a time zone?', 'No. The same number means the same instant everywhere. The zone only matters when it is printed.'],
    ],
  },
  'remove-line-breaks': {
    lead: 'Paste text with broken lines and copy it back as normal paragraphs.',
    how: [
      'Text copied from a PDF, a scanned page or an old email often has a line break at the end of every printed line. It looks fine there and falls apart when you paste it into a document or a form.',
      'This tool joins those lines with a single space. With "Keep paragraphs" on, a blank line is still treated as the start of a new paragraph, so the structure of your text survives. Turn it off when you want everything on one line, for example a list of values for a single cell.',
      '"Rejoin hyphenated words" repairs words that were split across two lines, such as "infor-" followed by "mation". Leave it off if your text has real hyphens at line ends.',
    ],
    faq: [
      ['Is my text uploaded?', 'No. It is processed in your browser and disappears when you close the page.'],
      ['What happens to double spaces?', 'They are reduced to one while the lines are joined.'],
      ['Can it handle Hindi text?', 'Yes. Devanagari and other scripts are kept as they are.'],
    ],
  },
  'sip-calculator': {
    lead: 'Enter the monthly amount, the return you want to assume and the number of years.',
    how: [
      'A Systematic Investment Plan puts a fixed amount into a mutual fund every month. Each instalment buys units at that month\'s price and grows for the time that remains, so early instalments do most of the work.',
      'The calculator treats each instalment as paid at the start of the month and compounds monthly: value = P × ((1 + r)^n − 1) / r × (1 + r), where P is the monthly amount, r the yearly rate divided by 12, and n the number of months.',
      'The return is your assumption, not a promise. Markets move, and a fund can fall as well as rise. Try a lower rate too, and remember that the figure shown is before tax and does not include inflation.',
    ],
    faq: [
      ['What return should I assume?', 'No rate is guaranteed. Compare a cautious figure with a hopeful one and plan around the cautious result.'],
      ['Does it include expense ratio or exit load?', 'No. Those reduce what you actually receive.'],
      ['Is this investment advice?', 'No. It is arithmetic. Read the scheme documents or speak to a registered adviser before investing.'],
    ],
  },
  'water-intake-calculator': {
    lead: 'A starting point for daily water, based on your weight, exercise and weather.',
    how: [
      'The estimate uses a common rule of thumb of 30 to 35 ml per kilogram of body weight, then adds about 350 ml for every 30 minutes of exercise and 500 ml for a hot day.',
      'Treat it as a rough range, not a prescription. Food such as fruit, dal, curd and soup also gives you water, and so do tea and buttermilk. India\'s ICMR-NIN dietary guidance speaks of about eight glasses, roughly 2 litres, for a healthy adult, more in heat and during hard work.',
      'Your body gives a simple signal: pale yellow urine usually means you are drinking enough, and dark urine or a dry mouth means you should drink more. Spread it through the day instead of drinking a lot at once.',
    ],
    faq: [
      ['I have kidney or heart trouble. Can I use this?', 'No. Some conditions need a fluid limit. Follow your doctor\'s advice.'],
      ['Can I drink too much water?', 'Yes. Very large amounts in a short time can be dangerous.'],
      ['Does it apply to children?', 'No. This estimate is meant for adults.'],
    ],
    sources: [['ICMR-NIN Dietary Guidelines for Indians', 'https://nin.res.in/downloads/DietaryGuidelinesforNINwebsite.pdf']],
  },
  'image-to-base64': {
    lead: 'Turn an image into Base64 for HTML, CSS, Markdown or JSON, or paste Base64 to get the image back. Nothing is uploaded.',
    how: [
      'Choose, drop or paste an image. You get the Base64 code straight away, with ready-made snippets for an HTML img tag, a CSS background, Markdown and JSON. Copy the one you need or download it as a text file.',
      'Base64 writes the bytes of a file as plain letters and digits, so an image can live inside HTML, CSS, an email or a JSON request instead of a separate file. The text is about a third bigger than the image, which is why it suits icons and small logos, not photos.',
      'To go the other way, switch to Base64 to Image and paste a data URL, a plain Base64 string or even a whole img tag. The tool reads the real image type from the bytes, shows a preview and lets you download the file.',
    ],
    faq: [
      ['Is my image uploaded?', 'No. It is read and converted in your browser, so private screenshots never leave your device.'],
      ['When should I inline an image?', 'For small icons and logos under about 10 KB, inlining saves a request. Larger images load faster as normal files that the browser can cache.'],
      ['Why does decoding fail?', 'The string is cut short, has extra characters, or is not an image. Copy the whole value, including any = at the end.'],
      ['Does it work with SVG?', 'Yes, in both directions, including URL-encoded SVG data URLs.'],
    ],
  },
  'color-picker': {
    lead: 'Pick a colour and get its HEX, RGB, HSL, HSV and CMYK codes, with lighter and darker shades and colours that go with it.',
    how: [
      'Click the big swatch to choose a colour, or type or paste a code into any box: a HEX value, rgb(), hsl(), HSV, CMYK or a CSS name such as tomato. Every other box updates at once, and each has its own Copy button.',
      'Pick from screen takes a colour from anywhere on your display, in Chrome and Edge on a computer. In any browser, Pick from an image lets you open a photo, logo or screenshot and click the exact pixel, with a zoom view to aim.',
      'Below the codes you see the closest colour name, how well white and black text read on it, ten lighter and darker shades, and matching sets such as complementary and triadic. Click any swatch to use it. Your recent colours are kept in this browser.',
    ],
    faq: [
      ['Why does CMYK print differently?', 'Screens mix light and printers mix ink. Treat CMYK here as a starting point and ask your printer for a proof.'],
      ['What do AA and AAA mean?', 'They are WCAG contrast levels. AA needs 4.5 to 1 for normal text, AAA needs 7 to 1.'],
      ['Why is Pick from screen missing?', 'Only Chromium browsers on a computer offer it. Use Pick from an image instead.'],
      ['Is my image uploaded?', 'No. It is drawn in your browser and never leaves your device.'],
    ],
  },
  'merge-pdf': {
    lead: 'Join several PDF files into one, in the order you choose. It works in your browser, so your documents are never uploaded.',
    how: [
      'Choose or drop your PDFs. Each one shows its first page, its page count and its size. Drag them into the order you want, or use the arrow buttons, and remove any you added by mistake.',
      'To use only part of a file, type its pages in the Pages box, such as 1-3, 5 or 8-, which means page 8 to the end. Leave it empty to keep every page. You can also add a single PDF and pick pages from it.',
      'Press Merge and download the new file. Pages are copied as they are, so text stays sharp and searchable, and links and fonts are kept.',
    ],
    faq: [
      ['Are my files uploaded?', 'No. Everything happens in your browser, which makes it safe for contracts, statements and ID documents.'],
      ['Is there a limit?', 'Up to 50 files and 200 MB in total. Very large files depend on your device memory.'],
      ['Why is one file refused?', 'It is password-protected or damaged. Open it, save or print it as a new PDF without a password, and add that copy.'],
      ['Does merging lower the quality?', 'No. Pages are copied without being redrawn or compressed.'],
    ],
  },
  'split-pdf': {
    lead: 'Pull pages out of a PDF, or split it into several files by range, one per page or every few pages. Nothing is uploaded.',
    how: [
      'Open a PDF and you see every page as a thumbnail. Choose how to split it. Extract pages makes one new PDF from the pages you click or type, which is also an easy way to drop pages you do not need.',
      'Split by ranges makes one file for each range you type, such as 1-3, 4-6, 7- for three files. Every page gives each page its own file, and Every N pages cuts the document into equal parts, such as chapters of 10 pages.',
      'Each page shows which new file it goes into, so you can check before you press the button. One result downloads as a PDF; several come together in a ZIP, numbered in order.',
    ],
    faq: [
      ['Is my PDF uploaded?', 'No. The pages are copied in your browser, so private documents stay on your device.'],
      ['Does splitting reduce quality?', 'No. Pages are copied exactly, with their text, images and links.'],
      ['What does 8- mean?', 'Page 8 to the last page. A range like -3 means pages 1 to 3.'],
      ['Why is my file refused?', 'It is password-protected or damaged. Save a copy without the password and open that.'],
    ],
  },
  'pdf-to-image': {
    lead: 'Turn the pages of a PDF into PNG or JPG images, at screen or print resolution. Your file is never uploaded.',
    how: [
      'Open a PDF and choose PNG or JPG, the resolution and which pages to convert. PNG keeps text and lines crisp. JPG makes much smaller files and suits scanned pages and photos; set its quality with the slider.',
      'Resolution decides the size in pixels: 72 DPI for chat and quick previews, 150 DPI for sharp images on screens, 300 DPI for printing. An A4 page at 150 DPI is about 1240 by 1754 pixels.',
      'Press Convert. Pages are drawn one by one, with a progress bar and a Cancel button for long documents. Download a single page, or all of them together in one ZIP, named by page number.',
    ],
    faq: [
      ['Is my PDF uploaded?', 'No. The pages are drawn in your browser, so the document never leaves your device.'],
      ['Why do some fonts look different?', 'A few PDFs use fonts the browser cannot read exactly. Text is still drawn, with the closest match.'],
      ['Why is the image big?', 'PNG at 300 DPI is large. Use JPG, or 150 DPI, for smaller files.'],
      ['Can I convert one page only?', 'Yes. Type its number in the Pages box, such as 3, or a range such as 2-4.'],
    ],
  },
  'gradient-generator': {
    lead: 'Make a CSS gradient by eye, then copy the CSS or Tailwind classes, or download it as a PNG or SVG image.',
    how: [
      'Choose linear, radial or conic. For linear, drag the dial, type an angle or press an arrow. For radial and conic, move the centre with the sliders; radial can be an ellipse or a circle.',
      'Colours sit on the bar under the preview. Click the bar to add a colour where you click, drag a marker to move it, or type an exact hex code and position in the list. You can use up to ten colours. Reverse flips the order, and Random or a preset gives you a starting point.',
      'The CSS updates as you work, with a plain colour first as a fallback, and Tailwind CSS v4 classes sit below it. Download a PNG at any size up to 8000 pixels for slides, wallpapers or social posts, or an SVG that stays sharp at any size. Copy link saves the exact gradient.',
    ],
    faq: [
      ['Why can I not download SVG for conic?', 'SVG has no conic gradients. Use the PNG download instead.'],
      ['Do gradients work in every browser?', 'Linear and radial work everywhere. Conic works in all current browsers.'],
      ['How do I make a hard edge?', 'Put two colours at the same position, such as 50% and 50%.'],
      ['Is anything uploaded?', 'No. The gradient and the images are made in your browser.'],
    ],
  },
  'pdf-to-word': {
    lead: 'Turn a PDF into a Word file you can edit, or one that looks exactly like the PDF. It runs in your browser, so the document is never uploaded.',
    how: [
      'Open a PDF and choose Editable text or Exact look. Editable text reads the words on each page and rebuilds paragraphs, headings, bold and italic, so you can change the wording in Word, Google Docs or LibreOffice. Exact look places each page in the Word file as a picture, so nothing moves, but the text cannot be edited.',
      'A PDF only records where each piece of text sits, not where paragraphs begin, so Editable text works best on documents that are mostly text, such as letters, reports and contracts. Tables, columns and images come out as plain paragraphs. Each PDF page starts on a new page in Word.',
      'A scanned PDF has no text inside it, only pictures of pages. The tool tells you when that happens and offers Exact look instead.',
    ],
    faq: [
      ['Is my PDF uploaded?', 'No. The conversion runs in your browser, so private documents stay on your device.'],
      ['Why does the layout change?', 'Word lays text out again by itself. Fonts missing on your computer are swapped for similar ones.'],
      ['Can it read scanned pages?', 'Not as text yet. Use Exact look to keep the scan in a Word file.'],
      ['Does it work with Google Docs?', 'Yes. Upload the .docx to Google Drive and open it with Google Docs.'],
    ],
  },
  'word-to-pdf': {
    lead: 'Turn a Word document into a PDF, with a preview first. It runs in your browser, so the file is never uploaded.',
    how: [
      'Open a .docx file and the tool lays it out page by page, with its fonts, headings, lists, tables, pictures, headers and footers. Check the preview, then choose how to save it.',
      'Save as PDF opens your browser’s print window with the document ready. Pick Save as PDF as the printer and press Save. This keeps the text sharp, searchable and selectable, and makes a small file. Download PDF directly skips the window and saves each page as a picture, which is quick but larger and the text cannot be selected.',
      'Fonts that are not on your device are replaced with similar ones, so a long document may break across pages a little differently from Word. Comments, tracked changes and some charts are not shown.',
    ],
    faq: [
      ['Is my document uploaded?', 'No. It is read and laid out in your browser and never leaves your device.'],
      ['Can I convert an old .doc file?', 'Not directly. Open it in Word or Google Docs, save it as .docx, then convert that.'],
      ['Why does my PDF look slightly different?', 'A font in the document is missing on this device. Install it, or embed fonts when you save in Word.'],
      ['Does it work on a phone?', 'Yes. On a phone, Save as PDF is in the print or share menu.'],
    ],
  },
  'svg-viewer': {
    lead: 'Paste SVG code or open an .svg file to see it straight away. Check its size and parts, zoom in, and catch mistakes. Nothing is uploaded.',
    how: [
      'Paste SVG code on the left, drop an .svg file, or press Open SVG. The preview updates as you type, so you can fix a path or a colour and see the change at once. Switch the background between a checkerboard, white, black or any colour to spot white icons and see transparent areas.',
      'Below the preview you see the drawing size, the viewBox, the file size and how many paths, shapes, text and images it has. If the code is broken, the tool names the line and the problem, and a click on the line number selects it. Clean up removes comments and the extra data design apps add.',
      'The tabs above the preview turn the same SVG into a PNG, a data URI for CSS, or a React or React Native component. Your SVG stays when you switch tabs.',
    ],
    faq: [
      ['Is my SVG uploaded?', 'No. It is read and drawn in your browser and never leaves your device.'],
      ['Why is part of my SVG missing?', 'It probably links to an image or font on another website. The tool tries to download it and tells you if that site does not allow it.'],
      ['Can I edit the SVG here?', 'Yes. Change the code on the left and the preview follows.'],
      ['Do scripts inside the SVG run?', 'No. Scripts and click actions are never run, which keeps the preview safe.'],
    ],
  },
  'svg-to-png': {
    lead: 'Turn an SVG into a sharp PNG, JPEG or WebP at any size. Images and fonts the SVG links to are included, and nothing is uploaded.',
    how: [
      'Paste SVG code or open an .svg file, then choose PNG, JPEG or WebP. Pick a scale from half size to eight times, or type an exact width or height in pixels: the other side follows so the shape never stretches. PNG and WebP can keep a transparent background, or you can fill it with any colour. JPEG always gets a colour.',
      'Most converters leave out pictures and web fonts that an SVG links to, because browsers do not load outside files when they turn an SVG into an image. This tool downloads them first and puts them inside the SVG, so they appear in your PNG. If a website does not allow that, you are told which file will be missing.',
      'The SVG as a browser shows it sits next to the real image you will download, so you can compare them before you press Download. Copy image puts it on your clipboard to paste into a document or chat.',
    ],
    faq: [
      ['Will the PNG be blurry?', 'No. SVG is drawn fresh at the size you choose, so a large PNG stays sharp.'],
      ['What is the largest size?', 'Up to 8,192 pixels on each side.'],
      ['Why is a font different in my PNG?', 'The font is not on this device. Convert text to outlines in your design app, or link it from Google Fonts.'],
      ['Is my file uploaded?', 'No. The conversion happens in your browser.'],
    ],
  },
  'svg-to-data-uri': {
    lead: 'Turn an SVG into a data URI you can paste into CSS or HTML, so the image needs no separate file. Nothing is uploaded.',
    how: [
      'Paste SVG code or open an .svg file and the data URI appears at once, with a CSS background line and an HTML image tag ready to copy. URL-encoded keeps the SVG readable and is usually the smallest, which makes it the best choice for CSS. Base64 works everywhere but is about a third bigger. The sizes of both are shown, so you can pick.',
      'Clean up first removes comments, editor data and extra spaces before encoding, which makes the result shorter. Browsers do not load outside images or fonts from a data URI, so if your SVG links to any, the tool downloads them and puts them inside first.',
      'The preview draws the SVG from the data URI itself, so you know the code you copy works.',
    ],
    faq: [
      ['When should I use a data URI?', 'For small icons and backgrounds, to save a network request. Large images are better as separate files.'],
      ['URL-encoded or Base64?', 'URL-encoded is smaller for most SVGs. Use Base64 if a tool or email client asks for it.'],
      ['Does it work in all browsers?', 'Yes. Every modern browser supports SVG data URIs.'],
      ['Is my SVG uploaded?', 'No. Everything runs in your browser.'],
    ],
  },
  'svg-to-react': {
    lead: 'Turn an SVG into a ready React component in JSX or TypeScript, with props passed through. Nothing is uploaded.',
    how: [
      'Paste SVG code or open an .svg file and get a component you can drop into your project. Attributes are converted the React way: class becomes className, stroke-width becomes strokeWidth, and inline styles become style objects. Comments and editor data are removed first.',
      'The component name comes from the file name, so arrow-left.svg becomes ArrowLeft, and you can change it. Choose TypeScript or JavaScript. Pass props through lets you set size, colour, a click handler or a class from outside. Use currentColor swaps fixed colours for the text colour, so one icon fits any theme. Remove fixed width and height lets CSS size it.',
      'Copy the code or download it as a .tsx or .jsx file. The preview shows the icon with your choices applied.',
    ],
    faq: [
      ['Does it need a library?', 'No. The component is plain React with no extra packages.'],
      ['How do I change the icon size?', 'Turn on Pass props through, then use it like <ArrowLeft width={24} height={24} />.'],
      ['What does currentColor do?', 'The icon takes the colour of the text around it, so CSS color changes it.'],
      ['Is my SVG uploaded?', 'No. The conversion runs in your browser.'],
    ],
  },
  'svg-to-react-native': {
    lead: 'Turn an SVG into a react-native-svg component for your iOS and Android app. Nothing is uploaded.',
    how: [
      'Paste SVG code or open an .svg file and get a component built on react-native-svg, which works in Expo and plain React Native. Tags become their components, such as Svg, Path, Circle and LinearGradient, and the right imports are written at the top.',
      'React Native does not understand CSS classes or style blocks, so inline styles are turned into props such as fill and stroke, and anything the library cannot draw is removed with a note telling you what changed. Choose TypeScript or JavaScript, pass props through to set size and colour from outside, use currentColor to follow a colour prop, and remove the fixed size to scale the icon freely.',
      'Copy the code or download it as a file. You need the react-native-svg package in your app.',
    ],
    faq: [
      ['How do I install react-native-svg?', 'Run npx expo install react-native-svg in an Expo app, or npm install react-native-svg in a plain React Native app.'],
      ['Why was part of my SVG removed?', 'react-native-svg cannot draw it, for example CSS in a style block. The notes list each change.'],
      ['How do I set the colour?', 'Turn on currentColor and pass a color prop to the component.'],
      ['Is my SVG uploaded?', 'No. Everything runs in your browser.'],
    ],
  },
  'qr-code-generator': {
    lead: 'Make a QR code for a link, Wi-Fi, contact, email, SMS or phone number. Change colours, add a logo and download PNG, SVG or PDF. Nothing is uploaded.',
    how: [
      'Pick what the code should do and fill in the form. The code updates as you type, and a scan test reads it back so you know it works before you print it.',
      'Error correction lets a damaged or partly covered code still scan: L is the smallest, H survives about 30% damage and is needed under a logo. The quiet zone is the plain border scanners need; keep at least 4 modules.',
      'Download PNG for screens and chat, SVG for print and design tools, or PDF for a print shop. Copy the image or share it straight from your phone.',
      'For many codes, switch to Batch and paste a list or open a CSV: content first, an optional file name second. You get every code in one ZIP.',
    ],
    faq: [
      ['Do these QR codes expire?', 'No. The content is inside the code itself, with no tracking link, so it works for as long as the link or details do.'],
      ['Is my Wi-Fi password sent anywhere?', 'No. Codes are made in your browser, and passwords are never kept in Recent codes.'],
      ['Why does the scan test fail?', 'The colours are too close, the logo is too big, or the level is too low. Use dark on light, a smaller logo, or level H.'],
      ['How big should I print it?', 'At least 2 cm wide. For posters, make it about a tenth of the scanning distance.'],
    ],
  },
  'qr-code-scanner': {
    lead: 'Scan a QR code with your camera, or read one from a photo or screenshot. It works in the browser with no app, and nothing is uploaded.',
    how: [
      'Press Scan with camera and allow camera access. Hold the code steady in the frame; it is read as soon as it is sharp. On a computer, upload, drop or paste a picture instead.',
      'The tool shows what kind of code it is. Links, Wi-Fi networks, contact cards, email, SMS and phone codes are split into their parts, so you can copy a Wi-Fi password or check a link before opening it.',
      'Your browser\'s own reader is used when it has one, with a built-in reader as backup, so it works on most phones and computers.',
    ],
    faq: [
      ['Is it safe to scan unknown codes?', 'Reading a code is safe; opening it may not be. Check the address shown before you open a link.'],
      ['Why is no code found?', 'The picture is blurred, too small, or cuts off the border. Move closer and keep the whole code in view.'],
      ['Does it read barcodes?', 'It reads QR codes only.'],
      ['Are photos uploaded?', 'No. Camera frames and images are read on your device.'],
    ],
  },
  'markdown-previewer': {
    lead: 'Write Markdown and see it rendered as you type. Export it as HTML or PDF, or save the .md file. Nothing leaves your device.',
    how: [
      'Type or paste Markdown on the left. The preview on the right follows as you type and scrolls with you. Switch to Write or Preview to give one side the whole width.',
      'It supports GitHub-flavoured Markdown: tables, task lists, strikethrough, autolinks and fenced code blocks with colours for common languages. A code block marked mermaid becomes a diagram.',
      'Use the buttons or Ctrl/⌘ + B, I and K for bold, italic and links. Open a .md file or drop one on the editor. Your draft is saved in this browser as you type.',
      'Save the .md file, export a standalone HTML page, copy the HTML, or print to PDF. Pick the GitHub, Plain or Dark style first; exports keep it.',
    ],
    faq: [
      ['Is my text uploaded?', 'No. Rendering, saving and exporting all happen in your browser.'],
      ['Is pasted HTML safe?', 'Scripts, event handlers and javascript: links are removed before the preview shows.'],
      ['Why does my diagram show an error?', 'The mermaid code has a mistake. Check the first line, such as graph LR or sequenceDiagram.'],
      ['How do I get a PDF?', 'Press Export PDF and choose Save as PDF in the print window.'],
    ],
  },
  'regex-tester': {
    lead: 'Test a regular expression against your text and see every match highlighted as you type, with groups, replace, split and a plain-English explanation. Works for JavaScript, Java and Android, and PCRE.',
    how: [
      'Pick the flavour, type the pattern and tick the flags: g for every match, i to ignore case, m for line anchors, s so the dot matches new lines. Matches light up in the text and are listed with their position and their named and numbered groups.',
      'Switch to Replace to preview a substitution, or Split to see the pieces. Tick Test each line separately to check a list of inputs, and add sample tabs to try the same pattern on different texts.',
      'Java and PCRE syntax such as (?i), (?P<name>), \\A and [[:alpha:]] is converted to run in your browser, and anything that behaves differently is flagged. Save patterns you use often, then copy ready code for JavaScript, Kotlin, Java, Python or PHP.',
    ],
    faq: [
      ['Does Java mode run a real Java engine?', 'No. It converts Java syntax to JavaScript, which matches for everyday patterns. Possessive quantifiers and atomic groups are approximated and flagged.'],
      ['Why does my pattern stop with a time-out?', 'It backtracks too much, usually from nested repeats like (a+)+. Make the repeated part more specific.'],
      ['Where are saved patterns kept?', 'In this browser only. Nothing is uploaded, and a shared link keeps the pattern after the # sign, which is never sent to a server.'],
    ],
  },
  'aes-encryption-decryption': {
    lead: 'Encrypt or decrypt text and files with AES. Pick the mode, key size and IV; nothing leaves your device.',
    how: [
      'AES uses one secret key to lock and unlock data. The key must be exactly 16, 24 or 32 bytes for AES-128, AES-192 or AES-256. Type it as text, hex or Base64, or press Generate key.',
      'Choose GCM for anything new. It adds a 16-byte tag, so a wrong key or changed data is caught instead of giving garbage. CBC and CTR hide the text but cannot detect changes. ECB is only for matching old systems: equal input blocks give equal output.',
      'Every mode except ECB needs an IV: 12 bytes for GCM, 16 for CBC and CTR. It need not be secret, but must be new for each message under the same key. Leave it empty and a random one is made. Save it, or tick "IV at the start" to carry it in front of the output.',
      'The output matches Java (AES/GCM/NoPadding, AES/CBC/PKCS5Padding), Node.js, Python and OpenSSL with the same key and IV. Text and files never leave your browser.',
    ],
    faq: [
      ['Is it safe to paste a real key here?', 'Everything runs on your device and nothing is sent. It keeps working offline once loaded. Still, prefer test keys.'],
      ['Why "wrong key, wrong IV, or the data was changed"?', 'The GCM tag check failed. Check the key and its encoding, the IV, whether the IV is at the start, and Base64 versus hex.'],
      ['PKCS5 or PKCS7 padding?', 'For AES they are the same. NoPadding needs input in whole 16-byte blocks.'],
      ['Can I use a password as the key?', 'A 16 or 32-character password as UTF-8 works, but short passwords are easy to guess. Prefer a generated key.'],
      ['How big a file can I encrypt?', 'Up to 200 MB, read into memory on your device.'],
    ],
  },
  'ekadashi-dates': {
    lead: '2026 और 2027 की सभी एकादशी व्रत की तारीखें, नाम और पक्ष के साथ। Every Ekadashi vrat date for 2026 and 2027 in one list.',
    how: [
      'एकादशी हर पक्ष की ग्यारहवीं तिथि है, इसलिए महीने में दो बार आती है। सूची में हर तारीख के साथ वार, एकादशी का नाम और शुक्ल या कृष्ण पक्ष दिया है। The next Ekadashi is highlighted when you open the page.',
      'Ekadashi is kept as a fast and broken on Dwadashi the next morning after sunrise. The date shown here is the day on which the vrat is observed in the common North India panchang, and it can differ from the day the tithi begins.',
      'The list for each year is on this page, so you can plan travel and fasting well ahead. Below it there is a short note for the Vaishnava sampradaya, who keep a few of these Ekadashi on the following day.',
    ],
    faq: [
      ['2026 में निर्जला एकादशी कब है?', 'निर्जला एकादशी 2026 में 25 जून को है। 2027 में यह 14 जून को पड़ती है।'],
      ['When is Devutthana Ekadashi?', 'Devutthana Ekadashi is on 20 November 2026 and on 10 November 2027. Vaishnava families keep it on 21 November 2026.'],
      ['मोक्षदा एकादशी कब है?', 'मोक्षदा एकादशी 20 दिसंबर 2026 को है, उसी दिन गीता जयंती भी है। 2027 में यह 9 दिसंबर को है।'],
      ['Why do some years have more than 24 Ekadashi?', 'A year with an adhika month has two extra Ekadashi, called Padmini and Parama. 2026 has them, on 27 May and 11 June.'],
      ['पारण कब करना चाहिए?', 'पारण द्वादशी तिथि में सूर्योदय के बाद किया जाता है। अपने शहर का सटीक समय आज का पंचांग पेज पर देखें।'],
    ],
  },
  'purnima-amavasya-dates': {
    lead: '2026 और 2027 की सभी पूर्णिमा और अमावस्या की तारीखें, उस दिन के त्योहार के साथ। Every Purnima and Amavasya date for 2026 and 2027.',
    how: [
      'पूर्णिमा पूरे चंद्रमा की रात है और अमावस्या बिना चंद्रमा की। दोनों की तारीखें अलग-अलग सूची में हैं, और अगर उसी दिन कोई त्योहार है तो वह तारीख के नीचे लिखा है। Purnima and Amavasya each have their own list for both years.',
      'Both tithis can begin the evening before and end the next afternoon, so the observed date is the day on which the tithi is considered, as in the common North India panchang. For a puja at a fixed hour, check the start and end time in the calendar tool.',
      'Use the lists to plan Satyanarayan katha, a holy dip, shraddha, or a monthly fast. A Monday Amavasya is called Somvati Amavasya, and the Amavasya of Pitru Paksha is Sarva Pitru Amavasya.',
    ],
    faq: [
      ['गुरु पूर्णिमा कब है?', 'गुरु पूर्णिमा 29 जुलाई 2026 को है। 2027 में यह 18 जुलाई को है।'],
      ['When is Sharad Purnima?', 'Sharad Purnima is on 25 October 2026 and on 14 October 2027.'],
      ['दिवाली की अमावस्या कब है?', 'दिवाली 8 नवंबर 2026 को है, जो कार्तिक की अमावस्या है। उससे अगली अमावस्या 9 नवंबर को पड़ती है, इसलिए दोनों तारीखें सूची में हैं।'],
      ['Which is Sarva Pitru Amavasya?', 'Sarva Pitru Amavasya, the last day of Pitru Paksha, is on 10 October 2026 and on 29 September 2027.'],
      ['Is Purnima the same as Poornima?', 'Yes, both spellings mean the full moon day. The list is the same.'],
    ],
  },
  'pradosh-sankashti-dates': {
    lead: 'प्रदोष व्रत, संकष्टी चतुर्थी और मासिक शिवरात्रि की 2026 और 2027 की तारीखें। Pradosh, Sankashti Chaturthi and Masik Shivaratri dates for 2026 and 2027.',
    how: [
      'प्रदोष व्रत शिव जी का व्रत है, जो त्रयोदशी की संध्या में रखा जाता है। संकष्टी चतुर्थी गणेश जी की है और कृष्ण पक्ष की चतुर्थी पर आती है। Each vrat has its own list, with the weekday and the name.',
      'The name of a Pradosh changes with the weekday: Soma Pradosh on Monday, Bhauma on Tuesday, Shani on Saturday, and so on. Sankashti Chaturthi has a different name in each month, and the vrat is broken after moonrise.',
      'Masik Shivaratri comes on Krishna Chaturdashi each month, and the one in Phalguna is Maha Shivaratri. Pradosh depends on the evening twilight, so its date can differ from the tithi at sunrise.',
    ],
    faq: [
      ['महाशिवरात्रि 2026 में कब है?', 'महाशिवरात्रि 15 फ़रवरी 2026 को है। 2027 में यह 6 मार्च को है।'],
      ['When is Karwa Chauth?', 'Karwa Chauth is on 29 October 2026 and on 18 October 2027. It falls on the same day as the Sankashti Chaturthi of that month.'],
      ['सोम प्रदोष का क्या महत्व है?', 'सोमवार को पड़ने वाला प्रदोष सोम प्रदोष कहलाता है और शिव पूजा के लिए खास माना जाता है। सूची में हर प्रदोष का वार लिखा है।'],
      ['How many Pradosh are there in a year?', 'There are about 24 to 26 in a year, two in each lunar month. The list shows 25 in 2026 and 25 in 2027.'],
      ['संकष्टी का व्रत कब खोलते हैं?', 'संकष्टी का व्रत चंद्रोदय के बाद खोला जाता है। अपने शहर का चंद्रोदय आज का पंचांग पेज पर देखें।'],
    ],
  },
  'naam-rashi': {
    lead: 'नाम के पहले अक्षर से राशि और नक्षत्र पद जानें, और उसी आवाज़ के बच्चों के नाम देखें। Find the rashi of a name from its first letter.',
    how: [
      'ऊपर नाम हिंदी या English में लिखें। पेज उसकी पहली आवाज़ पहचानकर बताता है कि वह किस नक्षत्र के किस पद में आती है और उससे कौन सी राशि बनती है। Type a name, or pick the first sound from the list.',
      'In the traditional method, the 27 nakshatras each have four padas, and every pada has one sound. That is 108 sounds in all, and each rashi covers nine of them. So the first sound of a name tells the rashi, without any birth chart.',
      'If you are choosing a name for a baby, pick the sound from the Rashi Calculator result, which uses the time of birth, and then look at the names listed here for that sound. This page is for names and sounds. It does not predict anything.',
    ],
    faq: [
      ['नाम राशि और जन्म राशि में क्या फर्क है?', 'जन्म राशि जन्म के समय चंद्रमा की स्थिति से तय होती है। नाम राशि नाम के पहले अक्षर से निकाली जाती है, और दोनों अलग हो सकती हैं।'],
      ['What is the rashi of the name Ram?', 'Ram starts with the sound Raa, which is in Chitra nakshatra, pada 3, and gives Tula rashi.'],
      ['बच्चे का नाम किस अक्षर से रखें?', 'बच्चे की जन्म कुंडली के नक्षत्र पद से जो अक्षर आता है, वह राशि कैलकुलेटर पर मिलता है। उसी अक्षर के नाम यहां सूची में हैं।'],
      ['Are all the sounds covered?', 'All 108 sounds are in the table. A few are rare, so the page asks you to choose from your family tradition for them.'],
      ['नाम आ से शुरू हो तो क्या करें?', 'पारंपरिक 108 आवाज़ों की सूची में आ नहीं है। ऐसे नाम के लिए सूची से अपने परिवार या पंडित की बताई आवाज़ चुनें।'],
    ],
  },
  'rashi-calculator': {
    lead: 'जन्म की तारीख और समय से चंद्र राशि, नक्षत्र, पद और नाम का पहला अक्षर निकालें। Find your Moon sign, nakshatra, pada and name letter from your birth date and time.',
    how: [
      'जन्म की तारीख और भारतीय समय डालें। पेज उस समय चंद्रमा की असली स्थिति निकालकर बताता है कि वह किस राशि और किस नक्षत्र में था। Enter your date and time of birth in Indian Standard Time.',
      'The zodiac is divided into twelve rashis of 30 degrees and 27 nakshatras of 13 degrees 20 minutes. Each nakshatra has four padas, and each pada has a name letter. The Moon sign is the rashi in which the Moon stood at birth, which is what Hindu astrology calls your rashi.',
      'The Moon changes rashi about every two and a half days, so the time matters. If you do not know it, the page shows whether the Moon changes rashi on that date and at what time. The calculation is Vedic, with the Lahiri ayanamsa, so it can differ from your Western Sun sign.',
    ],
    faq: [
      ['मेरी राशि कैसे पता करें?', 'अपनी जन्म की तारीख और समय डालें। ऊपर चंद्र राशि दिखेगी, और सूर्य राशि भी अलग से दी है।'],
      ['What is the difference between Moon sign and Sun sign?', 'The Moon sign is the rashi of the Moon at birth and is used for the name and horoscope in India. The Sun sign is the one in a Western newspaper, and the Vedic Sun sign is usually a month different.'],
      ['नाम का पहला अक्षर कैसे तय होता है?', 'जन्म नक्षत्र के पद से। हर नक्षत्र के चार पद हैं और हर पद का एक अक्षर है, जो पेज पर दिखता है।'],
      ['Is the result a prediction?', 'No. It only gives the position of the Moon from astronomy. How to use it in a name or a horoscope is for your pandit and your family tradition.'],
      ['क्या विदेश में जन्म पर यह चलेगा?', 'हां, पर समय भारतीय मानक समय में बदलकर डालें, क्योंकि गणना इसी समय पर आधारित है।'],
    ],
  },
  'hindu-calendar': {
    lead: 'हिंदू कैलेंडर 2026 और 2027: हर दिन की तिथि, त्योहार और व्रत, और किसी भी तारीख पर क्लिक करके पंचांग। A Hindu calendar of tithis, festivals and vrat days with Rahu Kaal and Choghadiya for each day.',
    how: [
      'साल और महीना चुनें, फिर ग्रिड में किसी भी तारीख पर क्लिक करें। उस दिन का हिंदू महीना, पक्ष, तिथि, नक्षत्र और त्योहार या व्रत खुल जाते हैं। An orange dot marks a festival and a green dot marks a vrat such as Ekadashi, Pradosh, Sankashti, Purnima or Amavasya.',
      'Under the date there are three tabs: Panchang with sunrise, sunset, Abhijit and Brahma Muhurta, Rahu Kaal with Gulika and Yamaganda, and the day and night Choghadiya table. Choose your city once and every time follows it.',
      'Dates follow the common North India panchang and can move by a day in another region, so confirm a vrat with your family tradition.',
    ],
    faq: [
      ['दिवाली 2026 कब है?', 'दिवाली 2026 में 8 नवंबर को है। धनतेरस 6 नवंबर और गोवर्धन पूजा 10 नवंबर को है।'],
      ['When is Holi in 2026 and 2027?', 'Holika Dahan is on 3 March 2026 and Holi on 4 March 2026. In 2027 Holika Dahan is on 21 March and Holi on 22 March.'],
      ['महाशिवरात्रि और दशहरा कब हैं?', 'महाशिवरात्रि 15 फ़रवरी 2026 और 6 मार्च 2027 को है। दशहरा 20 अक्टूबर 2026 और 9 अक्टूबर 2027 को है।'],
      ['Why does the Hindu month name differ from another calendar?', 'North India counts a month from Purnima to Purnima, while South and West India count from Amavasya to Amavasya. This page shows the North Indian name.'],
      ['Why is a festival sometimes a day apart in my city?', 'Many festivals depend on the tithi at a certain hour, such as evening or midnight, and cities differ by minutes.'],
    ],
    sources: [['DoPT: list of central government holidays for 2027', 'https://dopt.gov.in/static/uploads/2026/08/2ffd159748162a48c025f7e6ca5807d5.pdf']],
  },
  'aaj-ka-panchang': {
    lead: 'आज की तिथि, नक्षत्र, सूर्योदय और राहु काल अपने शहर के हिसाब से देखें। See today\'s tithi, nakshatra, sunrise and auspicious times for your city.',
    how: [
      'पंचांग रोज़ का हिंदू कैलेंडर है। यह पेज तिथि, वार और नक्षत्र के साथ सूर्योदय, सूर्यास्त, चंद्रोदय और दिन के शुभ और अशुभ समय एक जगह दिखाता है। Choose your city first, because every time here is counted from your local sunrise.',
      'A tithi is the angle between the Moon and the Sun, one tithi for every 12 degrees. The Moon\'s speed keeps changing, so a tithi can last from about 19 to 26 hours. The tithi running at sunrise names the day, and its start and end time are shown below it.',
      'Change the date to look ahead, for example the night before a festival. Times are in IST and come from the real positions of the Sun and the Moon, so they may differ from another panchang by about a minute.',
    ],
    faq: [
      ['तिथि और नक्षत्र कैसे गिने गए हैं?', 'सूर्य और चंद्रमा की असली स्थिति से, और नक्षत्र लाहिड़ी अयनांश से। सूर्योदय पर जो तिथि और नक्षत्र चल रहा हो, वही उस दिन का माना जाता है।'],
      ['Why does another site show a different tithi?', 'It may use another city or name the day by a tithi at a different hour. Festival dates also follow extra rules and regional customs, so confirm a vrat date with your family tradition.'],
      ['Is my location used?', 'No. You pick a city from the list, and the choice is saved only on your device.'],
      ['Which cities are covered?', 'Twenty large Indian cities for now. Choose the nearest one; places close by differ by only a few minutes.'],
    ],
  },
  'rahu-kaal-today': {
    lead: 'राहु काल, गुलिक और यमगण्ड का समय अपने शहर और तारीख के हिसाब से देखें। Find Rahu Kaal, Gulika and Yamaganda for your city.',
    how: [
      'राहु काल दिन का आठवाँ हिस्सा है। सूर्योदय से सूर्यास्त तक के समय को आठ बराबर भागों में बाँटा जाता है, और हर वार का एक भाग राहु काल माना जाता है। Rahu Kaal is one of eight equal parts of the daylight, and which part depends on the weekday.',
      'Daylight is longer in summer and shorter in winter, so the window moves and changes length through the year. A fixed slot such as "4:30 to 6 pm on Sunday" is only a rough guide. This page uses the real sunrise and sunset of your city.',
      'Many families avoid starting new work, a journey or a purchase during this window and wait until it passes. Work already under way can continue. Gulika and Yamaganda are counted the same way from other parts of the day, and are shown for those who follow them.',
    ],
    faq: [
      ['राहु काल कब आता है?', 'हर दिन एक बार, दिन के समय में। रविवार को यह शाम की ओर और सोमवार को सुबह के क़रीब आता है।'],
      ['Does it change with the city?', 'Yes. Sunrise and sunset differ by city, so the window shifts by several minutes between Mumbai, Delhi and Kolkata.'],
      ['Is Rahu Kaal the same as Rahu Kalam?', 'Yes, it is the same period. South India usually says Rahu Kalam and gives it great importance.'],
      ['Must I follow it every time?', 'This page only gives the time. How strictly to follow it is a matter of family tradition and your own judgement.'],
    ],
  },
  'choghadiya-today': {
    lead: 'दिन और रात की चौघड़िया तालिका देखें और शुभ समय चुनें। See which Choghadiya is running now and which ones are good.',
    how: [
      'चौघड़िया में दिन और रात को आठ-आठ बराबर भागों में बाँटा जाता है। हर भाग करीब डेढ़ घंटे का होता है और उसका एक नाम है: अमृत, शुभ, लाभ, चर, उद्वेग, रोग या काल। Choghadiya splits the day and the night into eight parts each.',
      'Amrit, Shubh and Labh are considered good for starting something. Chal is neutral and suits travel. Udveg, Rog and Kaal are usually avoided for a new beginning. The first part of the day depends on the weekday, and the night follows its own order.',
      'Choose your city and date. The day table runs from your city\'s sunrise to sunset, and the night table from sunset to the next sunrise. On today\'s date the running period is highlighted and refreshes every half minute.',
    ],
    faq: [
      ['चौघड़िया का मतलब क्या है?', 'चौघड़िया का अर्थ है चार घड़ी का समय। एक घड़ी करीब 24 मिनट की होती है, इसलिए हर भाग करीब डेढ़ घंटे का होता है।'],
      ['Why do the times differ from my calendar?', 'The parts are counted from the real sunrise and sunset of the city, which can differ by a minute or two between sources.'],
      ['Can I use it for a wedding or griha pravesh?', 'Choghadiya is mostly used for travel and small tasks. For a wedding, griha pravesh or another big ceremony, ask your pandit for a full muhurat.'],
      ['Do I need the night table?', 'Yes, if you start or travel after sunset. The night names run in a different order from the day.'],
    ],
  },
  'password-generator': {
    lead: 'Choose a length and what to include. A new password is made on your device.',
    how: [
      'The password is built with your browser\'s cryptographic random generator. It is never sent anywhere or saved by this page.',
      'Length matters more than clever substitutions. Sixteen characters or more is a good choice for email, banking and any account that can reset other accounts. Letters that look alike, such as l, I, 1, O and 0, are left out so that you can read and type the result.',
      'Use a different password for every site. If one site leaks, attackers try the same login elsewhere. A password manager remembers them for you, so you only have to remember one long master password. Turn on two step verification wherever it is offered.',
    ],
    faq: [
      ['Is it safe to generate a password on a website?', 'This one runs entirely in your browser. You can switch off your internet after the page loads and it still works.'],
      ['Should I change passwords often?', 'Change one when you suspect it has leaked, or if you reused it somewhere.'],
      ['What if a site refuses symbols?', 'Untick symbols and make the password a little longer.'],
    ],
  },
  'percentage-calculator': {
    lead: 'Three everyday percentage questions on one page.',
    how: [
      'The first box answers "what is 18% of 2,500?": multiply the number by the percentage and divide by 100. It is useful for discounts, tax and tips.',
      'The second answers "450 is what percent of 600?": divide the part by the whole and multiply by 100. Use it for marks, attendance or how much of a budget is spent.',
      'The third gives the change from one value to another: subtract the old value from the new one, divide by the old value and multiply by 100. A positive result is an increase and a negative result a decrease.',
    ],
    faq: [
      ['Why is a 50% rise followed by a 50% fall not zero?', 'The fall is taken from a bigger number. 100 rises to 150, and half of 150 leaves 75.'],
      ['What is a percentage point?', 'The plain difference between two percentages. Going from 10% to 12% is 2 points, which is a 20% increase.'],
      ['Can the starting value be zero?', 'Not for percent change, because nothing can be divided by zero.'],
    ],
  },
  "png-to-jpg-converter": { "lead": "Convert one PNG image or many at once to JPG, then download them one by one or all in a ZIP.", "how": [ "Your image is read by the browser, drawn onto a canvas and saved again as JPG. The file stays on your phone or computer the whole time, so private screenshots and documents are never sent to a server.", "You can pick up to 100 PNG files together, or drag them onto the box. Each file gets its own download link, and Download all puts every converted file into one ZIP.", "JPG is usually much smaller than PNG for photos, which helps with upload limits and email. It is lossy, so very fine text and sharp edges can look a little soft." ], "faq": [ [ "What happens to a transparent background?", "It becomes white, because JPG cannot store transparency." ], [ "Is there a file limit?", "Up to 100 files at a time. Very large images may be slow on an older phone." ], [ "Why did one file fail?", "It may not really be a PNG, or the file may be damaged." ] ] },
  "jpg-to-png-converter": { "lead": "Convert one JPG photo or many at once to PNG, then download them one by one or all in a ZIP.", "how": [ "Your photo is read by the browser, drawn onto a canvas and saved again as PNG. The file stays on your phone or computer the whole time, so private documents and family pictures are never sent to a server.", "PNG is lossless: saving it again and again does not add new blur. That helps when you want to edit an image, place text on it, or use a form or app that only accepts PNG. It cannot bring back detail that JPG compression already removed.", "Expect the PNG to be much bigger than the JPG, often several times. For sending photos over chat or email, keep the JPG." ], "faq": [ [ "Will the background become transparent?", "No. JPG has no transparency, so the picture looks the same after conversion." ], [ "Is location data kept?", "The new PNG is made from the picture only, so camera details and location stored in the JPG are not copied." ], [ "Why did one file fail?", "It may not really be a JPG. Some phones save HEIC photos, which this page does not read." ] ] },
  "cgpa-to-percentage-calculator": { "lead": "Enter your CGPA on a 10 point scale and choose the rule your board or college uses.", "how": [ "CBSE published an indicative conversion for its CGPA system: overall percentage = CGPA × 9.5. A CGPA of 8.2 therefore becomes 77.9%. The same multiplier applies to a single subject grade point.", "Universities do not all follow that rule. Many use CGPA × 10, others print their own formula on the back of the mark sheet or in the exam regulations, for example by subtracting a constant first. Choose your own multiplier if yours is different.", "Before you write a percentage in a job or admission form, check the instructions there. Some ask you to leave the CGPA as it is, and some ask for a certificate from the institute with the official conversion." ], "faq": [ [ "Is 9.5 valid for every exam?", "No. It is CBSE's own indicative figure." ], [ "Where does 9.5 come from?", "CBSE described it as derived from past results of students in the top grade bands." ], [ "Can I convert a 4 point GPA here?", "No. A 4 point scale works differently and needs the awarding institution's table." ] ], "sources": [ [ "CBSE circular with the 9.5 rule", "https://www.cbse.gov.in/circulars/cir24-2010.pdf" ] ] },
  "jaap-counter": { "lead": "हर जाप पर टैप करें। 108 पर एक माला पूरी होती है। Tap once for each repetition.", "how": [ "इस काउंटर को जपमाला की तरह इस्तेमाल करें: मंत्र या नाम बोलें और बड़े बटन को एक बार दबाएँ। 108 होते ही माला की गिनती एक बढ़ जाती है और फ़ोन अलग तरह से कंपन करता है।", "The count is saved on this device, so you can close the page and continue later. Nothing is sent to any server and no account is needed. Turn vibration or sound off if you want complete silence, and use the -1 button if you tapped by mistake.", "गिनती सिर्फ़ सहायता के लिए है। ध्यान मंत्र पर रहे, इसलिए आप स्क्रीन देखे बिना भी बटन दबा सकते हैं। कंप्यूटर पर बटन चुनकर Space दबाएँ।" ], "faq": [ [ "एक माला में 108 ही क्यों?", "हिंदू, बौद्ध और जैन परंपराओं में जपमाला आम तौर पर 108 मनकों की होती है। इसके अर्थ को लेकर कई मान्यताएँ हैं।" ], [ "Why does my phone not vibrate?", "Some browsers, including Safari on iPhone, do not allow web pages to vibrate." ], [ "Will the count be lost?", "It stays until you press Reset or clear your browser data." ] ] },
  "number-to-words-indian": { "lead": "Type an amount and get it in words, in English and Hindi.", "how": [ "Indian numbering groups digits differently from the international system. After the first three digits, every group has two: 1,25,075 is one lakh twenty-five thousand seventy-five. A hundred lakh make one crore.", "With \"Write as rupees\" ticked, the result reads the way it is written on a cheque or a receipt, starting with Rupees and ending with \"only\" or \"मात्र\", so that nothing can be added after it. Decimals are read as paise.", "Always compare the words with the figures before signing. If the two differ on a cheque, banks treat the amount in words as the important one, and may return the cheque." ], "faq": [ [ "How large a number can I enter?", "Up to 12 digits, which covers thousands of crores." ], [ "Can I type commas?", "Yes. Commas, spaces and the rupee sign are ignored." ], [ "What is 10 lakh in the international system?", "One million." ] ] },
  "multiplication-table": { "lead": "Choose the tables you want, then practise on screen or print them.", "how": [ "Pick the first and last table and how far each one should go. A child can start with 2 to 5 up to ten, and later move on to 11 to 20 up to twelve or more. The Print button gives a clean sheet with only the tables.", "Short daily practice works better than one long sitting. Read a table aloud, cover the answers and say them again, then ask the questions out of order. Point out patterns: the answers in the 5 table end in 5 or 0, and the digits of the 9 table add up to 9.", "Show that 4 × 6 is the same as 6 × 4. Once a child sees this, nearly half of the facts are already learned. Small objects such as buttons or beans, arranged in rows, make the idea visible." ], "faq": [ [ "पहाड़े कितने तक याद करने चाहिए?", "शुरुआत में 2 से 10 तक काफ़ी है। बाद में 20 तक बढ़ा सकते हैं।" ], [ "Can I print more than one table on a page?", "Yes. Up to 20 tables are laid out in columns." ], [ "Do I need to sign up?", "No." ] ] },
  "profit-margin-calculator": { "lead": "Enter what an item costs you and what you sell it for.", "how": [ "Margin and markup describe the same profit from two sides. Margin divides the profit by the selling price. Markup divides it by the cost. Buying at ₹400 and selling at ₹500 gives a 25% markup but a 20% margin.", "Mixing the two up is a common way to lose money. If you need a 20% margin, adding 20% to your cost is not enough. Divide the cost by 0.80 to find the price.", "Put every cost of getting that item sold into the cost price: transport, packing, payment charges, returns and wastage. A shop can show a healthy margin on paper and still struggle if rent, electricity and salaries are not covered by the total profit." ], "faq": [ [ "Should GST be included?", "Compare like with like: use both prices without GST, especially if you claim input credit." ], [ "Can margin be more than 100%?", "No, because profit cannot exceed the selling price. Markup can." ], [ "What does a loss look like?", "When the price is below cost, the page shows the loss per item and a negative margin." ] ] },
  "youtube-title-length-checker": { "lead": "Type your title to count it and preview a shortened version.", "how": [ "YouTube accepts titles of up to 100 characters. Viewers often see much less: phones, sidebars and search results cut long titles and add dots. The exact point depends on the screen, font size and even the letters used, so the previews here are estimates.", "Put the words that tell people what the video is about at the start. Move your channel name, episode number and extra phrases to the end, where losing them does no harm.", "Read the shortened preview on its own. If it still says what the viewer will get, the title works. If it stops before the point, rearrange it. Also make sure the title matches the video, because a misleading one loses viewers in the first seconds." ], "faq": [ [ "Do hashtags count towards the 100?", "Anything typed in the title box counts." ], [ "Does Hindi count differently?", "This page counts text units, and some Hindi letters with matras count as two or more. Trust the number YouTube Studio shows." ], [ "Is a shorter title always better?", "No. It needs to be clear; length alone does not decide anything." ] ], "sources": [ [ "YouTube Help: video title limit", "https://support.google.com/youtube/answer/57404" ] ] },
  "bigha-to-acre-converter": { "lead": "A bigha is not the same everywhere, so choose the place first.", "how": [ "An acre is a fixed unit of 4,046.86 square metres. A bigha is a traditional unit whose size changes between states, and in several states between districts and even villages. Using the wrong one can change the answer by half or more.", "The preset values come from government documents: 3,025 square yards for Punjab, about 1,339 square metres in Assam and 14,400 square feet in West Bengal. For Rajasthan, Uttar Pradesh, Bihar, Gujarat, Madhya Pradesh and other places, choose \"Other area\" and enter how many square yards (gaj) make one bigha where your land is.", "Ask the patwari, lekhpal or tehsil office for the local size, and check your land record. This page is for understanding and planning, not for a sale deed or a dispute." ], "faq": [ [ "कच्चा और पक्का बीघा क्या है?", "कई इलाक़ों में दो नाप चलते हैं। पक्का बीघा आम तौर पर कच्चे से बड़ा होता है, इसलिए पूछ लें कि सौदा किस नाप में है।" ], [ "How many gaj are in an acre?", "4,840 square yards." ], [ "How many square metres are in a hectare?", "10,000." ] ], "sources": [ [ "Punjab town planning document (1 bigha = 3025 sq yd)", "https://puda.punjab.gov.in/sites/default/files/Misc(1050-67_CTP(Pb)_SP-135_)449.pdf" ], [ "Assam Statistical Handbook", "https://des.assam.gov.in/sites/default/files/swf_utility_folder/departments/ecostat_medhassu_in_oid_3/this_comm/statistical_hand_book_assam_2018.pdf" ], [ "West Bengal Registration FAQ", "https://wbregistration.gov.in/" ] ] },
  "npk-fertilizer-calculator": { "lead": "Enter the nutrient dose recommended for your crop to get bag quantities.", "how": [ "Fertiliser advice is usually given as nutrients, such as N 50, P₂O₅ 25 and K₂O 12 kg per acre, while shops sell products. Urea contains 46% nitrogen. DAP contains 18% nitrogen and 46% phosphate. MOP contains 60% potash.", "The calculator first works out the DAP needed for phosphate, counts the nitrogen that DAP already supplies, fills the remaining nitrogen with urea, and adds MOP for potash.", "Get the dose from a soil test or your Krishi Vigyan Kendra, because it differs by crop, soil and season. Nitrogen is normally given in two or three split doses instead of all at sowing. More fertiliser than needed costs money and harms the soil." ], "faq": [ [ "मेरे पास SSP है, DAP नहीं। क्या करूँ?", "SSP में फ़ॉस्फेट कम होता है और नाइट्रोजन नहीं होता, इसलिए मात्रा अलग होगी। कृषि अधिकारी से पूछें।" ], [ "Is the bag size fixed?", "This page assumes 45 kg urea bags and 50 kg DAP and MOP bags. Check the bag you buy." ], [ "Does it include zinc or sulphur?", "No, only N, P and K." ] ], "sources": [ [ "Fertiliser (Control) Order, 1985", "https://development.delhi.gov.in/sites/default/files/development/pdf_files/fert_order_1985.pdf" ] ] },
  "fuel-cost-calculator": { "lead": "Distance, mileage and fuel price give you the cost of a trip.", "how": [ "Litres needed are the distance divided by the mileage. The cost is litres multiplied by the price per litre, and the share is that cost divided by the number of people.", "Use the mileage you actually get, not the figure in the brochure. To measure it, fill the tank, note the odometer, drive as usual, fill again and divide the kilometres driven by the litres added. City traffic, air conditioning, hills, extra load and low tyre pressure all reduce it.", "Fuel is only part of a road trip. Add tolls, parking and food separately, and keep a small margin for detours. For a CNG vehicle you can enter kilometres per kilogram and the price per kilogram, and the arithmetic stays the same." ], "faq": [ [ "Does it work for bikes?", "Yes. Enter the bike's mileage." ], [ "What about electric vehicles?", "This page is for fuel by volume or weight, not battery charging." ], [ "Is the price filled in current?", "No. It is an example. Enter today's price at your pump." ] ] },
  "time-zone-converter": { "lead": "Choose a date, a time and the place it belongs to.", "how": [ "The same moment reads differently around the world. India is 5 hours 30 minutes ahead of UTC all year. London, New York, Sydney and many other places move their clocks for daylight saving, so the gap with India changes during the year.", "That is why this page asks for a date as well as a time. It uses the time zone rules built into your browser for that exact date, so a meeting planned for summer and one planned for winter are both converted correctly.", "Look at the day of the week in each result. An evening in India can be the previous morning in America, and late night in India is already the next day in Japan or Australia. When you send an invitation, write the zone next to the time." ], "faq": [ [ "What is IST?", "Indian Standard Time, UTC+5:30." ], [ "Does India use daylight saving?", "No." ], [ "My city is missing. What can I pick?", "Choose a city in the same time zone, or convert through UTC." ] ] },
  "recipe-scaler": { "lead": "Cooking for more or fewer people? Paste the list and set both numbers.", "how": [ "Each amount at the start of a line is multiplied by the new number of people divided by the old one. Fractions such as 1/2 and mixed numbers such as 1 1/2 are understood. Lines without a number, such as \"salt to taste\", are left alone.", "Scaling works well for the main ingredients but not for everything. When you make a much bigger batch, add salt, chilli and strong spices a little at a time and taste. A wide pot loses more water than a small one, and large quantities take longer to come to a boil.", "Baking is stricter. Keep the depth of the batter similar by using more tins instead of one huge one, and watch the food rather than only the clock." ], "faq": [ [ "Can I write grams or ml?", "Yes. Any unit after the number is kept as it is." ], [ "Why do I see 3.75 cups?", "Results are shown as decimals: that is three and three quarters." ], [ "Is my recipe saved?", "No. Copy it before you leave the page." ] ] },
  "wedding-budget-calculator": { "lead": "List your costs and compare the total with what you can spend.", "how": [ "Write one cost per line, a name and an amount separated by a colon. The page adds them up, shows what is left or how far over you are, and divides the total by the number of guests.", "Start with the big items, venue, food, clothes and jewellery, then add the ones that are easy to forget: invitations, transport, rooms for relatives, gifts for guests, tips, priest or registration fees and last minute shopping. Many families keep about a tenth of the budget aside for surprises.", "Food usually rises directly with the guest list, so changing the number of guests is one of the strongest ways to control cost. Get written quotations, note what each one includes, and record every advance you pay." ], "faq": [ [ "Can I use it for other events?", "Yes, for a birthday, a griha pravesh or an office function." ], [ "Does it suggest prices?", "No. Prices differ widely between cities, so enter your own quotations." ], [ "Is the list stored?", "No. Copy it somewhere safe." ] ] },
  "krutidev-to-unicode-converter": { "lead": "Paste text typed in Kruti Dev and copy it as Unicode Hindi.", "how": [ "Kruti Dev is an old style font: the computer actually stores English letters, and the font draws them as Devanagari. Without that font the same text looks like \"Hkkjr\" instead of भारत. Unicode stores real Hindi characters, which every phone, website and search engine understands.", "The converter replaces each Kruti Dev key with its Unicode character and then fixes order: the short i matra is typed before the consonant and the reph after it, while Unicode needs them the other way round.", "Proofread the result, especially rare conjuncts, punctuation and any English words mixed into the text, because English letters are converted too. Convert English parts separately and paste them back." ], "faq": [ [ "Which font version is supported?", "The common Kruti Dev 010 layout. Other legacy fonts such as Chanakya use different codes." ], [ "Which font should the result use?", "Any Unicode Hindi font, for example Mangal or Noto Sans Devanagari." ], [ "Are numbers converted?", "No. Digits stay as they are." ] ] },
  "spin-wheel": { "lead": "Write the choices, press Spin and let chance decide.", "how": [ "Put one name or option on each line, between two and forty of them. Every slice has the same size, so each line has the same chance. The winner is chosen with your browser's secure random generator before the wheel starts turning; the animation only reveals it.", "Use it to choose who goes first in a game, who presents next in class, what to cook for dinner or which chore falls to whom. To give one option a better chance, write it on more than one line. To draw several winners without repeats, delete each winner before spinning again.", "For prizes or anything with money at stake, record the spin so that everyone can see it was fair, and check the rules that apply to contests where you live." ], "faq": [ [ "Can the result be predicted?", "No. It uses cryptographic randomness." ], [ "Are the names saved?", "No. They disappear when you close the page." ], [ "Why are long names cut on the wheel?", "To keep slices readable. The full name appears below after the spin." ] ] },
  "meta-tag-length-checker": { "lead": "See how long your title and description are and how they may look in search.", "how": [ "The title element and meta description tell search engines and people what a page is about. Google does not publish a fixed character limit: it cuts text to fit the screen. Around 60 characters for a title and 155 for a description are widely used working guides.", "Write a title that names the page plainly, with the most important words first, and give every page its own. In the description, say what the visitor will find or be able to do, in ordinary sentences rather than a list of keywords.", "Google may show a different title or a passage from the page if it thinks that answers the search better. A good tag improves your chances of being shown as you wrote it, but it does not by itself raise your ranking." ], "faq": [ [ "Do I need meta keywords?", "No. Google does not use that tag for ranking." ], [ "What if I leave the description empty?", "The search engine picks text from the page." ], [ "Why count characters if the limit is in pixels?", "It is a quick guide. Wide letters take more room than narrow ones." ] ] },
  "color-contrast-checker": { "lead": "Pick the text and background colours to see the ratio and whether it passes.", "how": [ "Contrast ratio compares how bright two colours appear. It runs from 1:1, the same colour, to 21:1, black on white. The Web Content Accessibility Guidelines (WCAG) ask for at least 4.5:1 for normal text and 3:1 for large text at level AA, and 7:1 for normal text at level AAA.", "Large text means about 24 px, or about 19 px when bold. Good contrast helps people with low vision or colour blindness, and everyone reading a phone in sunlight.", "If a pair fails, make the darker colour darker or the lighter one lighter rather than changing the hue. Check text on buttons, links, placeholders and disabled states too, and do not use colour as the only way to show meaning." ], "faq": [ [ "Does passing make my site accessible?", "No. Contrast is one requirement among many." ], [ "What about text over a photo?", "Test against the lightest and darkest parts, or put a solid layer behind the text." ], [ "Do logos need to pass?", "WCAG makes an exception for logotypes." ] ], "sources": [ [ "W3C: understanding minimum contrast", "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html" ] ] },
};
import { MORE_ARTICLES } from './content2';
Object.assign(ARTICLES, MORE_ARTICLES);
