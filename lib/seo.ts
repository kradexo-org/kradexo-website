// Search ke liye title (" - Kradexo" apne aap judta hai, isliye 50 akshar tak) aur description (125 se 160 akshar).
// Naya tool: yahan ek line, warna meta.ts ka naam aur ek line ka description use hota hai.
export const SEO: Record<string, [title: string, description: string]> = {
  'markdown-previewer': ['Markdown Previewer: Live Preview and Export', 'Write Markdown and see it rendered live next to your text, then export it as HTML or PDF. Free, no sign-up, and it works in your browser.'],
  'aes-encryption-decryption': ['AES Encryption and Decryption Online', 'Encrypt and decrypt text or files with AES in GCM, CBC, CTR or ECB mode, with 128 to 256-bit keys. Free and it runs in your browser.'],
  'regex-tester': ['Regex Tester: Live Matches and Explanation', 'Test regular expressions live with highlighted matches, capture groups, find and replace, and a plain-English explanation. Free, in your browser.'],
  'unix-timestamp-converter': ['Unix Timestamp Converter: Epoch to Date', 'Turn a Unix timestamp (epoch time) into a readable date, or a date and time back into a timestamp. Free, no sign-up, works in your browser.'],
  'remove-line-breaks': ['Remove Line Breaks from Text, PDF and Email', 'Join broken lines copied from PDFs and emails into clean paragraphs. Paste your text, remove the line breaks and copy the result. Free, in your browser.'],
  'sip-calculator': ['SIP Calculator: Monthly Investment Growth', 'Estimate what a monthly SIP in rupees can grow to, with the amount invested and the gain shown separately. Free, no sign-up, works in your browser.'],
  'water-intake-calculator': ['Water Intake Calculator: Daily Water Target', 'Get a rough daily water target from your body weight and daily exercise, with an adjustment for hot weather. Free, no sign-up, in your browser.'],
  'password-generator': ['Password Generator: Strong Random Passwords', 'Make strong random passwords with the length and characters you choose. They are created on your own device and never sent anywhere. Free.'],
  'percentage-calculator': ['Percentage Calculator: Percent Of, Change', 'Work out a percent of a number, what percent one number is of another, and percent increase or decrease. Free, no sign-up, works in your browser.'],
  'image-to-base64': ['Image to Base64: Data URL Converter', 'Turn an image into a Base64 data URL for HTML, CSS or JSON, or turn a Base64 string back into an image. Free, and it works in your browser.'],
  'merge-pdf': ['Merge PDF: Combine PDF Files in Order', 'Join several PDF files into one document in the order you choose. Your files are not uploaded: it all happens in your browser. Free, no sign-up.'],
  'split-pdf': ['Split PDF: Extract Pages or Split by Range', 'Pull pages out of a PDF or split it into several files by range, single page or every N pages. Nothing is uploaded. Free, no sign-up.'],
  'pdf-to-image': ['PDF to Image: Convert Pages to PNG or JPG', 'Turn PDF pages into PNG or JPG images at 72, 150 or 300 DPI. The file stays on your device, nothing is uploaded. Free, no sign-up.'],
  'pdf-to-word': ['PDF to Word: Convert PDF to Editable DOCX', 'Turn a PDF into an editable Word (.docx) file, or one that looks exactly like the PDF. It runs in your browser and nothing is uploaded. Free.'],
  'word-to-pdf': ['Word to PDF: Convert DOCX to PDF Online', 'Turn a Word (.docx) file into a PDF, with a preview first. It runs in your browser, so your document is never uploaded. Free, no sign-up.'],
  'jpg-to-png-converter': ['JPG to PNG Converter: Bulk and Free', 'Convert one or many JPG photos to PNG and download them one by one or all in a ZIP. Free, no sign-up, and your photos never leave your device.'],
  'png-to-jpg-converter': ['PNG to JPG Converter: Bulk and Free', 'Convert one or many PNG images to JPG and download them one by one or all in a ZIP. Free, no sign-up, and your files never leave your device.'],
  'cgpa-to-percentage-calculator': ['CGPA to Percentage Calculator (CBSE 9.5)', 'Convert CGPA to percentage with the CBSE 9.5 rule or your own multiplier, and see the working. Free, no sign-up, works in your browser.'],
  'jaap-counter': ['Jaap Counter: Online Mala Counter for Mantra', 'Tap to count mantra jaap with 108 beads to a mala, and keep your count when you come back. Free, no sign-up, works in your browser.'],
  'ekadashi-dates': ['Ekadashi Dates 2026 and 2027 with Vrat Names', 'All Ekadashi vrat dates for 2026 and 2027 with the name, paksha and weekday of each one, including Nirjala and Devshayani. Free list.'],
  'purnima-amavasya-dates': ['Purnima and Amavasya Dates 2026 and 2027', 'Every Purnima and Amavasya date for 2026 and 2027, with the festival that falls on it and the weekday. A free, simple list.'],
  'pradosh-sankashti-dates': ['Pradosh and Sankashti Dates 2026 and 2027', 'Pradosh vrat, Sankashti Chaturthi and Masik Shivaratri dates for 2026 and 2027 in one free list, with the weekday of each date.'],
  'naam-rashi': ['Naam Rashi: Find Rashi from Name and Baby Names', 'Find the rashi of a name from its first letter, and see baby names for each name sound (akshar). Free, no sign-up, works in your browser.'],
  'rashi-calculator': ['Rashi Calculator: Moon Sign and Nakshatra', 'Find your Moon sign (Chandra Rashi), nakshatra, pada and name letter from your date and time of birth. Free, no sign-up, in your browser.'],
  'aaj-ka-panchang': ['Aaj ka Panchang: Tithi, Nakshatra, Muhurat', "Today's tithi, nakshatra, sunrise, Rahu Kaal and Abhijit muhurat for your city, with the panchang for any date. Free, no sign-up."],
  'hindu-calendar': ['Hindu Calendar 2026 and 2027 with Tithi', 'Hindu calendar with tithi, Ekadashi, Purnima, Diwali and Holi dates, plus Rahu Kaal and Choghadiya for each day. Free, no sign-up.'],
  'rahu-kaal-today': ['Rahu Kaal Today: Time for Your City', 'See Rahu Kaal, Gulika and Yamaganda for any date in your city, with a table for the next 7 days. Free, no sign-up, works in your browser.'],
  'choghadiya-today': ['Choghadiya Today: Day and Night Table', 'See today\'s day and night Choghadiya table with the good and bad times for your city. Free, no sign-up, works in your browser.'],
  'number-to-words-indian': ['Number to Words in Lakh and Crore (Indian)', 'Write amounts in words using lakh and crore, in English and Hindi, in cheque style with rupees if you like. Free, no sign-up.'],
  'multiplication-table': ['Multiplication Table Maker: Print Pahade', 'Make and print times tables (pahade) for any number, with the range you choose. Free, no sign-up, works in your browser.'],
  'qr-code-generator': ['QR Code Generator: Links, Wi-Fi and More', 'Make QR codes for links, Wi-Fi, contacts, email, SMS and phone. Add colours and a logo, then export PNG, SVG or PDF. Free, no sign-up.'],
  'qr-code-scanner': ['QR Code Scanner: Camera or Photo', 'Read a QR code with your camera or from a photo or screenshot, and see the link or text inside. Free, no sign-up, works in your browser.'],
  'profit-margin-calculator': ['Profit Margin Calculator: Margin and Markup', 'Work out profit, margin and markup from your cost and selling price, for shop pricing. Free, no sign-up, works in your browser.'],
  'youtube-title-length-checker': ['YouTube Title Length Checker with Preview', 'Count the characters in your YouTube title and preview where it may be cut off in search and on phones. Free, works in your browser.'],
  'bigha-to-acre-converter': ['Bigha to Acre Converter: Hectare and Gaj', 'Convert bigha to acre, hectare and gaj for your area, since the size of a bigha changes by place. Free, no sign-up, in your browser.'],
  'npk-fertilizer-calculator': ['NPK Fertilizer Calculator: Urea, DAP, MOP', 'Find how much urea, DAP and MOP you need for the nutrient dose you want, for your land size. Free, no sign-up, works in your browser.'],
  'fuel-cost-calculator': ['Fuel Cost Calculator for a Trip', 'Work out the fuel needed and the cost for a journey, optionally for the return trip, and split it per person. Free, no sign-up, in your browser.'],
  'time-zone-converter': ['Time Zone Converter: Time in Other Countries', 'See what a date and time in one place is in other cities and countries, handy for calls and meetings. Free, no sign-up, works in your browser.'],
  'recipe-scaler': ['Recipe Scaler: Change Servings and Amounts', 'Paste your ingredients, one per line, and change the amounts for more or fewer people. Free, no sign-up, works in your browser.'],
  'wedding-budget-calculator': ['Wedding Budget Calculator: Cost per Guest', 'Total your wedding costs line by line (name: amount) and see the cost per guest. Free, no sign-up, works in your browser.'],
  'krutidev-to-unicode-converter': ['Kruti Dev to Unicode Converter (Hindi)', 'Turn Kruti Dev font text into Unicode Hindi that you can paste anywhere and search for. Free, no sign-up, works in your browser.'],
  'spin-wheel': ['Spin Wheel: Random Name and Choice Picker', 'Type your names or choices, spin the wheel and let it pick one at random. Good for classes, games and decisions. Free, in your browser.'],
  'meta-tag-length-checker': ['Meta Tag Length Checker with Search Preview', 'Check the length of your page title and meta description and see a search result preview before you publish. Free, works in your browser.'],
  'color-picker': ['Color Picker: HEX, RGB, HSL and CMYK', 'Pick a colour from the screen or an image and get HEX, RGB, HSL, HSV and CMYK, with shades and matching colours. Free, in your browser.'],
  'gradient-generator': ['CSS Gradient Generator: Linear, Radial, Conic', 'Make linear, radial and conic CSS gradients, copy the CSS or Tailwind classes, or download PNG and SVG. Free, works in your browser.'],
  'color-contrast-checker': ['Color Contrast Checker: WCAG AA and AAA', 'Test text and background colours against WCAG contrast rules, and see whether they pass AA and AAA. Free, no sign-up, in your browser.'],
};

