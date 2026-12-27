// "Tips & tricks" for the tools added on 2026-12-27.
export const MORE_TIPS: Record<string, string[]> = {
  'typing-master': [
    'Rest your fingers on the home row (A S D F and J K L ;) and let each finger move only to its own keys.',
    'Aim for accuracy first. A run with 98% accuracy at 25 WPM beats 40 WPM full of corrections.',
    'Do two or three short tests every day instead of one long session. Five minutes daily builds speed faster.',
    'In Hindi, type the consonant, then the matra: कि is क then ि. The short i matra is typed after the letter in InScript, unlike older typewriter layouts.',
    'Use your own text to practise the words you meet at work or in your exam syllabus.',
  ],
  'add-name-date-on-photo': [
    'Take the photo against a plain light wall in daylight, then add the text. A clean photo looks better than a clever edit.',
    'Keep the text small and in the bottom strip so it never touches the face.',
    'If the form has a KB limit, type it before you download instead of shrinking the file afterwards.',
    'Write the name exactly as it is on your documents, with the same spelling and order.',
  ],
  'photo-signature-joiner': [
    'Sign with a dark pen on plain white paper and photograph it straight on, so the lines are dark and the paper is bright.',
    'Give the photo the larger share, around 75%, and the signature the rest.',
    'Download, then open the file once to check it looks right before you upload it to the form.',
    'Keep the original photo and signature files, because the next form may ask for a different size.',
  ],
  'passport-photo-a4-sheet': [
    'Print one test sheet on plain paper first and measure a photo with a ruler before you use photo paper.',
    'In the print window choose Actual size or 100%. "Fit to page" shrinks the photos.',
    'Leave the dotted cut lines on, then cut along the middle of each line with a paper trimmer.',
    'A 4 × 6 inch sheet is cheaper to print at a photo shop than a full A4, if you only need a few copies.',
  ],
  'signature-resize': [
    'Use a dark pen. Thin or light ink turns pale when the file is made small.',
    'Leave "Cut away the empty paper" on, so the signature uses the whole box.',
    'JPG makes a much smaller file than PNG, so use JPG when there is a KB limit.',
    'After the resize, check the preview. If the signature looks squashed, change Fit to "Keep the shape".',
  ],
  'hide-aadhaar-number': [
    'Draw a box a little larger than the digits, so no edge of a number peeks out.',
    'Check the zoomed preview before you download. A missed digit stays visible.',
    'Cover the QR code as well if you do not want to share the details inside it.',
    'Share the masked copy, and keep your original somewhere private.',
  ],
  'screenshot-beautifier': [
    'Crop your screenshot first so it shows only what matters. Extra padding makes the text small.',
    'Use the 4:5 shape for Instagram and LinkedIn, and 16:9 for slides and YouTube thumbnails.',
    'Export at 2× when the picture will be viewed on a phone, so the text stays sharp.',
    'Keep the padding between 6% and 12%. More than that makes the screenshot look tiny.',
  ],
  'heic-to-jpg-converter': [
    'To stop getting HEIC at all, set the iPhone camera format to Most Compatible.',
    'Convert many photos at once and download the ZIP instead of saving them one by one.',
    'Use JPG at 90% for sharing and forms. Use PNG only when you need every detail.',
    'If a file fails, check it opens on your phone. A damaged or partly copied file cannot be converted.',
  ],
  'change-image-dpi': [
    'For print, look at the pixel size first. A 4 × 6 inch print needs about 1200 × 1800 pixels at 300 DPI.',
    'DPI does not change how a picture looks on a screen. It only matters for printing and some forms.',
    'You can drop many files at once and download them as a ZIP.',
    'If you need more pixels, you need a better original. Enlarging a small photo does not bring back detail.',
  ],
  'instagram-grid-maker': [
    'Start with a large picture, at least 3240 pixels wide for a 3-column grid, so each piece is sharp.',
    'Put the important part of the picture in the middle of a tile, not on a cut line.',
    'Post all pieces on the same day, in order, so your profile shows the whole picture straight away.',
    'Look at how your own profile crops posts first, then choose the matching shape.',
  ],
  'tambola-ticket-generator': [
    'Print one strip of 6 for each group of players so that every number is on exactly one ticket.',
    'Agree on the prizes before the game starts and write them on a board.',
    'Keep the called numbers visible on the board so a claim can be checked in a few seconds.',
    'Turn automatic calling to 7 seconds for a relaxed game, and 4 seconds for children who read fast.',
  ],
  'plot-area-calculator': [
    'Pull the tape tight and level, and measure each side twice. A sagging tape makes the plot look bigger than it is.',
    'Label the corners A, B, C and D in order as you walk round, and measure the diagonal between A and C.',
    'If the drawing looks nothing like your plot, one measurement was typed wrongly. Check the longest side first.',
    'For a plot with more than four corners, use Split into triangles and measure each triangle from one common corner.',
    'Use the same unit for every side before you type them. Mixing feet and metres is the most common mistake.',
  ],
  'photo-to-cross-stitch-pattern': [
    'Crop the photo first so the subject fills the picture, then upload it.',
    'Try 8, 12 and 16 colours and look at each chart before you pick one.',
    'Print the PDF at 100% on A4 and put a ruler against the chart to check the size.',
    'Mark off finished rows with a highlighter, and start from the centre of the fabric, where the chart lines cross.',
  ],
};

import { BATCH2_TIPS } from './tips3';
Object.assign(MORE_TIPS, BATCH2_TIPS);
