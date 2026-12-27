// "Tips & tricks": har tool aur game ke 3-5 kaam ke, apne likhe tips. Slug se match hota hai.
// Naya tool jodo to yahan bhi uska ek entry daalo (e2e test na hone par fail karega).
export const TIPS: Record<string, string[]> = {
  'json-formatter': [
    'Press Repair to fix trailing commas, single quotes and unquoted keys in one go.',
    'In the Tree tab, search for a key or value, then copy its JSONPath to use in your code.',
    'Add ?url= and a link to the address to load JSON from that link.',
  ],
  // Home calculators (US units)
  concrete: [
    'Add 5 to 10 percent for waste, uneven ground and spills, then round up to whole bags. A short pour is much worse than one spare bag.',
    'An 80 lb bag makes about 0.6 cubic feet, so one cubic yard (27 cubic feet) is roughly 45 bags. Past about one yard, ready-mix delivery is usually easier than mixing bags.',
    'For patios and walkways 4 inches is the usual slab depth. A driveway or anything that takes a car is usually thicker, so check your local rule.',
    'Measure the depth in a few places. Digging a hole by hand is almost never flat.',
  ],
  gravel: [
    'A cubic yard of gravel weighs around 1.3 to 1.5 tons, depending on the stone and how wet it is. Ask the yard for their number before ordering by weight.',
    'Order a little extra, about 10 percent. Gravel packs down once you compact it, so the first layer always looks like less than you paid for.',
    'Put landscape fabric under the gravel to stop weeds and to keep the stone from sinking into soil.',
    'Spread and compact in layers of 2 to 3 inches rather than one deep layer.',
  ],
  paver: [
    'Add 5 to 10 percent for cuts. Go closer to 10 percent for diagonal patterns and curves.',
    'A patio usually sits on 4 to 6 inches of compacted gravel base and about 1 inch of bedding sand. Skipping the base is the main reason pavers sink.',
    'Do not forget edge restraint. Without it the outer pavers slowly spread.',
    'Buy all pavers at the same time. Colour can differ a little between batches.',
  ],
  mulch: [
    'Two to three inches is enough. A thicker layer holds water against stems and can smother roots.',
    'One cubic yard covers about 100 square feet at 3 inches, or about 324 square feet at 1 inch.',
    'Keep mulch a few inches away from tree trunks and house walls. A mound against the trunk invites rot and pests.',
    'Bags are cheaper per trip for small beds, but for more than 2 or 3 cubic yards, bulk delivery usually costs less.',
  ],
  fence: [
    'Posts are usually spaced 6 to 8 feet apart. Check the rail length you are buying, because that often decides the spacing.',
    'Bury about a third of the post length, and go below the frost line where winters freeze the ground.',
    'Gate posts carry more weight. Use bigger posts and more concrete for them.',
    'Call your local utility-locating service before digging post holes. In the US the number is 811.',
  ],
  'retaining-wall': [
    'Bury the first course below grade so it cannot slide. It is the most important row of the wall.',
    'Put 12 inches or more of drainage gravel behind the wall, with a drain pipe at the bottom if the soil holds water. Trapped water is what makes walls fail.',
    'Many places need a permit or an engineer for walls taller than about 4 feet. Check before you buy stone.',
    'Lean each course slightly back into the slope. Stacking straight up looks neat but is weaker.',
  ],
  paint: [
    'One gallon covers about 350 to 400 square feet, one coat. Plan on two coats and you can see why a room needs more than you think.',
    'Subtract doors and windows from the wall area only if they are large. Small ones are not worth the arithmetic.',
    'Mix all the cans of one colour into a single bucket before you start, so the shade stays the same across the wall.',
    'Prime new drywall, patched areas and dark colours. A coat of primer often saves a full coat of paint.',
  ],
  flooring: [
    'Add 10 percent for waste. For diagonal or herringbone layouts add 15 percent.',
    'Buy one extra box and keep it. The same colour may not be available when you need to repair a plank.',
    'Let planks sit in the room for a couple of days before you install them, so they adjust to the temperature and humidity.',
    'Boxes from the same production lot match better. Check the lot number on the box ends.',
  ],
  baseboard: [
    'Measure each wall and leave out doorways. Add 10 percent for mitre mistakes and bad ends.',
    'Plan long runs with long boards so the joints fall where they are hidden, rather than in the middle of a wall.',
    'Outside corners are cut at 45 degrees. For inside corners, cutting one piece to follow the shape of the other (coping) hides gaps better when the wall is not square.',
    'Paint the boards before you nail them up. Caulk the top gap and the nail holes afterwards.',
  ],
  'board-and-batten': [
    'Find the centre of the wall and plan the layout from there, so the pattern looks the same on both ends.',
    'Decide the batten width first, then divide the wall so that the gaps between battens are equal.',
    'Mark every batten with a level. Walls and ceilings are not straight, so do not trust the corners.',
    'Paint before fixing if you can. Caulk the joints at the end for a clean, shadow-free look.',
  ],
  // Chhote tools
  'unix-timestamp-converter': [
    'A 10 digit number is seconds and a 13 digit number is milliseconds. If your date comes out in 1970 or far in the future, you probably picked the wrong one.',
    'Store and send times in UTC and convert to a local time zone only when you show them.',
    'When you share a timestamp with someone, include the zone you used for the readable date.',
  ],
  'remove-line-breaks': [
    'Keep the "Keep paragraphs" option on for long documents. Text without it turns into one huge block.',
    'After pasting text from a PDF, check for double spaces and words that were split with a hyphen.',
    'For a list you want on one line, such as ids for a search box, turn paragraphs off and join with a comma afterwards.',
  ],
  'sip-calculator': [
    'Try three return rates instead of one, for example 8, 10 and 12 percent, to see a range. The future return is never certain.',
    'Time is the biggest factor. The same amount invested for 20 years instead of 10 usually grows far more than doubling the monthly amount.',
    'Raise the SIP a little every year, in step with your income. The calculator shows the effect of a smaller monthly start.',
    'This is a calculation, not advice. Costs and taxes will change the final amount.',
  ],
  'water-intake-calculator': [
    'The result is a rough guide. Heat, exercise, pregnancy and illness change how much you need.',
    'Pale yellow urine is a simple everyday sign that you are drinking enough.',
    'Food, tea and fruit also count toward your water. Do not try to drink it all in the evening.',
    'If you have kidney or heart problems, follow your doctor and not a calculator.',
  ],
  'image-to-base64': [
    'Inline only small images such as icons and logos. Above about 10 KB a normal file is usually faster.',
    'For SVG icons in CSS, the data URL works in background-image and mask-image.',
    'Paste a screenshot straight in with Ctrl or ⌘ + V.',
    'To check a Base64 string from an API, switch to Base64 to Image and paste it.',
  ],
  'color-picker': [
    'Paste a colour in any format, even rgb(30, 58, 138) or hsl(220, 64%, 33%), into its box.',
    'Use Copy link to send someone the exact colour.',
    'For buttons with white text, pick a shade that shows AA or better with white.',
    'Take a screenshot of a website, then use Pick from an image to grab its brand colour.',
  ],
  'merge-pdf': [
    'Name the result after the first file, then rename it when you save.',
    'Use the Pages box to drop cover pages or blank pages while you merge.',
    'On a phone, use the arrow buttons to reorder files.',
    'To scan several pages into one PDF, scan each, then merge them here.',
  ],
  'split-pdf': [
    'To delete pages, use Extract pages and keep everything except them.',
    'Odd and Even help when a scanner put front and back sides in one file.',
    'Type 8- for page 8 to the end.',
    'Several results come in one ZIP, numbered so they stay in order.',
  ],
  'pdf-to-image': [
    'Use JPG for scanned documents and PNG for text, charts and diagrams.',
    'For WhatsApp or email, 150 DPI JPG at 80% quality is plenty.',
    'For printing, choose 300 DPI.',
    'Type a page number in Pages to convert just that page.',
  ],
  'gradient-generator': [
    'Two colours at the same position give a sharp stripe instead of a blend.',
    'Gradients between colours of similar lightness look smoother.',
    'Add a third colour in the middle to stop a muddy grey band.',
    'Use Copy link to save a gradient you like.',
  ],
  'pdf-to-word': [
    'Use Editable text for letters and reports, and Exact look for forms and designs.',
    'After converting, check headings and page breaks in Word before you send the file.',
    'If a PDF is password-protected, open it, print it to a new PDF without the password, and convert that.',
    'For a scanned document, Exact look keeps every page as it was.',
  ],
  'word-to-pdf': [
    'Choose Save as PDF for documents you will send or print: the text stays selectable.',
    'In the print window, turn off headers and footers added by the browser if you see a date or web address.',
    'If fonts look wrong, open the file in Word and embed fonts before saving it.',
    'Old .doc files need saving as .docx first.',
  ],
  'qr-code-generator': [
    'Print it at least 2 cm wide, and bigger if people scan from far away. A good rule: width = scan distance ÷ 10.',
    'Keep the quiet zone of 4 modules around the code, and keep dark code on a light background.',
    'With a logo, use error correction H and check that the scan test still passes.',
    'Test the printed code with two different phones before you print hundreds.',
  ],
  'qr-code-scanner': [
    'Hold the phone 15 to 30 cm away and let the whole code, with its white border, fit in the frame.',
    'A screenshot works too: paste it with Ctrl or ⌘ + V.',
    'Check a link before opening it. Stickers over real QR codes are a common scam.',
    'For a Wi-Fi code you can copy the password even if your phone does not join automatically.',
  ],
  'markdown-previewer': [
    'Your text is saved in this browser as you type, so a closed tab or reload does not lose it.',
    'Use Ctrl or ⌘ with B, I or K for bold, italic and a link.',
    'Start a code block with ```mermaid to draw a flowchart or sequence diagram.',
    'Export PDF opens the print window: choose "Save as PDF" as the printer.',
  ],
  'regex-tester': [
    'Turn on g to find every match; without it only the first one counts.',
    'Name your groups with (?<name>…) and use $<name> in Replace. It reads better than $1.',
    'Nested repeats like (a+)+ can hang on long text. The tester stops after 1.5 seconds and tells you.',
    'For Android, pick Java / Android and copy the Kotlin code: backslashes are escaped for you.',
  ],
  'aes-encryption-decryption': [
    'Use GCM with a 256-bit key unless another system forces something else.',
    'Never encrypt two messages with the same key and IV. Leave the IV empty and a fresh one is made each time.',
    'Tick "IV at the start" and you only have to keep the key: the IV travels with the data.',
    'Press "Send to Decrypt" to check a result straight away with the same settings.',
  ],
  'password-generator': [
    'Length matters more than symbols. A long random password of 16 or more characters is far harder to guess than a short one with symbols.',
    'Use a different password for every account, and keep them in a password manager rather than a note.',
    'Turn on two-step verification for email, banking and your phone number first.',
    'Everything is made in your browser. Copy the password straight into the site and do not email it to yourself.',
  ],
  'percentage-calculator': [
    'Two discounts do not add up. 20 percent off and then 10 percent off is 28 percent off, not 30.',
    'A change from 10 percent to 12 percent is 2 percentage points, but a 20 percent rise. Use the right words when you report it.',
    'To get the original price after a discount, divide the sale price by (1 minus the discount). It is not the sale price plus the same percent.',
  ],
  'jpg-to-png-converter': [
    'Converting JPG to PNG does not bring back detail that the JPG already lost. It only changes the file type.',
    'PNG files are bigger for photos. Use PNG for screenshots, logos and anything with sharp edges or transparency.',
    'Keep the original JPG. If a form needs a small file, the JPG is usually the better choice.',
  ],
  'png-to-jpg-converter': [
    'JPG has no transparency, so see-through areas of a PNG become white.',
    'JPG makes photos much smaller. For screenshots with small text, logos and line art, PNG stays sharper.',
    'Converting many files? Use Download all to get them in one ZIP. Keep your PNG originals.',
  ],
  'cgpa-to-percentage-calculator': [
    'The rule differs by board and university. CBSE multiplies CGPA by 9.5, but many universities have their own formula.',
    'For an admission or a job form, use the formula printed on your marksheet or in the notice, not a general one.',
    'If both a percentage and a CGPA are asked for, write the one in your official document and attach the conversion rule.',
  ],
  'ekadashi-dates': [
    'Smarta and Vaishnava families can keep the vrat on different days. The note under the list gives the Vaishnava date where it differs.',
    'Fast on Ekadashi and break it on Dwadashi after sunrise. The parana window is inside Dwadashi tithi, so check the exact time for your city in the Aaj ka Panchang tool.',
    'Nirjala, Devshayani, Devutthana and Mokshada are the best known. Use the highlighted row to see the next one.',
    'If you keep every Ekadashi, note the count: a year has 24, and an adhika month adds two.',
  ],
  'purnima-amavasya-dates': [
    'The date shown is the day the tithi is observed. The tithi can start the evening before, so check the start and end time in the calendar before a puja.',
    'Amavasya on Monday is Somvati Amavasya, and the Amavasya of Ashwina in Pitru Paksha is Sarva Pitru Amavasya. The festival is written under the date.',
    'Purnima is a common day for Satyanarayan katha, a holy dip and charity, but customs differ by family and region.',
    'The list has both Purnima and Amavasya, so you can plan a whole lunar cycle in one place.',
  ],
  'pradosh-sankashti-dates': [
    'Pradosh vrat falls on the day when Trayodashi is present in the evening twilight, so it can differ from the sunrise tithi.',
    'Sankashti Chaturthi is kept for Ganesha and is broken after moonrise. Check moonrise for your city in the Aaj ka Panchang tool.',
    'A Pradosh on Monday is Soma Pradosh and on Saturday is Shani Pradosh. The weekday changes the name of the vrat.',
    'Masik Shivaratri comes every month on Krishna Chaturdashi. Maha Shivaratri is the one in Phalguna.',
  ],
  'naam-rashi': [
    'Type the name in Hindi or English. For English, a name like Rahul or Meera gives the sound, and the page shows the rashi of that sound.',
    'When a letter has more than one sound, such as T or D, all choices are shown. Pick the one that matches how the name is spoken.',
    'The name rashi is different from the birth rashi. Your Moon sign from the time of birth is on the Rashi Calculator page.',
    'The baby names listed are common and traditional ones for that sound. Check the meaning with your family before you finalise.',
  ],
  'rashi-calculator': [
    'Use the time on the birth certificate in Indian Standard Time. A few minutes can change the pada, and the Moon changes rashi about every two and a half days.',
    'If the time is unknown, the page tells you whether the Moon changes rashi that day and at what time, so you know if the answer is certain.',
    'This is the Vedic Moon sign, not the Western Sun sign. A person born in mid-April is Aries in the West, while the Vedic Moon sign can be any of the twelve.',
    'The name letter comes from the pada of the nakshatra. Many families choose a name that starts with it, but you are free to follow your own tradition.',
  ],
  'hindu-calendar': [
    'Tap any date to see its full panchang, Rahu Kaal and Choghadiya on the same page, without changing screens.',
    'The orange dot marks a festival and the green dot marks a vrat such as Ekadashi, Pradosh, Sankashti, Purnima or Amavasya.',
    'The Hindu month shown above the grid follows the North Indian purnimanta count. South and West India count a month from new moon to new moon, so the name can differ.',
    'Pick your own city. A date can fall a day earlier or later in another state, so check your family tradition for a vrat.',
  ],
  'aaj-ka-panchang': [
    'Pick your own city. Sunrise differs by city, and tithi and nakshatra are counted from local sunrise.',
    'A tithi can begin or end at any hour. The page shows its start and end time so you can see when it changes.',
    'For a vrat, also check the parana time given in your family tradition. Practices differ between regions and sampradayas.',
    'Use the date box to look ahead, for example the night before a festival.',
  ],
  'rahu-kaal-today': [
    'Rahu Kaal is one eighth of the daylight, so it moves with the sunrise and sunset of your city and the season.',
    'Many families avoid starting a new task, travel or a purchase in this window. A task already under way can carry on.',
    'The same weekday gives the same slot in the eight parts of the day, so the table for the next 7 days is easy to learn.',
    'Gulika and Yamaganda are shown next to it because some traditions note them as well.',
  ],
  'choghadiya-today': [
    'Amrit, Shubh and Labh are the good periods. Chal is neutral. Udveg, Rog and Kaal are best avoided for a new start.',
    'The day table runs from sunrise to sunset and the night table from sunset to the next sunrise, each in eight parts.',
    'If you are on the page today, the current period is highlighted and updates every half minute.',
    'Choghadiya is mostly used for travel and small tasks. For a wedding or griha pravesh, ask your pandit for a full muhurat.',
  ],
  'jaap-counter': [
    'One mala has 108 beads, so 108 taps is one mala. Many people decide the number of malas for the day before they start.',
    'Keep a fixed time and a fixed number each day. A small, steady jaap is easier to keep than a large one now and then.',
    'Tap with your thumb so your eyes can stay on the mantra or the picture instead of the screen.',
    'Write down the total at the end of the day if you are keeping a sankalp.',
  ],
  'number-to-words-indian': [
    'The Indian system counts in thousands, lakhs and crores. 1,00,000 is one lakh, and 1,00,00,000 is one crore.',
    'On a cheque, write the amount in words and end with "only" so nothing can be added after it.',
    'Check the words against the figures again. Banks refuse cheques where the two do not match.',
  ],
  'multiplication-table': [
    'Start with the tables of 2, 5 and 10, then 3, 4 and 9, and leave 6, 7 and 8 for last. Half of those are already learnt from the earlier ones.',
    'In the table of 9 the digits of every answer add up to 9. Kids like the trick.',
    'Print the sheet and let a child fill it by hand. Writing it out helps more than reading it.',
  ],
  'profit-margin-calculator': [
    'Margin is profit divided by the selling price. Markup is profit divided by the cost. A 50 percent markup is only a 33 percent margin.',
    'Count every cost: packing, delivery, payment fees and GST where it applies. Missing one makes a profit look larger than it is.',
    'Before you set a discount, check what it does to the margin. A 10 percent discount can cut the profit by a third or more.',
  ],
  'youtube-title-length-checker': [
    'Titles of about 60 characters or fewer usually show in full in search. Longer ones are often cut off with three dots.',
    'Put the most important words at the start, so they survive a cut.',
    'The first words of the title are what people see on a phone. Test the short preview.',
  ],
  'bigha-to-acre-converter': [
    'A bigha is not the same everywhere. It changes from state to state, and sometimes from district to district.',
    'Use the unit printed on your land record (khasra or khatauni), not a number from the internet.',
    'For a purchase or a dispute, ask a local surveyor (amin) to measure it. A calculator cannot settle a boundary.',
  ],
  'npk-fertilizer-calculator': [
    'Do a soil test first. The dose for your crop is only a starting point if your soil is already rich in one nutrient.',
    'Urea is about 46 percent nitrogen, DAP is 18-46-0 and MOP is about 60 percent potash. Check the bag, because the strength can differ.',
    'Split the nitrogen into two or three doses through the season. One big dose is easily lost to water and air.',
    'Your local agriculture office has the dose for your crop and area. Follow that number.',
  ],
  'fuel-cost-calculator': [
    'Use the mileage you actually get, not the number on the brochure. City traffic, a full load and the AC can cut it by a fifth or more.',
    'Double the distance for a return trip, and add tolls and parking separately.',
    'Tyre pressure and a steady speed on the highway are the cheapest ways to improve mileage.',
  ],
  'time-zone-converter': [
    'Always give the date as well as the time. An evening meeting in India can be the same morning or the previous day elsewhere.',
    'Daylight saving time moves the clocks on different dates in different countries, so check the exact date of a meeting near the change. India has no daylight saving.',
    'For a call with several people, write the time in everyone\'s zone in the invitation.',
  ],
  'recipe-scaler': [
    'Salt, spices and chilli do not scale in a straight line. When you double, start with about 1.5 times and taste.',
    'When you change the quantity, the size of the pan and the cooking time change too. Watch the dish rather than the clock.',
    'Baking is the exception. Cakes and bread need exact ratios, so scale everything and weigh it.',
    'Weighing in grams is more reliable than cups.',
  ],
  'wedding-budget-calculator': [
    'Add a buffer of 10 to 15 percent. Something always costs more than the first quote.',
    'Fix the big items first, such as the venue, food and clothes. The small items then fit around them.',
    'Write down the advance paid against each vendor, with the balance and the date it is due.',
  ],
  'krutidev-to-unicode-converter': [
    'Text typed in Kruti Dev looks like English letters without that font. Paste it here to get Hindi that works on any device.',
    'Read the result once. Half letters and the chhoti i matra are the places where old fonts most often go wrong.',
    'Use Unicode Hindi from now on for websites, WhatsApp and forms, because a Kruti Dev file shows garbage on a computer that does not have the font.',
  ],
  'spin-wheel': [
    'Write one choice on each line. If you enter a name twice, it has two chances.',
    'Use it to pick who goes first, who does a chore, or what to eat. Letting chance decide ends the argument.',
    'Agree on the rule before you spin, such as "best of three" or "winner is out", so nobody asks for a repeat.',
  ],
  'meta-tag-length-checker': [
    'A title of about 50 to 60 characters and a description of about 150 to 160 characters fit most search results. The limit is in pixels, so wide letters use more space.',
    'Put the main keyword near the start of the title, and write a description that says what the page gives.',
    'Give every page its own title and description. Two pages with the same title compete with each other.',
  ],
  'color-contrast-checker': [
    'WCAG AA needs a ratio of at least 4.5 to 1 for normal text and 3 to 1 for large text. AAA asks for 7 to 1.',
    'Light grey text on white is the most common failure. If it looks faint to you, it is worse for people with weak eyes.',
    'Do not use colour alone to show meaning, such as red for an error. Add an icon or a word.',
  ],
  // Games
  nonogram: [
    'Start with the largest numbers. A row whose clue plus gaps nearly fills the width always has filled squares in the middle.',
    'Cross out squares you know are empty. The crosses are what lets the other direction work.',
    'Work the rows, then the columns, then the rows again. Every new square helps the other direction.',
    'If you are stuck, look for a row or column with only one clue, or one that is already complete.',
  ],
};
import { MORE_TIPS } from './tips2';
Object.assign(TIPS, MORE_TIPS);