// Guide pages: description lambi ki gayi hai, title wahi.
export const GUIDE_DESC: Record<string, string> = {
  'om-jai-jagdish-hare-aarti': 'ॐ जय जगदीश हरे आरती का परिचय, उसका भाव और घर पर आरती करने का सरल तरीका, थाली की तैयारी और पूरी विधि के साथ।',
  'sooji-halwa-recipe': 'A simple sooji halwa for four people, with the steps that stop lumps, why it goes wrong, and how to scale the recipe for more guests.',
  'concrete-for-10x10-slab': 'How much concrete a 10 by 10 foot slab needs: cubic yards and 60 lb or 80 lb bag counts at 4, 5 and 6 inches, with 10% waste.',
};

// Patle category pages par thoda asli text (Google ko page ka maksad samajhne ke liye, aur padhne waale ko bhi).
export const TOPIC_INTRO: Record<string, { h: string; p: string[] }> = {
  developer: { h: 'About the developer tools', p: [
    'These developer tools run in your browser, so the JSON, tokens and text you paste are not sent to a server.',
    'Start with the JSON Formatter to format, validate and explore JSON, then use the other pages for converting it to CSV, YAML, XML or TypeScript, decoding a JWT, testing a JSONPath, trying a regex, encrypting text with AES, converting Unix timestamps or previewing Markdown.',
    'Each page explains how the tool works and answers the questions people ask most.',
  ] },
  business: { h: 'About the business tools', p: [
    'Small shops and freelancers can work out pricing and make QR codes here without signing up.',
    'The Profit Margin Calculator gives profit, margin and markup from your cost and selling price. The QR Code Generator makes codes for links, Wi-Fi, contacts, email, SMS and phone, and the QR Code Scanner reads a code from your camera or a photo.',
  ] },
  design: { h: 'About the design tools', p: [
    'Three small tools for working with colour in the browser: pick a colour and get its HEX, RGB, HSL, HSV and CMYK values, build a CSS gradient and copy the code, and check whether text and background colours pass the WCAG contrast rules.',
    'Nothing is uploaded and there is nothing to install.',
  ] },
  files: { h: 'About the image and PDF tools', p: [
    'Convert and edit files on your own device. Nothing is uploaded, so private photos, forms and documents stay with you.',
    'For images, convert JPG to PNG or PNG to JPG in bulk, or turn an image into a Base64 data URL. For PDFs, merge or split files, turn pages into images, or convert between PDF and Word.',
    'Use PNG for screenshots and sharp edges, and JPG when you need a smaller photo.',
  ] },
  games: { h: 'About these games', p: [
    'Free games that open in your browser, with no download and no sign-up.',
    'Bagh Chal is the traditional Tiger and Goat board game from Nepal: play against the computer as either side. Nonogram is a picture logic puzzle: the numbers beside each row and column tell you which squares to fill until a hidden picture appears.',
  ] },
};

// Google mein dikhne wale category pages ke description (baaki noindex hain).
export const HUB_DESC: Record<string, string> = {
  developer: 'Free developer tools in your browser: JSON formatter, regex tester, AES encryption, Unix timestamp converter and Markdown previewer. Nothing is uploaded.',
  business: 'Free business tools for small shops: a profit margin and markup calculator, plus a QR code generator and scanner. No sign-up, works in your browser.',
  design: 'Free design tools in your browser: a colour picker with HEX, RGB and HSL, a CSS gradient generator and a WCAG colour contrast checker. No sign-up.',
  devotional: 'Free devotional and festival tools: Hindu calendar 2026 and 2027, panchang, Ekadashi, Rahu Kaal and Choghadiya, rashi, jaap counter and aarti blogs.',
  files: 'Free image and PDF tools that run in your browser: JPG to PNG, PNG to JPG, merge and split PDF, PDF to Word and more. Your files are never uploaded.',
  games: 'Free browser games from Kradexo: play Bagh Chal (the Tiger and Goat board game) and Nonogram picture puzzles. No download and no sign-up.',
};
