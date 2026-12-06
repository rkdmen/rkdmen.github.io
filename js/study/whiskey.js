export const TOPICS = [
  {
    id: 'basics',
    label: '🌾 Basics',
    guide: [
      {
        heading: 'How whiskey is made',
        points: [
          'Mash: grain (barley, corn, rye, wheat) is milled and cooked so its starch turns to sugar.',
          'Ferment: yeast turns the sugar into a beer-like "wash" of about 8% alcohol.',
          'Distill: pot stills (batch, heavier spirit) or column stills (continuous, lighter spirit).',
          'Age: in oak barrels. Most color and much of the flavor come from the wood.',
          'Bottle: usually cut with water to 40–46%. Cask strength skips that step.'
        ]
      },
      {
        heading: 'Label words',
        points: [
          'Single malt: 100% malted barley, from one distillery.',
          'Blended: malt whiskies mixed with lighter grain whisky. Most Scotch sold is blended.',
          'Age statement: the youngest whiskey in the bottle, not the average.',
          'Single cask / single barrel: bottled from one barrel, so every batch differs.',
          'Non-chill filtered: keeps oils that add texture; can turn cloudy with ice.',
          'Spelling: "whisky" for Scotland, Canada, Japan; "whiskey" for Ireland and most of the USA.'
        ]
      },
      {
        heading: 'Tasting',
        points: [
          'Use a tulip glass (Glencairn) to focus the aroma.',
          'Nose gently with the mouth slightly open; high alcohol burns the nose.',
          'A few drops of water open up aroma and soften the burn, especially at cask strength.',
          'Common notes: vanilla and caramel (new oak), dried fruit (sherry casks), smoke (peat), spice (rye).'
        ]
      }
    ],
    cards: [
      { q: 'Where does most of a whiskey’s color come from?', a: 'The oak barrel it ages in.' },
      { q: 'What does an age statement mean?', a: 'The age of the youngest whiskey in the bottle.' },
      { q: 'Single malt: single what?', a: 'One distillery. It must be 100% malted barley.' },
      { q: 'Pot still vs column still?', a: 'Pot still: batch, heavier, more flavorful spirit. Column still: continuous, lighter, more efficient.' },
      { q: 'Why add a few drops of water?', a: 'It lowers the burn and releases more aroma.' },
      { q: 'Whisky vs whiskey?', a: 'Same drink. "Whisky" in Scotland, Canada and Japan; "whiskey" in Ireland and most of the USA.' },
      { q: 'What is cask strength?', a: 'Bottled straight from the barrel without diluting, often 50–65% ABV.' }
    ]
  },
  {
    id: 'scotch',
    label: '🏴 Scotch',
    guide: [
      {
        heading: 'Rules',
        points: [
          'Made and aged in Scotland for at least 3 years in oak.',
          'Most is aged in used casks: ex-bourbon barrels (vanilla) or ex-sherry casks (dried fruit, spice).'
        ]
      },
      {
        heading: 'Regions',
        points: [
          'Speyside: fruity, honeyed, often sherried. Glenfiddich, The Macallan, Glenlivet.',
          'Highlands: wide range, from light to rich. Glenmorangie, Dalmore.',
          'Islay: heavily peated, smoky and medicinal. Laphroaig, Lagavulin, Ardbeg.',
          'Lowlands: light, grassy, floral. Auchentoshan.',
          'Campbeltown: briny, a touch of smoke. Springbank.',
          'Islands (part of Highlands): salty, some smoke. Talisker, Highland Park.'
        ]
      },
      {
        heading: 'Peat',
        points: [
          'Peat is decayed plant matter burned to dry malted barley; its smoke flavors the grain.',
          'Smokiness is measured in phenol ppm: about 40–55 for Laphroaig or Ardbeg, near 0 for most Speyside.'
        ]
      }
    ],
    cards: [
      { q: 'Minimum age for Scotch?', a: '3 years in oak, in Scotland.' },
      { q: 'Which region is known for smoky, peated Scotch?', a: 'Islay.' },
      { q: 'Name three Islay distilleries.', a: 'Laphroaig, Lagavulin, Ardbeg (also Bowmore, Bruichladdich, Caol Ila).' },
      { q: 'What does a sherry cask add?', a: 'Dried fruit, raisin, nuts and spice, and a darker color.' },
      { q: 'Where do smoky flavors come from?', a: 'Burning peat to dry the malted barley.' },
      { q: 'Typical Speyside style?', a: 'Fruity, honeyed and often sherried, little or no smoke.' }
    ]
  },
  {
    id: 'american',
    label: '🇺🇸 American',
    guide: [
      {
        heading: 'Bourbon',
        points: [
          'At least 51% corn, made in the USA (not only Kentucky).',
          'Aged in new, charred oak barrels: lots of vanilla and caramel.',
          'Straight bourbon: at least 2 years old, nothing added but water.',
          'Bottled-in-Bond: one distillery, one season, at least 4 years, bottled at 100 proof (50%).',
          'Wheated bourbon swaps rye for wheat: softer and sweeter (Maker’s Mark, Weller).'
        ]
      },
      {
        heading: 'Rye and Tennessee',
        points: [
          'Rye whiskey: at least 51% rye, also in new charred oak. Spicier and drier than bourbon.',
          'Tennessee whiskey: like bourbon, but filtered through maple charcoal before aging (Lincoln County Process). Jack Daniel’s.'
        ]
      }
    ],
    cards: [
      { q: 'Minimum corn in bourbon?', a: '51%.' },
      { q: 'Must bourbon come from Kentucky?', a: 'No. Any US state, though about 95% is made in Kentucky.' },
      { q: 'What barrels must bourbon use?', a: 'New, charred oak containers.' },
      { q: 'What makes Tennessee whiskey different?', a: 'It is filtered through maple charcoal before aging (Lincoln County Process).' },
      { q: 'What is a wheated bourbon?', a: 'Bourbon using wheat instead of rye as the second grain: softer and sweeter.' },
      { q: 'Bottled-in-Bond means?', a: 'One distillery, one season, at least 4 years old, bottled at 100 proof.' },
      { q: 'Rye vs bourbon taste?', a: 'Rye is spicier and drier; bourbon is sweeter with more vanilla and caramel.' }
    ]
  },
  {
    id: 'world',
    label: '🌏 World',
    guide: [
      {
        heading: 'Irish',
        points: [
          'Usually triple distilled: smooth and light.',
          'Single pot still: malted and unmalted barley in a pot still, a uniquely Irish style. Redbreast.',
          'Jameson is a blend of pot still and grain whiskey.'
        ]
      },
      {
        heading: 'Japanese',
        points: [
          'Modeled on Scotch; known for balance and precision.',
          'Some use Mizunara (Japanese oak): sandalwood and incense notes.',
          'Big names: Suntory (Yamazaki, Hakushu, Hibiki), Nikka (Yoichi, Miyagikyo).'
        ]
      },
      {
        heading: 'Canadian',
        points: [
          'Often called "rye" but usually mostly corn; grains are distilled and aged separately, then blended.',
          'Light and smooth. Crown Royal, Canadian Club.'
        ]
      }
    ],
    cards: [
      { q: 'Why is Irish whiskey often smooth?', a: 'It is usually triple distilled.' },
      { q: 'What is single pot still whiskey?', a: 'Irish whiskey from malted and unmalted barley in a pot still.' },
      { q: 'What is Mizunara?', a: 'Japanese oak that adds sandalwood and incense notes.' },
      { q: 'Name two Japanese whisky producers.', a: 'Suntory and Nikka.' },
      { q: 'Is Canadian "rye" always made from rye?', a: 'No. It is often mostly corn; "rye" is a traditional name.' }
    ]
  }
];
