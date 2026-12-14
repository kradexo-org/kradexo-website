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
};
