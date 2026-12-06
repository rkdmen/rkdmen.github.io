export const TOPICS = [
  {
    id: 'basics',
    label: '🌾 Basics',
    guide: [
      {
        heading: 'How whiskey is made',
        points: [
          'Mash: grain (barley, corn, rye, wheat) is milled and cooked so its starch turns to sugar. The grain recipe is the mash bill.',
          'Ferment: yeast turns the sugar into a beer-like "wash" of about 8% alcohol.',
          'Distill: pot stills (batch, heavier spirit) or column stills (continuous, lighter spirit).',
          'Age: in oak barrels. Most color and much of the flavor come from the wood.',
          'Angel’s share: whiskey lost to evaporation, about 2% a year in Scotland and more in hot climates.',
          'Finish: some whiskey moves to a second cask (sherry, port, wine) for its last months.',
          'Bottle: usually cut with water to 40–46%. Cask strength skips that step.',
          'US proof is twice the ABV: 100 proof = 50%.'
        ]
      },
      {
        heading: 'Label words',
        points: [
          'Single malt: 100% malted barley, from one distillery.',
          'Blended: malt whiskies mixed with lighter grain whisky. Most Scotch sold is blended.',
          'Age statement: the youngest whiskey in the bottle, not the average.',
          'NAS (no age statement): no age on the label, so the bottle can hold young or mixed-age whiskey.',
          'Single cask / single barrel: bottled from one barrel, so every batch differs.',
          'Chill filtration: chilling and filtering out fatty compounds so whiskey stays clear when cold.',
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
      { q: 'What is cask strength?', a: 'Bottled straight from the barrel without diluting, often 50–65% ABV.' },
      { q: 'What is the angel’s share?', a: 'Whiskey lost to evaporation from the cask, about 2% a year in Scotland and more in hot climates.' },
      { q: 'What is a cask finish?', a: 'Moving whiskey to a second cask, such as sherry, port or wine, for its last months of aging.' },
      { q: 'What does NAS mean?', a: 'No age statement. The label gives no age, so the whiskey can be young or a mix of ages.' },
      { q: 'What is chill filtration?', a: 'Chilling whiskey and filtering out fatty compounds so it stays clear when cold.' },
      { q: 'Why can some whiskey turn cloudy with ice?', a: 'It is non-chill filtered, so oils that add texture cloud up when cold.' },
      { q: 'Proof vs ABV?', a: 'In the US, proof is twice the ABV: 100 proof is 50% alcohol.' },
      { q: 'What is a mash bill?', a: 'The grain recipe, such as 70% corn, 20% rye, 10% malted barley.' },
      { q: 'Why use a Glencairn glass?', a: 'Its tulip shape focuses the aroma toward the nose.' }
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
          'Most is aged in used casks: ex-bourbon barrels (vanilla) or ex-sherry casks (dried fruit, spice).',
          'Blended malt: single malts from several distilleries, no grain whisky. Blended Scotch adds grain whisky.'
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
      { q: 'Typical Speyside style?', a: 'Fruity, honeyed and often sherried, little or no smoke.' },
      { q: 'Name three Speyside distilleries.', a: 'Glenfiddich, The Macallan and Glenlivet.' },
      { q: 'What does an ex-bourbon cask add?', a: 'Vanilla, coconut and honey notes.' },
      { q: 'Typical Lowland style?', a: 'Light, grassy and floral. Auchentoshan is an example.' },
      { q: 'Which region is Springbank in?', a: 'Campbeltown.' },
      { q: 'Where is Talisker made?', a: 'The Isle of Skye, one of the Islands.' },
      { q: 'Which region is Glenmorangie in?', a: 'The Highlands.' },
      { q: 'How is peat smoke measured?', a: 'In phenol parts per million (ppm) of the malted barley.' },
      { q: 'What kind of Scotch sells the most?', a: 'Blended Scotch, a mix of malt and grain whisky.' },
      { q: 'Blended malt vs blended Scotch?', a: 'Blended malt mixes single malts only; blended Scotch also includes grain whisky.' }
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
          'Wheated bourbon swaps rye for wheat: softer and sweeter (Maker’s Mark, Weller).',
          'High-rye bourbon (roughly 20–35% rye): spicier. Four Roses, Bulleit.',
          'Low-rye bourbon (around 10% rye): sweeter and rounder. Buffalo Trace, Jim Beam.',
          'Bourbon has no minimum age, and nothing but water may be added.'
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
      { q: 'Rye vs bourbon taste?', a: 'Rye is spicier and drier; bourbon is sweeter with more vanilla and caramel.' },
      { q: 'High-rye vs low-rye bourbon?', a: 'High-rye (about 20–35% rye) is spicier; low-rye (about 10%) is sweeter and rounder.' },
      { q: 'Name a high-rye bourbon.', a: 'Four Roses or Bulleit.' },
      { q: 'Name a low-rye bourbon.', a: 'Buffalo Trace or Jim Beam.' },
      { q: 'Does bourbon have a minimum age?', a: 'No. Straight bourbon needs at least 2 years.' },
      { q: 'Can bourbon have added color or flavor?', a: 'No. Only water may be added, to lower the proof.' },
      { q: 'Name two wheated bourbons.', a: 'Maker’s Mark and Weller.' },
      { q: 'Minimum rye in rye whiskey?', a: '51%.' },
      { q: 'Name a Tennessee whiskey.', a: 'Jack Daniel’s (also George Dickel).' }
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
          'Aged at least 3 years in wood in Ireland.',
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
          'Aged at least 3 years in wood in Canada.',
          'Light and smooth. Crown Royal, Canadian Club.'
        ]
      },
      {
        heading: 'Hot climates',
        points: [
          'Taiwan (Kavalan) and India (Amrut, Paul John): heat speeds up aging and raises the angel’s share.'
        ]
      }
    ],
    cards: [
      { q: 'Why is Irish whiskey often smooth?', a: 'It is usually triple distilled.' },
      { q: 'What is single pot still whiskey?', a: 'Irish whiskey from malted and unmalted barley in a pot still.' },
      { q: 'What is Mizunara?', a: 'Japanese oak that adds sandalwood and incense notes.' },
      { q: 'Name two Japanese whisky producers.', a: 'Suntory and Nikka.' },
      { q: 'Is Canadian "rye" always made from rye?', a: 'No. It is often mostly corn; "rye" is a traditional name.' },
      { q: 'Minimum age for Irish whiskey?', a: '3 years in wood, in Ireland.' },
      { q: 'Name a single pot still whiskey.', a: 'Redbreast (also Green Spot).' },
      { q: 'What kind of whiskey is Jameson?', a: 'A blend of pot still and grain whiskey.' },
      { q: 'Who makes Yamazaki and Hibiki?', a: 'Suntory.' },
      { q: 'Who makes Yoichi?', a: 'Nikka.' },
      { q: 'What is Japanese whisky modeled on?', a: 'Scotch. It is known for balance and precision.' },
      { q: 'Minimum age for Canadian whisky?', a: '3 years in wood, in Canada.' },
      { q: 'Name two Canadian whiskies.', a: 'Crown Royal and Canadian Club.' },
      { q: 'Why does whiskey age fast in Taiwan or India?', a: 'Heat speeds up the reaction with the wood, but more is lost to evaporation.' },
      { q: 'Name a Taiwanese whisky.', a: 'Kavalan.' }
    ]
  }
];
