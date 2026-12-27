import type { Article } from './content';

// Likhe hue text: naye tools (batch 2026-12-27). Har tool ka apna text, template nahi.
export const MORE_ARTICLES: Record<string, Article> = {
  'typing-master': {
    lead: 'Free English and Hindi typing test with an on-screen keyboard, beginner lessons and CPCT-style practice. No sign-up.',
    how: [
      'Pick English or Hindi, choose 1, 2, 5, 10 or 15 minutes and start typing. The clock starts with your first key. When time runs out you see gross WPM, net WPM, accuracy and a list of the words you got wrong. Results are saved on this device only.',
      'Hindi typing uses the standard InScript layout on a normal English keyboard. The page reads the physical key you press, so no Hindi keyboard needs to be installed: the on-screen keyboard shows the Hindi letter on every key, and Shift gives the second letter. If your computer or phone already has a Hindi keyboard, choose that option and type as you normally do.',
      'New to typing? Use Beginner practice. It starts with the home row (A S D F and J K L ;), then adds the top and bottom rows. The keyboard lights up the next key and names the finger to use. Keep your eyes on the text, not on your hands.',
      'CPCT style mode is a 15 minute practice run with a target of 20 WPM in Hindi or 30 WPM in English. It is practice only and does not use the official CPCT scoring, so read the latest notice from the exam body before the real test. Remington GAIL is not included yet, because the published charts we found disagree with each other.',
    ],
    faq: [
      ['What is the difference between gross and net WPM?', 'Gross WPM counts every character you typed, five characters to a word. Net WPM takes off the wrong words you left uncorrected, per minute. Exams normally judge you on net speed and accuracy.'],
      ['Which Hindi layouts work?', 'InScript, typed from an English keyboard, and any Hindi keyboard your device already has. Remington GAIL and Kruti Dev are not supported here.'],
      ['How do I type a half letter or ज्ञ in InScript?', 'Type the consonant, then the halant key (D), then the next consonant: क + ् + ष makes क्ष. Shift with 3 to 8 on the number row types ्र, र्, ज्ञ, त्र, क्ष and श्र in one press.'],
      ['Can I turn Backspace off?', 'Yes. Choose Off, or allow it only inside the current word, which is how many exams are run.'],
      ['Is my typing sent anywhere?', 'No. The test runs in your browser and the history is stored only in this browser.'],
    ],
    sources: [
      ['Microsoft Windows Devanagari InScript keyboard layout (KBDINDEV)', 'https://kbdlayout.info/kbdindev/'],
      ['xkeyboard-config: Indian (Devanagari InScript) layout', 'https://gitlab.freedesktop.org/xkeyboard-config/xkeyboard-config/-/blob/master/symbols/in'],
    ],
  },

  'add-name-date-on-photo': {
    lead: 'Write a name and date on your photo for exam and form uploads. Choose where it goes, how big it is and the file size.',
    how: [
      'Many online forms ask for a photo with the candidate name and the date it was taken written on it. Choose your photo, type the name, pick the date and the style (for example 27/12/2026 or 27 Dec 2026), and the text appears on the picture straight away.',
      'Put the text at the bottom, centre or corner, and set its size as a percentage of the picture height so it stays readable on any photo. A plain strip behind the text keeps it clear even on a busy background. If your form asks for a particular position or colour, change them here.',
      'Save as JPG or PNG. For JPG you can give a largest file size in KB and the tool lowers the quality, and if needed the picture size, until the file fits. The photo is read with its camera rotation applied, so a phone photo does not come out sideways. All of it happens in your browser; the photo is never uploaded.',
    ],
    faq: [
      ['Photo par naam aur date kaise likhein?', 'Photo chunein, naam type karein, date chunein aur Download dabayein. Naam aur date photo ke pixels mein likh jaate hain, isliye form par upload karne ke baad bhi dikhte hain.'],
      ['Will the text cover my face?', 'Keep the strip at the bottom and the size small. The preview shows exactly what will be saved.'],
      ['Can I use today\'s date or an older one?', 'The date box starts with today. Change it to the date your form asks for.'],
      ['Does it keep my location data?', 'No. The saved picture is made fresh from the pixels, so camera and GPS details are not copied.'],
    ],
  },
  'photo-signature-joiner': {
    lead: 'Join a photo and a signature into one picture, at the pixel size and file limit your form asks for.',
    how: [
      'Some application forms take a single image with the photo on top and the signature below. Choose both pictures, pick a layout (photo above signature, or side by side), set the width and height in pixels and drag the slider to give the photo more or less of the space.',
      'Each picture is fitted inside its own box without cropping, so a signature is never cut off. Switch on "Fill each box" if you prefer the box filled and the edges cropped. You can add a gap and change the background colour.',
      'If the form has a size limit, type it in KB. The file is saved as a JPG, and the tool lowers the quality, and if needed the size, until it fits. Because the size rules differ from form to form, read the notice of your own form and enter its numbers; the ready-made sizes are only starting points.',
    ],
    faq: [
      ['Photo aur signature ek saath kaise jodein?', 'Dono pictures chunein, layout aur size set karein, preview dekhein aur Download JPG dabayein.'],
      ['Which size should I use?', 'The one in your form\'s instructions. This page cannot know it, so it only offers sample sizes.'],
      ['Can I fix a dark signature photo first?', 'Use Signature Resize to clean up and trim the signature, then bring the result here.'],
      ['Are my pictures uploaded?', 'No. Both stay in your browser.'],
    ],
  },
  'passport-photo-a4-sheet': {
    lead: 'Crop a passport photo and print as many copies as fit on A4 or photo paper, at true size with cut lines.',
    how: [
      'Choose a photo and a size. 35 × 45 mm and 2 × 2 inch are built in, and Custom takes any size in millimetres. Drag the picture inside the frame and use the zoom slider until the face sits where you want it. The preview is exactly what will be printed.',
      'Then pick the paper (A4, 4 × 6 inch, 5 × 7 inch or A5), the gap between photos and the page margin. The sheet is filled with as many copies as fit, or the number you type. Dotted cut lines go around each photo.',
      'The sheet is made at 300 DPI, so a 35 × 45 mm photo is 413 × 531 pixels. Download it as a PDF or an image, or use Print. When you print, choose 100% or Actual size, not Fit to page, otherwise the photos will not be the size you set. Measure one with a ruler after the first print.',
    ],
    faq: [
      ['Passport size photo A4 mein kaise print karein?', 'Photo chunein, size 35 × 45 mm rakhein, zoom se chehra set karein aur PDF download karke 100% scale par print karein.'],
      ['How many 35 × 45 mm photos fit on A4?', 'With a 5 mm margin and a 2 mm gap, 30 photos (5 across, 6 down) fit. The page shows the count for your settings.'],
      ['Will my photo be accepted for a passport or visa?', 'This tool only crops and lays out. Rules for background, head size and expression are set by the office or exam body, so check the notice of your own application.'],
      ['Why is the print slightly different in size?', 'The printer driver may be scaling the page. Set it to Actual size or 100% and turn off "Fit to page".'],
    ],
  },
  'signature-resize': {
    lead: 'Resize a signature to exact pixels and a file size in KB. 140 × 60 px under 20 KB is one click.',
    how: [
      'Photograph your signature in good light on white paper, or scan it, and choose the file. Enter the width and height in pixels and the largest size in KB. The tool can cut away the empty paper around the ink so your signature fills the box, then fits it to the size you asked for.',
      'Fit has three modes: keep the shape and add white space (nothing is cut), stretch to the exact size (the signature may look squashed), or fill the box and crop the edges. For most forms the first is the safest.',
      'To meet a KB limit the quality of the JPG is lowered step by step. If even the lowest useful quality is too large, the picture is made a little smaller until it fits, and you are told. A pen signature with thick, dark ink compresses best; a pencil or thin pen on grey paper may look faded, so use a dark pen.',
    ],
    faq: [
      ['Signature ko 20 KB mein kaise badlein?', 'Signature chunein, size 140 × 60 rakhein, limit 20 KB likhein aur Resize dabayein. File ka asli size result mein dikhta hai.'],
      ['What if my form asks for another size?', 'Type its width, height and KB limit. The presets are only examples. Always follow the notice of your own form.'],
      ['JPG or PNG?', 'JPG is much smaller for the same look, so it is better for a KB limit. Use PNG only if the form asks for it.'],
      ['Is my signature uploaded anywhere?', 'No. It is processed in your browser and disappears when you close the page.'],
    ],
  },
  'hide-aadhaar-number': {
    lead: 'Cover the Aadhaar number, or any detail, in a photo or scan with solid boxes before you share it.',
    how: [
      'Choose a picture of your card, drag with the mouse or your finger to draw boxes over the parts you want to hide, and download the result. The number is covered with a solid colour. Black is the default.',
      'Solid fill is used, not blur, because blurred text can sometimes be sharpened back into readable text. When you save, the boxes are burned into the pixels: the covered area is replaced, and the file is made from scratch, so the original pixels under the boxes are not in it and no camera, date or location details are copied.',
      'For an Aadhaar card, the usual way to mask is to cover the first 8 of the 12 digits and leave the last 4. The QR code holds your details too, so cover it if you do not want to share them. UIDAI also offers a masked e-Aadhaar download on myaadhaar.uidai.gov.in; check whether the place you are sending it to accepts that, or a self-masked copy.',
    ],
    faq: [
      ['Aadhaar number photo mein kaise chhupayein?', 'Photo chunein, pehle 8 digits par box banayein aur download karein. Box pixels mein jal jaate hain, wapas hataye nahi ja sakte.'],
      ['Why not blur?', 'Blur and pixelation keep some of the original information, and tools exist that can partly recover it. A solid box removes it.'],
      ['Can someone remove the boxes later?', 'No. Only the saved file matters, and in it the covered pixels are gone. Keep your original photo safe, because it still shows everything.'],
      ['Is the picture uploaded?', 'No. Everything happens in your browser. You can switch off the internet after the page loads and it still works.'],
      ['Is a masked copy always accepted?', 'No. Some offices need the full number. Ask the person or office asking for it, and write the purpose and date on the copy if they allow it.'],
    ],
    sources: [['UIDAI: myAadhaar portal (masked Aadhaar download)', 'https://myaadhaar.uidai.gov.in/']],
  },
  'screenshot-beautifier': {
    lead: 'Turn a plain screenshot into a clean image with a gradient background, window frame, shadow and rounded corners.',
    how: [
      'Paste a screenshot from the clipboard (Ctrl + V) or choose a file. Pick a background gradient or your own two colours, then set the padding, corner roundness and shadow. A browser bar or window dots can be added at the top.',
      'Choose a canvas shape to match where you will post it: the size of the screenshot, a square, 4:5 portrait or 16:9 wide. The screenshot is centred and the background fills the rest.',
      'Export as PNG at the same pixel size or twice as big for a sharper result. Very large results are limited to about 5000 pixels on the longest side so your browser does not run out of memory. Everything runs on your device.',
    ],
    faq: [
      ['Screenshot ko sundar kaise banayein?', 'Screenshot paste karein, gradient chunein, padding aur shadow set karein aur PNG download karein.'],
      ['Does it hide private data in the screenshot?', 'No. Cover passwords, numbers or names first with Hide Aadhaar Number or another editor.'],
      ['Which format should I save in?', 'PNG keeps text in screenshots sharp. A JPG would be smaller but can blur small text.'],
      ['Can I use my own colours?', 'Yes. Choose the rainbow swatch and pick two colours, and set the angle.'],
    ],
  },
  'heic-to-jpg-converter': {
    lead: 'Convert iPhone HEIC photos to JPG or PNG, one or many, without uploading anything.',
    how: [
      'iPhones save photos as HEIC to save space, but many websites, forms and older Windows programs only accept JPG. Choose or drop the HEIC files (up to 100), pick JPG or PNG and the quality, and each one is converted on your device. With several files you can download them all as one ZIP.',
      'Some browsers, such as Safari, can open HEIC themselves, and the tool uses that when it can. Otherwise it loads a small free decoder, libheif, only when you first convert a file, so the page stays light for everyone else. Nothing about your photos is sent to a server.',
      'The converted photo is the same size in pixels as the original. JPG at 90% looks almost the same as HEIC and is usually a bit bigger; choose PNG only if you need it lossless, because it will be much larger. Photos are saved the right way up, but camera and location details are not copied.',
    ],
    faq: [
      ['iPhone photo ko JPG mein kaise badlein?', 'HEIC files chunein, JPG select karein aur convert hone ke baad Download dabayein. Kai files ho to Download all se ZIP milega.'],
      ['Why is the first photo slow?', 'The decoder is loaded the first time. Later files in the same visit are quicker.'],
      ['Is quality lost?', 'JPG is a lossy format, so a very small amount is, at 90% or more it is hard to see. PNG loses nothing.'],
      ['Can I change the iPhone setting instead?', 'Yes. In Settings, Camera, Formats, choose Most Compatible, and new photos are saved as JPG.'],
    ],
  },
  'change-image-dpi': {
    lead: 'Set the DPI of a JPG or PNG, for example 300 DPI for print. The pixels are not changed, and no detail is added.',
    how: [
      'DPI (dots per inch) is a note inside the file that tells a printer or a design program how large to print the picture. It does not change the number of pixels. A 1200 × 1800 pixel photo prints 4 × 6 inches at 300 DPI and 16.7 × 25 inches at 72 DPI, and it is the same picture either way.',
      'Choose one or many pictures, type the DPI or pick 72, 96, 150, 200, 300 or 600, and download. For JPG and PNG files only the small DPI tag is rewritten, so the picture itself is untouched and not recompressed. The list shows the old DPI and the print size at the new one. Other formats such as WebP are saved as lossless PNG first.',
      'This is why a "300 DPI" requirement is often met just by setting the tag, if the pixel size is large enough. But if a form asks for a minimum pixel size, DPI will not help: you need a picture that really has more pixels. Making a small picture larger only blurs it.',
    ],
    faq: [
      ['Image ka DPI kaise badlein?', 'Picture chunein, DPI likhein (jaise 300) aur download karein. Pixels wahi rehte hain, sirf print size ka tag badalta hai.'],
      ['Does 300 DPI make my photo sharper?', 'No. DPI changes the print size note, not the detail. Only a picture with more pixels can print sharper.'],
      ['Is the picture recompressed?', 'No. JPG and PNG are patched in place, so quality is exactly the same.'],
      ['How do I find the DPI of a picture?', 'Add it to the list and the old DPI is shown. Many screenshots and phone photos have none set.'],
    ],
  },
  'instagram-grid-maker': {
    lead: 'Cut one large picture into a 3 × 3 or other grid for Instagram, and post the pieces in the right order.',
    how: [
      'Choose a picture, pick a grid (3 × 3 is nine posts, 3 × 1 is three) and the shape of each post. Drag the picture to place it and zoom until the part you want is inside the grid. The preview shows the cut lines and a number on each piece.',
      'The numbers are the order to post in. Instagram shows the newest post at the top left, so you post the bottom-right piece first and the top-left one last. The ZIP names the files 01, 02, 03 and so on in posting order, so you just post them one after another.',
      'Instagram has changed how it crops posts on the profile grid in the past, and not every account sees the same thing. Check on your own profile whether posts show as squares or as tall rectangles, then choose the matching shape here. Whether a tall grid shows your pieces without cutting part away is something only your own profile can tell you. Use a big, sharp picture: each column needs about 1080 pixels.',
    ],
    faq: [
      ['Instagram grid kaise banayein?', 'Badi photo chunein, 3x3 grid rakhein aur ZIP download karein. Files 01 se shuru karke order mein post karein.'],
      ['In which order do I post?', 'File 01 first, then 02 and so on up to the last number. The last post goes to the top left.'],
      ['Why do my pieces look cut off on my profile?', 'Your profile may crop posts to a different shape than the one chosen here. Try the other shapes.'],
      ['Is the picture uploaded?', 'No. It is cut in your browser. You upload the pieces to Instagram yourself.'],
    ],
  },
  'tambola-ticket-generator': {
    lead: 'Make valid tambola (housie) tickets to print, and call numbers 1 to 90 with voice. Good for kitty parties, family nights and classrooms.',
    how: [
      'A tambola ticket has 3 rows and 9 columns. It holds 15 numbers, 5 in every row. The first column uses 1 to 9, the second 10 to 19, and so on up to the last column, 80 to 90. Every column holds one, two or three numbers, and they go up from top to bottom. Every ticket made here follows these rules, and no two tickets are the same.',
      'Choose "Strips of 6" and each group of six tickets uses every number from 1 to 90 exactly once, which is how printed tambola books are made, so each number is on exactly one ticket of the strip. "Separate tickets" makes each ticket on its own, so the same number can turn up on several tickets, and the page makes sure no two tickets are identical. Set the heading, make the tickets and press Print: two tickets fit across an A4 page, with thick borders so they are easy to cut.',
      'To play, open the Number caller. Press Next number and it picks a number from those not yet called and says it aloud, for example "four, seven. Forty-seven". Pick English or Hindi for the voice, or turn on automatic calling every 4, 7 or 10 seconds. The board shows everything called so far, and Undo takes back the last number if you called by mistake. The voice comes from your device, so what you hear depends on the voices installed on it.',
    ],
    faq: [
      ['Tambola ticket kaise banayein aur print karein?', 'Kitne tickets chahiye woh chunein, Make tickets dabayein aur Print tickets dabayein. Har ticket mein 15 number hote hain, har row mein 5.'],
      ['What are the usual prizes?', 'Early Five, Top Line, Middle Line, Bottom Line, Corners and Full House are common, but every group decides its own. This page does not check winners, so keep the called list on screen to verify claims.'],
      ['Are the tickets fair?', 'Each is made from a secure random number generator and checked against the layout rules. In a strip of 6 every number appears on exactly one ticket.'],
      ['Why does the voice sound different on my phone?', 'The page uses the speech voices of your device. Install an English (India) or Hindi voice in its settings for a better sound.'],
      ['Can I play without printing?', 'Yes. Tap a number on a ticket on screen to mark it.'],
    ],
  },
  'plot-area-calculator': {
    lead: 'Find the area of an irregular plot from its sides and one diagonal. Get square feet, square metres, gaj, acre and bigha.',
    how: [
      'Most plots are not perfect rectangles, so length times width does not work. Go round the plot and measure the four sides in order (AB, BC, CD, DA), then measure one diagonal, AC. The diagonal cuts the plot into two triangles, and the calculator works out each triangle from its three sides (Heron\'s formula) and adds them. The drawing beside the answer is to scale, so you can see at once if a number was typed wrongly.',
      'Four sides alone do not fix the area. A rope of four fixed lengths can be pulled into a flat, narrow shape or pushed out into a fat one, and the area changes. This is why the diagonal is needed, and why the page also shows the largest area those four sides could ever enclose, which your real plot cannot go beyond. If the plot is dented inward at a corner, tick the box and the smaller triangle is subtracted instead of added.',
      'For a plot with five or more corners, divide it into triangles from one corner, measure the three sides of each and use "Split into triangles". The calculator refuses a triangle that cannot exist, for example 20, 10 and 5, because two short sides must add up to more than the longest. That usually means a measurement was taken or typed wrongly. Lengths can be in feet, metres or gaj. The answer is shown in square feet, square metres, gaj, acre, hectare and bigha, and since a bigha is different in different states, choose where the land is, or enter your local size.',
    ],
    faq: [
      ['Plot ka kshetrafal (area) kaise nikalein jab plot tedha ho?', 'Chaaron sides aur ek diagonal naapein. Plot do triangles mein bant jaata hai aur dono ka area jodkar poora area milta hai.'],
      ['Can I find the area from four sides only?', 'No. The same four sides can give many different areas. Measure a diagonal as well, or divide the plot into triangles.'],
      ['How many sq ft is one gaj?', 'One gaj (square yard) is 9 square feet. For land measures, gaj usually means square yard.'],
      ['Is this valid for registry or sale?', 'No. It is for planning and understanding. For a sale deed, a dispute or a loan, use the measurement of a licensed surveyor and your land record.'],
      ['Why is my bigha answer different from my neighbour\'s village?', 'A bigha has a different size in different states, and sometimes in different districts. Ask the patwari for the local size and use "Other area".'],
    ],
    sources: [
      ['Punjab town planning document (1 bigha = 3025 sq yd)', 'https://puda.punjab.gov.in/sites/default/files/Misc(1050-67_CTP(Pb)_SP-135_)449.pdf'],
      ['Assam Statistical Handbook', 'https://des.assam.gov.in/sites/default/files/swf_utility_folder/departments/ecostat_medhassu_in_oid_3/this_comm/statistical_hand_book_assam_2018.pdf'],
      ['West Bengal Registration FAQ', 'https://wbregistration.gov.in/'],
    ],
  },
  'photo-to-cross-stitch-pattern': {
    lead: 'Turn a photo into a cross-stitch pattern with a symbol chart, a colour list, thread counts and a printable PDF.',
    how: [
      'Choose a photo, then decide how big the pattern should be. The width in stitches sets the detail: 40 to 60 is quick and simple, 100 to 150 keeps faces recognisable but takes a long time. Choose how many colours to use. Fewer colours are easier to stitch and cost less in thread. The page reduces the picture to your grid and picks the best colours for it, and you see the result as a symbol chart with a row and column number at every tenth line.',
      'The colour list shows each colour as a hex code with its symbol, the number of stitches and a rough number of skeins. It does not copy any thread maker\'s colour table, because those tables belong to the makers. Match each hex colour by eye, or with the chart of the thread brand you use. The size on fabric depends on the Aida count: 14 count has 14 stitches to an inch, so an 80-stitch-wide pattern is about 5.7 inches wide.',
      'Download the PDF to get a key page and then the chart split over A4 pages, each with its numbers so that you can match one page to the next. Photos with a simple subject on a plain background work much better than busy ones. "Leave very light areas unstitched" skips the white background, so you only stitch the subject.',
    ],
    faq: [
      ['Photo se cross stitch pattern kaise banayein?', 'Photo chunein, stitches ki chaudai aur colours ki sankhya rakhein, symbol chart dekhein aur PDF download karke print karein.'],
      ['How many colours should I use?', 'Eight to fifteen is a good start. Faces and skies need more colours to look smooth, logos and cartoons need fewer.'],
      ['How accurate is the thread estimate?', 'It is a guide. It assumes a 6-strand skein of 8 metres and extra thread for the back of the work and for waste. Buy a skein more than shown for the main colours.'],
      ['Can I edit the pattern?', 'Not here. Change the width and colours until it looks right, then edit by hand on the printed chart.'],
      ['Is my photo uploaded?', 'No. The pattern is made in your browser.'],
    ],
  },
};

import { BATCH2_ARTICLES } from './content3';
Object.assign(MORE_ARTICLES, BATCH2_ARTICLES);
