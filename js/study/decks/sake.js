export const TOPICS = [
  {
    id: 'basics',
    label: '🍚 Basics',
    guide: [
      {
        heading: 'Ingredients',
        points: [
          'Four ingredients: rice, water, koji and yeast.',
          'Sake rice (sakamai) has large grains with a starchy white core (shinpaku). Yamada Nishiki is the most famous; Omachi and Gohyakumangoku are others.',
          'Koji: steamed rice grown with the mold Aspergillus oryzae. Its enzymes turn rice starch into sugar.',
          'Water is about 80% of sake. Hard water (Nada) gives dry, firm sake; soft water (Fushimi) gives softer, rounder sake.'
        ]
      },
      {
        heading: 'Polishing',
        points: [
          'Seimai-buai: the percentage of each grain left after polishing. 60% means 40% was polished away.',
          'The outer layers hold protein, fat and minerals that give rough flavors; more polishing gives a cleaner, more aromatic sake.',
          'A lower number means more polishing.'
        ]
      },
      {
        heading: 'Brewing',
        points: [
          'Sake is brewed, not distilled, so "rice wine" is misleading: it is made more like beer.',
          'Multiple parallel fermentation: koji turns starch into sugar while yeast turns sugar into alcohol, at the same time in one tank.',
          'Shubo (or moto): the yeast starter. Moromi: the main mash, built up in three additions over four days.',
          'The mash is pressed, filtered and usually pasteurized twice.',
          'Undiluted sake is about 18–20% ABV; most is cut with water to about 15–16%.',
          'The toji is the master brewer; the brewery is a kura.'
        ]
      }
    ],
    cards: [
      { q: 'Is sake distilled?', a: 'No. It is brewed, more like beer than wine or spirits.' },
      { q: 'Four ingredients of sake?', a: 'Rice, water, koji and yeast.' },
      { q: 'What is koji?', a: 'Steamed rice grown with the mold Aspergillus oryzae.' },
      { q: 'What does koji do?', a: 'Its enzymes turn rice starch into sugar that yeast can ferment, like malting does for beer.' },
      { q: 'What is multiple parallel fermentation?', a: 'Starch turns into sugar and sugar into alcohol at the same time, in the same tank.' },
      { q: 'What is seimai-buai?', a: 'The polishing ratio: the percentage of each rice grain left after polishing.' },
      { q: 'Seimai-buai of 60% means?', a: '60% of the grain remains; 40% was polished away.' },
      { q: 'Why polish sake rice?', a: 'The outer layers hold protein and fat that give rough flavors. More polishing gives a cleaner, more aromatic sake.' },
      { q: 'Most famous sake rice?', a: 'Yamada Nishiki, often called the king of sake rice.' },
      { q: 'What is shinpaku?', a: 'The starchy white core of a sake rice grain.' },
      { q: 'Hard vs soft brewing water?', a: 'Hard water (Nada) gives dry, firm sake; soft water (Fushimi) gives softer, rounder sake.' },
      { q: 'What is moromi?', a: 'The main fermenting mash of rice, koji, water and yeast.' },
      { q: 'Typical ABV of sake?', a: 'About 15–16% after adding water; undiluted sake is about 18–20%.' },
      { q: 'How many times is sake usually pasteurized?', a: 'Twice: after pressing and again before bottling.' },
      { q: 'What is a toji?', a: 'The master brewer of a sake brewery.' }
    ]
  },
  {
    id: 'grades',
    label: '🏷️ Grades',
    guide: [
      {
        heading: 'Junmai vs added alcohol',
        points: [
          'Junmai ("pure rice"): only rice, koji and water. No added alcohol, and no minimum polishing ratio.',
          'Non-Junmai premium grades add a little distilled alcohol (aruten), at most 10% of the rice weight.',
          'Added alcohol lifts aroma and makes the sake lighter and drier; it is not a sign of cheap sake.'
        ]
      },
      {
        heading: 'Special designation (Tokutei meisho-shu)',
        points: [
          'Eight premium grades, set by polishing ratio and whether alcohol is added.',
          'Honjozo: polished to 70% or less, a little alcohol added. Light and dry, good warm.',
          'Ginjo: 60% or less. Daiginjo: 50% or less. Both are fermented slowly and cold for fruity aromas (ginjo-ka).',
          'Add "Junmai" for no added alcohol: Junmai Ginjo, Junmai Daiginjo.',
          'Tokubetsu ("special"): 60% or less, or a special method stated on the label.'
        ]
      },
      {
        heading: 'Futsushu',
        points: [
          'Table sake: no polishing or additive rules. Most sake sold in Japan.',
          'Often cheap and drunk warm.'
        ]
      }
    ],
    cards: [
      { q: 'What does Junmai mean?', a: 'Pure rice: only rice, koji and water, with no added alcohol.' },
      { q: 'What is added to non-Junmai premium sake?', a: 'A little distilled alcohol (aruten), at most 10% of the rice weight.' },
      { q: 'Why add alcohol to sake?', a: 'It lifts the aroma and makes the sake lighter and drier.' },
      { q: 'Does Junmai have a minimum polishing ratio?', a: 'No. The label must still state the ratio.' },
      { q: 'Polishing ratio for Honjozo?', a: '70% or less of the grain remaining, with a little alcohol added.' },
      { q: 'Polishing ratio for Ginjo?', a: '60% or less.' },
      { q: 'Polishing ratio for Daiginjo?', a: '50% or less.' },
      { q: 'Ginjo vs Junmai Ginjo?', a: 'Same polishing. Junmai Ginjo has no added alcohol.' },
      { q: 'What is Tokutei meisho-shu?', a: 'Special designation sake: the eight premium grades, set by polishing and added alcohol.' },
      { q: 'What is Futsushu?', a: 'Ordinary table sake with no polishing or additive rules. Most sake sold.' },
      { q: 'What is ginjo-ka?', a: 'The fruity aroma (apple, melon, banana) of Ginjo sake, from slow, cold fermentation.' },
      { q: 'What does Tokubetsu mean?', a: '"Special": polished to 60% or less, or made with a special method stated on the label.' },
      { q: 'Is Daiginjo always better?', a: 'No. It is more refined and aromatic; less polished sake is often richer and better with food or warm.' },
      { q: 'Which grade is lighter and dry, good warm, with a little added alcohol?', a: 'Honjozo.' }
    ]
  },
  {
    id: 'styles',
    label: '🍶 Styles',
    guide: [
      {
        heading: 'Styles',
        points: [
          'Nigori: coarsely filtered, so cloudy with rice solids. Often sweet and creamy.',
          'Namazake: unpasteurized. Fresh and lively; keep it in the fridge.',
          'Genshu: undiluted, about 18–20% ABV.',
          'Koshu: aged sake. Amber, with nutty, caramel and soy notes.',
          'Sparkling: bubbles from a second fermentation in the bottle or added CO₂. Light and often sweet.',
          'Taruzake: aged briefly in cedar barrels. Woody and spicy.'
        ]
      },
      {
        heading: 'Yeast starters',
        points: [
          'Kimoto: the traditional starter. Workers pole the mash by hand so natural lactic acid builds up.',
          'Yamahai: like kimoto but skips the poling.',
          'Both are richer, earthier and higher in acid than modern sokujo sake, which adds lactic acid directly.'
        ]
      },
      {
        heading: 'Scales on the label',
        points: [
          'Nihonshu-do (SMV, sake meter value): plus is drier, minus is sweeter. Most sake falls between −3 and +10.',
          'San-do (acidity): about 1.0–2.0. Higher acid tastes drier and fuller; lower acid tastes softer and sweeter.',
          'Read both together: a sake with high acidity can taste dry even at a low SMV.'
        ]
      }
    ],
    cards: [
      { q: 'What is Nigori?', a: 'Cloudy sake, coarsely filtered so rice solids stay in. Often sweet and creamy.' },
      { q: 'How do you serve Nigori?', a: 'Chilled, gently turned to mix in the sediment.' },
      { q: 'What is Namazake?', a: 'Unpasteurized sake. Fresh, lively and bright.' },
      { q: 'How should Namazake be stored?', a: 'Always in the fridge, and drunk fresh.' },
      { q: 'What is Genshu?', a: 'Undiluted sake, about 18–20% ABV.' },
      { q: 'What is Koshu?', a: 'Aged sake. Amber in color, with nutty, caramel and soy notes.' },
      { q: 'What is Taruzake?', a: 'Sake aged briefly in cedar barrels, giving woody, spicy notes.' },
      { q: 'How is sparkling sake made?', a: 'With a second fermentation in the bottle or with added CO₂.' },
      { q: 'Kimoto vs Yamahai?', a: 'Both build natural lactic acid in the starter; kimoto poles the mash by hand, Yamahai skips it.' },
      { q: 'What do Kimoto and Yamahai taste like?', a: 'Richer, earthier and higher in acid than modern sake. Great warm.' },
      { q: 'What is sokujo?', a: 'The modern yeast starter that adds lactic acid directly. Most sake uses it.' },
      { q: 'What does Nihonshu-do (SMV) show?', a: 'Dryness: plus numbers are drier, minus numbers are sweeter.' },
      { q: 'Is a sake with SMV +10 dry or sweet?', a: 'Dry.' },
      { q: 'How does acidity (san-do) change the taste?', a: 'Higher acid tastes drier and fuller; lower acid tastes softer and sweeter.' }
    ]
  },
  {
    id: 'serving',
    label: '🌡️ Serving',
    guide: [
      {
        heading: 'Temperature',
        points: [
          'Reishu: chilled sake. Yukibie about 5°C, hanabie about 10°C, suzubie about 15°C.',
          'Hiya: traditionally room temperature (about 20°C), though many bars use it for chilled.',
          'Kanzake (okan): warmed sake. Hitohadakan about 35°C, nurukan about 40°C, jokan about 45°C, atsukan about 50°C, tobikirikan 55°C and up.',
          'Chilled: Ginjo, Daiginjo, Namazake, sparkling and Nigori. Heat dulls delicate aromas.',
          'Warm: Junmai, Honjozo, Kimoto, Yamahai and Futsushu. Warming brings out rice and umami.'
        ]
      },
      {
        heading: 'Vessels',
        points: [
          'Tokkuri: a small flask for pouring, also used to warm sake in hot water.',
          'Ochoko: a small cup. Guinomi: a larger cup.',
          'Masu: a square wooden box, once a rice measure; the cedar or cypress adds a woody aroma.',
          'A wine glass shows off the aroma of Ginjo and Daiginjo.',
          'Pour for others, not yourself.'
        ]
      },
      {
        heading: 'Food and storage',
        points: [
          'Sake is low in acid and rich in umami, so it suits seafood, dashi, soy and miso.',
          'Light chilled Ginjo with sashimi; rich warm Junmai or Yamahai with grilled and fried food.',
          'Store unopened sake cool, dark and upright; Namazake in the fridge.',
          'After opening: recap, refrigerate, and drink within about one to two weeks.'
        ]
      }
    ],
    cards: [
      { q: 'What does hiya mean?', a: 'Traditionally room temperature, about 20°C, though many bars now use it for chilled sake.' },
      { q: 'What is reishu?', a: 'Chilled sake.' },
      { q: 'What is kanzake (okan)?', a: 'Warmed sake.' },
      { q: 'What is yukibie?', a: '"Snow cold": sake chilled to about 5°C.' },
      { q: 'What temperature is nurukan?', a: 'About 40°C, lukewarm.' },
      { q: 'What temperature is atsukan?', a: 'About 50°C, hot.' },
      { q: 'Which sake styles are best chilled?', a: 'Ginjo, Daiginjo, Namazake, sparkling and Nigori.' },
      { q: 'Which sake styles suit warming?', a: 'Junmai, Honjozo, Kimoto, Yamahai and Futsushu.' },
      { q: 'Why not heat a Daiginjo?', a: 'Heat dulls its delicate fruity aroma.' },
      { q: 'What is a tokkuri?', a: 'A small flask for pouring sake, also used to warm it.' },
      { q: 'What is an ochoko?', a: 'A small sake cup.' },
      { q: 'What is a masu?', a: 'A square wooden box, once a rice measure, used as a cup. The wood adds aroma.' },
      { q: 'Why does sake pair well with Japanese food?', a: 'It is low in acid and rich in umami, so it matches dashi, soy and seafood.' },
      { q: 'Sake for sashimi?', a: 'A light, chilled Ginjo or Junmai Ginjo.' },
      { q: 'How long does opened sake keep?', a: 'About one to two weeks, recapped in the fridge.' }
    ]
  }
];
