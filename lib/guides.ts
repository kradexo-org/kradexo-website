import type { Topic } from './site';

// Har guide haath se likha, apne tool se juda. Naya guide = yahan ek entry.
export type Guide = {
  slug: string;
  topic: Topic;
  group: string;
  title: string;
  description: string;
  date: string;
  lang: 'en' | 'hi';
  tools: string[]; // ITEMS ke slug
  sections: { h: string; p?: string[]; list?: string[]; steps?: string[] }[];
};

export const GUIDES: Guide[] = [
  {
    slug: 'ganesh-aarti-vidhi', topic: 'devotional', group: 'Aarti & chalisa', date: '2026-12-19', lang: 'hi', tools: ['jaap-counter'],
    title: 'जय गणेश जय गणेश देवा आरती की विधि और भाव',
    description: 'गणेश आरती का भाव समझें और घर पर आरती की थाली तैयार करने तथा आरती करने का सरल क्रम जानें।',
    sections: [
      { h: 'आरती का भाव', p: ['गणेश आरती में भक्त विघ्नहर्ता गणेश का स्मरण करते हैं। आरती में प्रकाश अर्पित करके श्रद्धा और कृतज्ञता व्यक्त की जाती है। परिवार की परंपरा के अनुसार आरती के बोल और क्रम अलग हो सकते हैं।'] },
      { h: 'थाली में क्या रखें', list: ['दीपक और घी या तेल की बत्ती', 'फूल और अक्षत', 'घंटी और प्रसाद, यदि घर की परंपरा में हों'] },
      { h: 'घर पर आरती कैसे करें', steps: ['पूजा की जगह साफ करें और गणेश जी का स्मरण करें।', 'दीपक सुरक्षित स्थान पर जलाएँ और अपने परिवार की परंपरा के अनुसार थाली घुमाएँ।', 'आरती गाएँ या सुनें और अंत में प्रसाद बाँटें।'] },
    ],
  },
  {
    slug: 'shiv-aarti-vidhi', topic: 'devotional', group: 'Aarti & chalisa', date: '2026-12-19', lang: 'hi', tools: ['jaap-counter'],
    title: 'ॐ जय शिव ओंकारा आरती का भाव और विधि',
    description: 'शिव आरती का भाव, पूजा की तैयारी और घर पर सरल तरीके से आरती करने का क्रम जानें।',
    sections: [
      { h: 'शिव आरती का भाव', p: ['शिव आरती में भगवान शिव का स्मरण और स्तुति की जाती है। भक्त अपनी परंपरा के अनुसार दीप अर्पित करके आरती गाते हैं।'] },
      { h: 'पूजा की तैयारी', list: ['दीपक और बत्ती तैयार रखें।', 'फूल या बेलपत्र परंपरा के अनुसार रखें।', 'आरती की पुस्तक से बोल पहले पढ़ लें।'] },
      { h: 'आरती का सरल क्रम', steps: ['पूजा स्थान साफ करें और शिव का ध्यान करें।', 'दीपक सुरक्षित ढंग से जलाएँ और आरती गाएँ।', 'परिवार की रीति के अनुसार आरती पूरी करके प्रसाद बाँटें।'] },
    ],
  },
  {
    slug: 'lakshmi-aarti-vidhi', topic: 'devotional', group: 'Aarti & chalisa', date: '2026-12-19', lang: 'hi', tools: ['jaap-counter'],
    title: 'ॐ जय लक्ष्मी माता आरती की विधि और भाव',
    description: 'लक्ष्मी आरती में उपयोग होने वाली सामान्य पूजा सामग्री और घर पर आरती का सरल क्रम समझें।',
    sections: [
      { h: 'आरती का भाव', p: ['लक्ष्मी आरती में देवी लक्ष्मी का स्मरण किया जाता है। दीप का प्रकाश श्रद्धा और शुभता के भाव से अर्पित किया जाता है।'] },
      { h: 'सामग्री', list: ['दीपक, बत्ती और पूजा की थाली', 'फूल और घर की परंपरा के अनुसार प्रसाद'] },
      { h: 'आरती कैसे करें', steps: ['पूजा स्थान तैयार करें।', 'दीपक सुरक्षित स्थान पर जलाएँ और आरती गाएँ।', 'अपनी पारिवारिक परंपरा के अनुसार आरती समाप्त करें और प्रसाद बाँटें।'] },
    ],
  },
  {
    slug: 'somvar-vrat-vidhi', topic: 'devotional', group: 'Vrat & festivals', date: '2026-12-19', lang: 'hi', tools: ['jaap-counter'],
    title: 'सोमवार व्रत की पूजा विधि और तैयारी',
    description: 'सोमवार व्रत की तैयारी, शिव पूजा का सामान्य क्रम और अलग-अलग पारिवारिक परंपराओं के बारे में जानें।',
    sections: [
      { h: 'व्रत की तैयारी', p: ['सोमवार व्रत की रीति परिवार और क्षेत्र के अनुसार बदलती है। व्रत रखने का निर्णय अपनी सेहत और जरूरतों को ध्यान में रखकर करें।'] },
      { h: 'पूजा का सामान्य क्रम', steps: ['पूजा की जगह और सामग्री तैयार करें।', 'शिव का स्मरण करें और अपनी परंपरा के अनुसार पूजा करें।', 'आरती और प्रार्थना के साथ पूजा पूरी करें।'] },
      { h: 'क्या हर घर में विधि एक जैसी है', p: ['नहीं। पूजा की सामग्री, समय और व्रत खोलने की रीति अलग हो सकती है। अपने परिवार की परंपरा या स्थानीय जानकार से मार्गदर्शन लें।'] },
    ],
  },

  {
    slug: 'om-jai-jagdish-hare-aarti', topic: 'devotional', group: 'Aarti & chalisa', date: '2026-12-14', lang: 'hi', tools: ['jaap-counter'],
    title: 'ॐ जय जगदीश हरे: आरती का अर्थ और विधि',
    description: 'ॐ जय जगदीश हरे आरती का परिचय, उसका भाव और घर पर आरती करने का सरल तरीका।',
    sections: [
      { h: 'आरती का परिचय', p: ['"ॐ जय जगदीश हरे" उत्तर भारत के घरों और मंदिरों में सबसे अधिक गाई जाने वाली आरतियों में से एक है। इसकी रचना आम तौर पर उन्नीसवीं सदी के विद्वान पंडित श्रद्धाराम फिल्लौरी की मानी जाती है।', 'यह भगवान विष्णु को जगत के स्वामी के रूप में संबोधित करती है, पर बहुत से परिवार इसे हर पूजा के अंत में गाते हैं।'] },
      { h: 'भाव क्या है', p: ['आरती में भक्त भगवान को माता, पिता और रक्षक मानकर अपना सब कुछ उन्हें सौंपता है। वह दुख और मन के विकार दूर करने, श्रद्धा और भक्ति बढ़ाने और सेवा का भाव देने की प्रार्थना करता है।', 'मूल बात समर्पण की है: जो कुछ मेरे पास है, वह आपका ही दिया हुआ है।'] },
      { h: 'घर पर आरती कैसे करें', steps: ['पूजा की जगह साफ़ करें और थाली में दीपक, कपूर या घी की बत्ती, फूल और अक्षत रखें।', 'दीपक जलाकर शांत मन से खड़े हों।', 'थाली को भगवान के सामने घड़ी की दिशा में धीरे-धीरे घुमाएँ।', 'सब मिलकर आरती गाएँ, घंटी धीमे बजाएँ।', 'अंत में आरती की लौ पर हाथ घुमाकर आँखों और सिर से लगाएँ और प्रसाद बाँटें।'] },
      { h: 'ध्यान रखें', list: ['रीति-रिवाज़ परिवार और क्षेत्र के अनुसार अलग होते हैं; अपने घर की परंपरा को प्राथमिकता दें।', 'दीपक को पर्दों और बच्चों से दूर रखें।', 'आरती के पूरे बोल अपनी पूजा की पुस्तक से पढ़ें, ताकि शब्द शुद्ध रहें।'] },
    ],
  },
  {
    slug: 'sooji-halwa-recipe', topic: 'kitchen', group: 'Recipe scaler', date: '2026-12-14', lang: 'en', tools: ['recipe-scaler'],
    title: 'Sooji Halwa for Four (and How to Scale It)',
    description: 'A simple sooji halwa for four people, with the steps that stop lumps and how to make it for more.',
    sections: [
      { h: 'Ingredients for 4', list: ['1/2 cup sooji (fine semolina)', '1/4 cup ghee', '1/3 cup sugar', '1 1/2 cup water', '1/4 tsp cardamom powder', '2 tbsp chopped nuts or raisins'] },
      { h: 'Method', steps: ['Heat the water with the sugar in a small pan until the sugar dissolves. Keep it hot.', 'Warm the ghee in a heavy pan on low heat and fry the nuts lightly. Take them out.', 'Add the sooji to the same ghee and stir all the time until it smells nutty and turns light golden, about 8 minutes.', 'Stand back and pour in the hot syrup slowly, stirring. It will splutter.', 'Keep stirring until the halwa leaves the sides of the pan. Add cardamom and nuts, cover for two minutes and serve.'] },
      { h: 'Why it goes wrong', p: ['Lumps usually come from adding water too fast or not stirring while you pour. A dull, raw taste means the sooji was not roasted long enough, and a burnt one means the heat was too high.'] },
      { h: 'Cooking for more people', p: ['Paste the ingredient list into the recipe scaler, set "recipe is for" to 4 and enter your number of guests. For a large batch use a wide, heavy pan and expect roasting to take longer.'] },
    ],
  },
  {
    slug: 'concrete-for-10x10-slab', topic: 'home', group: 'Outdoor', date: '2026-12-14', lang: 'en', tools: ['concrete'],
    title: 'How Much Concrete Do I Need for a 10x10 Slab?',
    description: 'Cubic yards and bag counts for a 10 by 10 foot slab at 4, 5 and 6 inches, with 10% waste.',
    sections: [
      { h: 'The short answer', p: ['A 10 × 10 ft slab that is 4 inches thick holds 1.23 cubic yards. With 10% extra for spills and uneven ground, order about 1.36 cubic yards, or about 62 bags of 80 lb mix.'] },
      { h: 'By thickness, including 10% waste', list: ['4 in: about 1.36 cubic yards (62 bags of 80 lb, or 82 bags of 60 lb)', '5 in: about 1.70 cubic yards (77 bags of 80 lb)', '6 in: about 2.04 cubic yards (92 bags of 80 lb)'] },
      { h: 'How the number is worked out', p: ['Multiply length by width by thickness in feet: 10 × 10 × 0.333 = 33.3 cubic feet. Divide by 27 to get cubic yards. Bag counts assume about 0.60 cubic feet of mixed concrete from an 80 lb bag and 0.45 from a 60 lb bag; check the yield printed on your bag.'] },
      { h: 'Before you buy', list: ['Measure thickness in several places. A base that dips by half an inch adds a lot of concrete.', 'For this volume, compare the price of ready-mix delivery with mixing bags by hand. Dozens of bags is heavy work.', 'Local rules may set a minimum thickness or need a permit.'] },
    ],
  },
];

export const guidePath = (g: Guide) => `/${g.topic}/${g.slug}`;
