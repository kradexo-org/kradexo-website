import type { Article } from './content';

// Likhe hue text: batch 2 ke tools. Har tool ka apna text.
export const BATCH2_ARTICLES: Record<string, Article> = {
  'barcode-generator': {
    lead: 'Make Code 128, EAN-13, EAN-8, UPC-A, Code 39 and ITF barcodes for labels, files and shelves. One at a time or a whole list, as PNG or SVG.',
    how: [
      'Pick the type, type or paste the value and the barcode appears at once. For EAN-13, EAN-8 and UPC-A you can type the digits without the last check digit and the tool adds it; if you type all digits and the last one is wrong, you are told which digit it should be. Code 39 accepts capital letters, digits and a few symbols. ITF needs an even number of digits, and the tool adds a leading zero if you give an odd count.',
      'Code 128 is the best choice for your own stock codes, asset tags and order numbers, because it takes any text. The tool switches to the compact digit mode automatically when the value has a run of four or more digits, which makes the barcode shorter.',
      'For many labels, use Bulk: paste one value per line and download all of them in one ZIP, numbered in the order you pasted. PNG is for printing from Word or a label app. SVG stays sharp at any size, so use it for large print jobs.',
      'A barcode you generate here is a valid pattern, but it is not a registered product number. Shops and online marketplaces expect EAN or UPC numbers that were issued to your business through GS1 India (or the GS1 body of your country). Do not invent an EAN for something you sell in retail chains. For your own shelf, stock or file labels, Code 128 is fine.',
    ],
    faq: [
      ['Barcode generator free mein kaise use karein?', 'Type chuniye, value likhiye, aur PNG ya SVG download kar lijiye. Koi sign-up nahi, sab kuch aapke browser mein hota hai.'],
      ['Can I use a barcode from here to sell on Amazon or in shops?', 'Marketplaces and retail chains check EAN or UPC numbers against the GS1 database, so an invented number can be rejected. Buy your numbers from GS1 and then use this tool to draw the barcode. For internal labels, any Code 128 value works.'],
      ['Which barcode type should I choose?', 'Code 128 for your own codes with letters and digits, EAN-13 for products sold in shops (with a GS1 number), UPC-A for US products, Code 39 for older systems and IDs, ITF for cartons.'],
      ['Why does the tool change my last digit?', 'EAN and UPC end with a check digit worked out from the other digits. If the digit you typed does not match, a scanner can misread it, so the tool shows the correct one.'],
      ['Are the barcodes checked?', 'The patterns are tested against an independent open-source decoder, but always scan a printed sample with your own scanner before printing a large batch.'],
    ],
  },
  'barcode-scanner': {
    lead: 'Read product and shop barcodes with your phone camera or from a photo. Everything runs on your device, nothing is uploaded.',
    how: [
      'Press Start camera and point it at the barcode, about 15 to 20 cm away, with the whole bar pattern in view. The result shows the number, the barcode type and, for EAN and UPC, whether the check digit is correct. You can copy the number with one tap.',
      'No camera, or a barcode in a screenshot or photo? Choose Upload and pick the image. A sharp, straight photo with some white space on both sides works best.',
      'The scanner reads the common one-dimensional formats: EAN-13, EAN-8, UPC-A, UPC-E, Code 128, Code 39 and ITF. It reads the number only; it does not look up the product, so no data leaves your device. For QR codes use the QR Code Scanner.',
      'The reading engine is a WebAssembly build of an open-source library, loaded only when you open this page. The camera works only on HTTPS pages and after you allow it. It is switched off when you stop or leave the page.',
    ],
    faq: [
      ['Barcode scanner online kaise use karein?', 'Start camera dabaiye, barcode ko frame mein rakhiye. Number apne aap dikh jayega. Camera nahi hai to photo upload kijiye.'],
      ['Does it show the product name?', 'No. It only reads the number. Looking up a product would need sending the number to a database, and this tool keeps everything on your device.'],
      ['Why will my camera not start?', 'Allow camera access in the browser, close other apps that use the camera, and make sure the page is opened over HTTPS. On some phones the site must be opened in the main browser, not inside another app.'],
      ['It cannot read my barcode.', 'Hold the phone steady, add light, avoid glare on glossy packs and fill about half the frame. If the barcode is curved or torn, take a photo and upload it instead.'],
      ['Can it read QR codes?', 'No, use the QR Code Scanner for that. This tool is for 1D barcodes.'],
    ],
  },
  'dumb-charades-generator': {
    lead: 'Random Bollywood film titles for dumb charades, with a timer, a score for two teams and no repeats in a game.',
    how: [
      'Choose the level, the time for each turn and the team names. One player from the acting team presses Start turn, and taps to see the title; the title stays hidden until then, so the actor can look first while the others cannot see the screen. Press Guessed when the team gets it, or Pass to get a new title.',
      'Easy has well-known one- or two-word films that everyone has seen. Medium has longer and mid-era titles. Hard has long or tricky ones. Mixed uses all of them. Titles are picked at random and a title that has come up is not shown again until you press New game.',
      'You can add your own list, one title per line, and use it with the film list or on its own. That is useful for songs, TV shows, office jokes, family names or any theme. Your list stays in your browser.',
      'The list holds titles only, written by us. Film names are not copyrighted, but the films belong to their makers.',
    ],
    faq: [
      ['Dumb charades ke liye Bollywood movie names kahan milenge?', 'Yahan Easy, Medium ya Hard level chuniye aur Start turn dabaiye. Title sirf actor ko dikhaiye.'],
      ['Will the same movie come twice?', 'No. In one game each title is shown once. Press New game to start again with all of them.'],
      ['Can we play with more than two teams?', 'The score shows two teams. For more teams, take turns and write the extra scores on paper, or play in rounds.'],
      ['Can I use my own words?', 'Yes. Open Add your own list, type one title per line, and tick Use only my list if you do not want the films.'],
      ['How many titles are there?', 'Around 200 Hindi film titles, from classics to recent hits. Add your own to make the game longer.'],
    ],
  },
  'hindi-tracing-worksheet-maker': {
    lead: 'Make printable Hindi tracing sheets: swar, vyanjan, matras, numbers or your own words and a child\'s name, with dotted letters on A4.',
    how: [
      'Choose what to practise: swar (अ से अः), vyanjan (क से ह), a barakhadi for one letter (क का कि की…), the conjuncts क्ष त्र ज्ञ श्र, the numbers ० to ९, or your own list of words and names. Each letter gets its own line. The line starts with a solid model, then dotted copies for the child to trace, and an empty space at the end for writing the letter alone.',
      'Line size sets the height of each line: Large for ages 3 to 5 who are holding a pencil for the first time, Medium for ages 5 to 7, Small for children who already write on ruled notebook lines. A page holds fewer lines when the size is large, and the tool adds pages as needed.',
      'For the barakhadi, type any letter in the box and the page shows it with all twelve matras, so you can make a sheet for क, then another for म. In Own words you can type a child\'s name, a family name or a word list, one per line. Conjuncts and matras are shaped by the browser with the Noto Sans Devanagari font, so क्ष and कि look as they do in a book.',
      'Print at 100% (Actual size) on A4. If your printer adds its own margin, the lines still fit because the page keeps a 12 mm margin.',
    ],
    faq: [
      ['Hindi varnamala tracing worksheet kaise banayein?', 'Swar ya vyanjan chuniye, line ka size chuniye aur PDF download kijiye ya seedha print kijiye. Bachche ka naam bhi Own words mein likh sakte hain.'],
      ['Can I make a sheet with my child\'s name?', 'Yes. Choose Own words or a name and type the name on one line. Add as many lines as you like, one word on each.'],
      ['Which font is used?', 'Noto Sans Devanagari, a free font under the SIL Open Font Licence. It is served from this site and nothing is loaded from other servers.'],
      ['Are the letters shaped correctly for matras and conjuncts?', 'The browser shapes each letter with the font, so matras and conjuncts join as they should. Check the preview before printing; if your own text has an unusual combination, look at that line.'],
      ['Does it work on a phone?', 'Yes. You can preview, download the PDF and print from a phone, or send the PDF to a computer.'],
    ],
  },
  'price-tag-maker': {
    "lead": "Print price tags for shelves and items: name, MRP, selling price, a \"You save\" line and a barcode, many to an A4 sheet.",
    "how": [
      "Type or paste your items, one per line, as: name, MRP, selling price, barcode (optional), copies (optional). Lines copied from Excel or Google Sheets work as they are, and you can also open a CSV file. A first line that says Item, MRP, Price is treated as a heading and skipped.",
      "Choose how many tags go on a sheet, from 10 large shelf tags to 65 small stickers. The preview shows the real layout. If the selling price is lower than the MRP, the tag shows the MRP crossed out, the price in large type and how much the customer saves; turn that line off if you do not want it.",
      "A barcode is added when you give a value. A 13-digit number is drawn as EAN-13, 12 digits as UPC-A, 8 digits as EAN-8, and anything else as Code 128. If an EAN number has a wrong check digit the tag falls back to Code 128 and the tool tells you. These barcodes do not make a product number official: shop barcodes for sale outside your own shop come from GS1.",
      "Press Print, choose A4 at 100% scale with no headers and footers, and cut along the dashed lines. Choose Save as PDF as the printer if you want a file. Nothing is uploaded; your price list stays in this browser."
    ],
    "faq": [
      [
        "Price tag kaise banayein bina software ke?",
        "Item, MRP aur price likhiye ya Excel se paste kijiye, tag ka size chuniye aur Print dabaiye. A4 par kai tag ek saath print hote hain."
      ],
      [
        "Can I print many copies of one tag?",
        "Yes. Put the number of copies as the fifth value on the line, for example: Rice 5 kg, 650, 599, , 12."
      ],
      [
        "Why does it warn about my price?",
        "The selling price is higher than the MRP on that line, which is usually a typing mistake. The tag is still made so you can decide."
      ],
      [
        "Will the tags print at the right size?",
        "Yes, if you print at 100% (Actual size) on A4. If your printer shrinks the page (\"Fit to page\"), the tags come out smaller than the preview."
      ],
      [
        "Which label sheets do these match?",
        "The layouts are plain grids for A4 paper that you cut by hand. They are not matched to a particular brand of sticker sheet, so check your sheet against the size before you print on it."
      ]
    ]
  },
  'omr-sheet-maker': {
    "lead": "Make a printable OMR answer sheet for practice tests: 1 to 200 questions, 4 or 5 options, a roll number grid and an A4 layout that never splits a row.",
    "how": [
      "Set the number of questions, options per question (A to D, or A to E), the labels (letters or numbers) and the columns. The tool fills each column from the top in groups of five, with a thin line after every fifth question so that students can keep their place, and starts a new page when a column is full.",
      "Add a title, name, class and date lines, a roll number grid of up to 10 digits (each digit has the circles 0 to 9, with a box above to write the number) and, if you use more than one question paper, a Set A to D row. The preview shows the first two pages exactly as they print.",
      "Print at A4, 100% scale, with headers and footers off. Choose Save as PDF as the printer for a file. Students fill the circles completely with a dark pen or pencil, and you check the sheet by eye or with an answer key laid over it.",
      "This is a practice sheet in a generic layout. It does not scan or mark sheets, and it does not copy the OMR sheet of any exam board. If your exam has its own sheet, practise on that."
    ],
    "faq": [
      [
        "OMR sheet kaise banayein?",
        "Questions ki sankhya, options (4 ya 5) aur columns chuniye. Roll number grid jodiye aur A4 par print kijiye."
      ],
      [
        "Can this sheet be scanned and marked automatically?",
        "No. It has no alignment marks for a scanner. It is meant for practice that you check by hand."
      ],
      [
        "How many questions fit on one page?",
        "With 3 columns the first page (with the header and roll number grid) holds about 75 questions, and later pages hold more. The tool adds pages for you."
      ],
      [
        "Will a row of circles split across two pages?",
        "No. A column is cut only between rows, and rows are kept whole."
      ],
      [
        "Can I use it for my school test?",
        "Yes. Add your school name as the title. For board exams, use the official sheet that you are given."
      ]
    ]
  },
  'mandi-bhav': {
    "lead": "See wholesale mandi prices by crop and state: the lowest, middle (modal) and highest price in rupees per quintal. They are official AGMARKNET figures for the date shown on the page, refreshed once a day.",
    "how": [
      "Choose a crop. The table lists each state with the number of records, the lowest, the middle modal and the highest price for that day. A state with only one or two records is a thin guide, so read the Records column.",
      "Prices are in rupees per quintal (100 kg), as AGMARKNET publishes them. To see a price per kg, change Show price per. The modal price is the one at which most of the crop was traded that day.",
      "The date of the prices is shown at the top of the page. The data is refreshed once a day; if a refresh fails the page keeps the last good date, so always read the date. Crops with only a few records are left out.",
      "For every market and variety, use AGMARKNET. The link is under the table. Always check the price in the mandi you will sell in before you go."
    ],
    "faq": [
      [
        "Where do these prices come from?",
        "From AGMARKNET, the Ministry of Agriculture and Farmers Welfare, through the Open Government Data Portal (data.gov.in). The data is released under the Government Open Data License - India."
      ],
      [
        "Are these today's prices?",
        "They are the prices of the date shown at the top of the page, refreshed once a day from the official data. If a refresh fails the date stays old, so read it before you use a price. Do not decide today's sale from this page alone."
      ],
      [
        "What do minimum, modal and maximum price mean?",
        "The minimum and maximum are the lowest and highest prices at which the crop traded in that market on that day. The modal price is the price at which most of it traded."
      ],
      [
        "Why is my mandi or crop missing?",
        "The page shows crops with enough records for a state-wise summary, not every market and variety. The full official list covers many more, and you can open it on AGMARKNET."
      ]
    ]
  },
  'long-weekend-planner-2027': {
    "lead": "Find the long weekends of 2027 and the days to take leave for the longest breaks. The holiday dates come from the official Central Government list for 2027, and you can change the list to match your own office.",
    "how": [
      "Choose your weekly off: Saturday and Sunday, only Sunday, or Sunday with the 2nd and 4th Saturday. Then type how many spare leaves you can take. The page shows every long weekend of three or more days you get with no leave at all.",
      "Under Best use of your leaves, the planner picks the days to apply for. Best value gives you several breaks, such as one leave next to a Thursday holiday for a four-day break. One longest break puts all your leaves around the best holidays for a single long trip.",
      "Open Holidays to untick a holiday your office does not give, or to add a state, bank or company holiday. The 14 compulsory holidays and the 3 you choose are marked for offices outside Delhi. Dates that can move with the moon are tagged.",
      "Use Calendar to see the whole year colour coded, and Download .ics to save the holidays and the days to take leave in Google Calendar, Outlook or Apple Calendar. Your list and choices stay on your device."
    ],
    "faq": [
      [
        "Where do the holiday dates come from?",
        "From the Office Memorandum of the Department of Personnel and Training for holidays in Central Government offices in 2027. The link is under the result. No date was copied from a website or guessed."
      ],
      [
        "Are state government and bank holidays included?",
        "No. They have their own lists, which differ by state and bank. Add them with Add your own holiday so they count in the plan."
      ],
      [
        "Why can Id-ul-Fitr, Id-ul-Zuha, Muharram and Id-e-Milad change?",
        "The memorandum says the date can change by a day depending on the sighting of the moon. Check the official notice close to the day."
      ],
      [
        "What if a holiday falls on a Sunday?",
        "You do not get an extra day. The Government gives no substitute holiday when a holiday falls on a weekly off, so such days add nothing to the plan."
      ],
      [
        "How are the leave days chosen?",
        "The planner tries every way to place your leaves in the year and keeps the one that gives the best breaks for the style you chose."
      ]
    ]
  },
  'subtitle-shifter': {
    "lead": "Fix subtitles that come too early or too late. Shift an SRT or VTT file by seconds, or sync it with two points, and keep Hindi text correct.",
    "how": [
      "Open your .srt or .vtt file (or paste the text). The tool shows how many subtitles it found and which text encoding it used. Most files are UTF-8; if Hindi or accented letters look broken, pick another encoding from the list and the preview updates.",
      "If every line is late or early by the same time, use Shift: type seconds, such as 2.5 to move subtitles later or -1.2 to move them earlier. The buttons change it by half a second or a second at a time. If the subtitles start right but drift further apart as the film goes on, use Two-point sync: tell the tool when an early line really starts and when a late line really starts, and it works out both the shift and the speed change. This also fixes subtitles made for a different frame rate, such as 25 fps against 23.976 fps.",
      "No time can be negative. If you move subtitles earlier than the start of the film, a subtitle that ended before 0:00 is removed, one that started before 0:00 now starts at 0:00, and the tool tells you how many. The result is renumbered, and you can save it as SRT or WebVTT. Line breaks, Hindi text and VTT cue settings stay as they were.",
      "The result is saved as UTF-8, which VLC, MX Player, Kodi and browsers read correctly. For some old TVs, add the byte-order mark. The file never leaves your device."
    ],
    "faq": [
      [
        "Subtitle sync kaise karein?",
        "File kholiye. Agar saari lines barabar late hain to Shift mein seconds likhiye. Agar dheere-dheere sync bigadta hai to Two-point sync mein ek shuru ki aur ek aakhri line ka sahi time dijiye."
      ],
      [
        "My Hindi subtitles show question marks or strange letters.",
        "The file was read with the wrong encoding. Choose UTF-8 first. If that does not fix it, the file may be in an old 8-bit Hindi font encoding, which a browser cannot convert; look for a UTF-8 version of the subtitles."
      ],
      [
        "Does it change the text?",
        "No. Only the times change. The text, line breaks and WebVTT settings are kept."
      ],
      [
        "What happens if I shift earlier than zero?",
        "Subtitles that would end before the film starts are removed and those that start before it are moved to 0:00. You see a count before you download."
      ],
      [
        "Can it convert SRT to VTT?",
        "Yes. Choose WebVTT under Save as. Converting back to SRT works the same way."
      ]
    ]
  },
  'chord-transposer': {
    "lead": "Change the key of a song: paste chords with lyrics, move them up or down by semitones, add a capo and copy the result with the chords still over the right words.",
    "how": [
      "Paste your chord sheet. The tool understands two layouts: chords on their own line above the words, and chords in square brackets inside the words, like [Am]. A line counts as a chord line only when every word on it is a chord, so lyric lines are never changed, even when they contain words like A, Am or Dad.",
      "Move the slider to transpose by semitones (+2 takes C to D, -3 takes C to A). All kinds of chords work: minor, major 7, sus, add9, diminished, 6/9, and slash chords such as D/F# and Am7/G, where the bass note moves too. Choose whether results use sharps (C#), flats (Db) or keep the style of each chord in your sheet.",
      "To play in an easier shape, choose a capo fret. The sheet then shows the shapes to play with the capo on that fret, while the song sounds in the key you transposed to. For example, a song in A with the capo on fret 2 is played with G shapes.",
      "The chords stay over the same words. If a chord gets longer (A to A#m), the next chord on the line is pushed right only as far as needed. Copy the result or download it as a text file. Your text stays in the browser."
    ],
    "faq": [
      [
        "Chord transpose kaise karein?",
        "Chords ke saath lyrics paste kijiye aur slider se semitones chuniye. Capo lagana ho to capo fret chuniye. Nayi sheet copy kar lijiye."
      ],
      [
        "What does a capo do here?",
        "A capo raises the sound of the guitar. The tool lowers the chord shapes by the capo fret, so you play easy shapes while the song sounds in the new key."
      ],
      [
        "Will it change words in my lyrics?",
        "No. Only lines in which every word is a chord are changed. Lines with ordinary words, even A or Am among them, are left alone. A lone letter on a line cannot be told from a chord, so put it in brackets."
      ],
      [
        "Does it work for Hindi songs and bhajans?",
        "Yes. Hindi lyrics in Devanagari or in English letters pass through unchanged, and Western chord names are transposed."
      ],
      [
        "Why does it show C# and not Db?",
        "That depends on the Sharps or flats setting. Keep uses flats if the chord was written with a flat, otherwise sharps. Choose Always flats for keys like F, Bb and Eb."
      ]
    ]
  },
  'online-tanpura': {
    "lead": "A free online tanpura for riyaz, bhajan and kirtan. Pick Sa from C to B, choose Pa, Ma or Ni for the first string, and let it play.",
    "how": [
      "Press Play, then choose your Sa from the twelve keys. The tanpura plucks four strings in turn: the first string (Pa, Ma or Ni, an octave below Sa), then Sa twice, then the low Sa. The sound is made by your browser from a mathematical model of a string with a bright jawari buzz, so there are no recordings and nothing to download.",
      "Choose Pa for most ragas, Ma for ragas that leave out Pa, and Ni for ragas such as Marwa that need it. Pa, Ma and Ni are tuned in just intonation against Sa (3:2, 4:3 and 15:8, each one octave lower), so they sit in tune with your voice. The pitch of Sa for each key is shown in Hz, using A = 440 Hz as the reference.",
      "Speed sets how many strokes are played in a minute. Slow it down for a vilambit alaap and speed it up for a quicker bandish. Fine pitch moves everything up or down by up to 50 cents, which is half a semitone, so that you can match a harmonium or a shruti box that is not tuned to A = 440. Volume is set to a comfortable level, and you can change any of these while it is playing.",
      "The tanpura keeps playing until you press Stop, also when you switch to another tab or app on most phones. Choose to keep the screen awake if you want it on while you practise. Sound begins only after you press Play."
    ],
    "faq": [
      [
        "Online tanpura kaise use karein?",
        "Play dabaiye, apna Sa (jaise C ya D) chuniye aur Pa/Ma/Ni mein se pehli taar chuniye. Riyaz ke liye jitni der chahe chalne dijiye."
      ],
      [
        "Which Sa should I choose?",
        "Use the note that is comfortable for your voice. Many men sing from C to D and many women from F to G, but use the note at which your middle octave sits easily, and match it to your instrument with fine pitch."
      ],
      [
        "Why does it not start by itself?",
        "Browsers block sound until you press a button on the page. This is also better for you: nothing plays by surprise."
      ],
      [
        "Is this a recording?",
        "No. It is made by synthesis in your browser, so it is exact in pitch and can be set to any key without losing quality. Real tanpuras differ in their sound from one instrument to another, and this one is a close model, not a copy of any particular instrument."
      ],
      [
        "Does it work offline?",
        "Once the page has loaded, it needs no network to make the sound. Keep the page open and it keeps playing."
      ]
    ]
  },
  'question-paper-maker': {
    "lead": "Make a school question paper in English or Hindi: sections, question types, a marks total that is checked for you, an answer key and a clean A4 print.",
    "how": [
      "Fill the school name, exam, class, subject, time and date. Each section has a heading, a question type, marks for each question and, if you want a choice, \"attempt any N\". Type the questions one on each line. For multiple choice write the question, then the options, separated by the | sign, and optionally the answer at the end, like: Which is a prime number? | 4 | 6 | 7 | 9 | =c.",
      "For other question types, write the question and, if you want it in the answer key, add => and the answer. Under each short or long question you can leave writing lines. The paper uses your own words, in English, Hindi or both, and you can switch the labels (Time, Maximum marks, Section) to Hindi.",
      "The tool adds the marks for you. If a section says \"attempt any 4 of 6\", only 4 questions are counted. If you type a maximum marks figure that does not match the total, you see a warning; if you leave it empty, the total is printed on the paper.",
      "Print or save as PDF at A4, 100% scale. A question and its options are never split across pages. Turn on the answer key to get a separate last page. Drafts are saved in this browser, so you can come back and change last year's paper. Nothing is sent to a server."
    ],
    "faq": [
      [
        "Question paper kaise banayein?",
        "School ka naam, class aur subject bhariye, sections banaiye, har section mein questions likhiye aur Print dabaiye. Marks ka total apne aap jud jata hai."
      ],
      [
        "Can I write the paper in Hindi?",
        "Yes. Type the questions in Hindi (Devanagari) and switch the paper labels to Hindi. You can mix Hindi and English in the same paper."
      ],
      [
        "How does the marks check work?",
        "It multiplies the marks of each question by the number of questions to be answered, adds all sections and compares with the maximum marks you typed."
      ],
      [
        "Are my papers saved online?",
        "No. Drafts stay in your browser on this device. If you clear the site data or use another device, they are not there."
      ],
      [
        "Can I add pictures or diagrams?",
        "Not in this tool. Print the paper and paste diagrams in the space you leave, or leave extra lines under a question."
      ]
    ]
  },
  'family-tree-maker': {
    "lead": "Make a family tree in Hindi or English: add people, husbands and wives and children, see the generations, and print or save it.",
    "how": [
      "The page starts with an example family so that you can see how it works. Select a person on the left, change their name, dates and husband or wife on the right, and press Add a child to put a child under them. Children stand under the couple, and each generation is drawn on its own row with a label. To start your own, press Start empty and add the oldest person you know at the top.",
      "You can type names in Hindi (Devanagari), English or both, and dates as a year or a full date. Leave the death date empty for a living person. Remove takes out a person and all their children and grandchildren, and asks you first when that is more than one person. The preview updates as you type, and long names are shortened in the boxes only.",
      "Print or save it as PDF in the print dialog, or download the tree as an SVG picture for a poster or a printer shop. The tree is saved automatically in this browser. To keep a copy or work on another device, use Save file and then Open a saved file; the file is plain text that only you hold.",
      "Each person can have one husband or wife shown next to them. Second marriages and adoptions are not drawn as separate links, so add a note in the name, for example \"(2nd wife)\". This is a personal record for your family. It is not an official vanshavali, and it is not a legal document."
    ],
    "faq": [
      [
        "Family tree (vanshavali) kaise banayein?",
        "Sabse purane vyakti ko upar jodiye, phir Add a child se bachche jodte jaiye. Patni ya pati ka naam usi vyakti ke saath likhiye. Print dabakar PDF bana lijiye."
      ],
      [
        "Is this an official vanshavali?",
        "No. It is a printable family record that you make yourself. For a legal family certificate (for example a legal heir or family register), apply to the proper office."
      ],
      [
        "Is my family data stored on a server?",
        "No. It stays in your browser and in the file you save. If you clear the site data, the saved copy in the browser goes, so keep a file as a backup."
      ],
      [
        "How many people can I add?",
        "Up to 300 people. For very large trees, print in parts or download the SVG."
      ],
      [
        "Can I write names in Hindi?",
        "Yes. Choose the Hindi labels if you like and type in Devanagari. The picture uses the Devanagari font on your device."
      ]
    ]
  },
};
