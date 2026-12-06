export const TOPICS = [
  {
    id: 'beans',
    label: '🫘 Beans',
    guide: [
      {
        heading: 'Species',
        points: [
          'Arabica: about 60–70% of coffee. Sweeter, more acidic and aromatic; grows at altitude.',
          'Robusta: hardier, more bitter, about twice the caffeine. Used in instant coffee and some espresso blends.'
        ]
      },
      {
        heading: 'Origins',
        points: [
          'Ethiopia: birthplace of coffee. Floral, berry, tea-like.',
          'Kenya: bright, blackcurrant, juicy acidity.',
          'Colombia: balanced, caramel, red fruit.',
          'Brazil: largest producer. Nutty, chocolate, low acidity.',
          'Guatemala and Costa Rica: chocolate, citrus, clean.',
          'Indonesia (Sumatra): earthy, heavy body, low acidity.'
        ]
      },
      {
        heading: 'Processing',
        points: [
          'Washed: fruit removed before drying. Clean and bright.',
          'Natural: dried inside the whole cherry. Fruity, heavy, sometimes winey.',
          'Honey: some fruit left on while drying. Sweet, in between.'
        ]
      },
      {
        heading: 'Roast',
        points: [
          'Light: keeps origin flavor and acidity. Best for pour-over.',
          'Medium: balanced sweetness and body.',
          'Dark: roasty, bitter, low acidity; origin flavor fades.',
          'Darker roast does not mean more caffeine; per bean it is about the same.',
          'Beans taste best about 1–4 weeks after roasting.'
        ]
      },
      {
        heading: 'Buying and storing',
        points: [
          'Single origin: one country, region or farm, with a distinct flavor. Blend: several origins for balance and consistency, common for espresso.',
          'Store whole beans airtight, cool and dark. Not in the fridge: it adds moisture and odors.',
          'Ground coffee goes stale within hours; grind just before brewing.',
          'Decaf: caffeine is removed from green beans with water (Swiss Water), solvents or CO₂. About 97% or more is removed, not all.'
        ]
      }
    ],
    cards: [
      { q: 'Arabica vs Robusta?', a: 'Arabica: sweeter, more acidic, aromatic. Robusta: more bitter, about twice the caffeine, hardier.' },
      { q: 'Where did coffee originate?', a: 'Ethiopia.' },
      { q: 'World’s largest coffee producer?', a: 'Brazil.' },
      { q: 'Washed vs natural process?', a: 'Washed removes the fruit before drying (clean, bright); natural dries in the cherry (fruity, heavy).' },
      { q: 'Does dark roast have more caffeine?', a: 'No. Caffeine is about the same per bean; light roast is slightly denser.' },
      { q: 'Typical Kenyan coffee flavor?', a: 'Bright and juicy, with blackcurrant and berry notes.' },
      { q: 'Which roast best shows origin flavor?', a: 'Light roast.' },
      { q: 'What is the honey process?', a: 'Some fruit is left on the bean while it dries, giving a sweet cup between washed and natural.' },
      { q: 'Single origin vs blend?', a: 'Single origin comes from one place and shows its distinct flavor; a blend mixes origins for balance.' },
      { q: 'Why are many espresso coffees blends?', a: 'Blending gives a balanced taste that stays consistent all year.' },
      { q: 'Best way to store coffee beans?', a: 'Whole, in an airtight container, somewhere cool and dark.' },
      { q: 'Should you keep coffee in the fridge?', a: 'No. It picks up moisture and odors.' },
      { q: 'How fast does ground coffee go stale?', a: 'Within hours, as its aromas escape. Grind just before brewing.' },
      { q: 'How is decaf made?', a: 'Caffeine is removed from green beans with water, solvents or CO₂, before roasting.' },
      { q: 'Is decaf caffeine-free?', a: 'No. About 97% or more is removed, so a small amount remains.' }
    ]
  },
  {
    id: 'brewing',
    label: '⚗️ Brewing',
    guide: [
      {
        heading: 'The basics',
        points: [
          'Ratio: about 1:15–1:17 coffee to water for filter (e.g. 20 g to 320 g).',
          'Water: 90–96°C, just off the boil.',
          'Grind right before brewing. Finer grind brews faster and stronger.',
          'Sour, thin coffee is under-extracted: grind finer or brew longer.',
          'Bitter, harsh coffee is over-extracted: grind coarser or brew shorter.'
        ]
      },
      {
        heading: 'Methods',
        points: [
          'Pour-over (V60, Chemex): medium-fine, 3–4 min. Clean and bright.',
          'French press: coarse, 4 min steep. Full body, some sediment.',
          'AeroPress: fine to medium, 1–2 min, pressure. Versatile, easy to clean.',
          'Moka pot: fine, stovetop steam pressure. Strong, espresso-like.',
          'Cold brew: coarse, 12–24 h in cold water. Smooth, low acidity.'
        ]
      },
      {
        heading: 'Grind and extraction',
        points: [
          'Bloom: wet the grounds with about twice their weight in water and wait 30–45 s so CO₂ escapes before the main pour.',
          'Burr grinders crush beans to an even size; blade grinders chop unevenly, so some grounds over-extract and some under-extract.',
          'TDS (total dissolved solids): how strong the cup is, about 1.15–1.35% for filter.',
          'Extraction yield: the share of the coffee’s weight dissolved into the cup. About 18–22% tastes best.',
          'Change the ratio to fix strength; change the grind to fix extraction.'
        ]
      }
    ],
    cards: [
      { q: 'Standard filter coffee ratio?', a: 'About 1:16 coffee to water by weight.' },
      { q: 'Ideal brewing water temperature?', a: '90–96°C.' },
      { q: 'Coffee tastes sour. What to change?', a: 'It is under-extracted: grind finer or brew longer.' },
      { q: 'Coffee tastes bitter. What to change?', a: 'It is over-extracted: grind coarser or brew shorter.' },
      { q: 'Grind size for French press?', a: 'Coarse.' },
      { q: 'How is cold brew made?', a: 'Coarse grounds steeped in cold water for 12–24 hours.' },
      { q: 'Why does cold brew taste smoother?', a: 'Cold water extracts less acid and bitterness.' },
      { q: 'What is a moka pot?', a: 'A stovetop brewer that pushes water through fine coffee with steam pressure. Strong and espresso-like.' },
      { q: 'What is the bloom?', a: 'Wetting the grounds with a little water and waiting 30–45 seconds before the main pour.' },
      { q: 'Why bloom fresh coffee?', a: 'Fresh grounds release CO₂ that pushes water away; letting it escape gives an even extraction.' },
      { q: 'Burr vs blade grinder?', a: 'Burrs crush beans to an even size; blades chop unevenly, so the cup is both sour and bitter.' },
      { q: 'What does TDS measure?', a: 'Strength: how much coffee is dissolved in the cup, about 1.15–1.35% for filter.' },
      { q: 'What is extraction yield?', a: 'The share of the dry coffee’s weight that dissolved into the cup.' },
      { q: 'Ideal extraction yield?', a: 'About 18–22%.' },
      { q: 'Coffee is too strong but tastes balanced. Fix?', a: 'Use more water for the same coffee. The ratio sets strength; the grind sets extraction.' }
    ]
  },
  {
    id: 'espresso',
    label: '☕ Espresso',
    guide: [
      {
        heading: 'The shot',
        points: [
          'About 18 g coffee in, 36 g out (1:2), in 25–30 seconds at about 9 bar.',
          'Crema: the golden foam on top, from CO₂ and oils.',
          'Ristretto: shorter, about 1:1, sweeter. Lungo: longer, about 1:3, more bitter.',
          'Fast shot is sour: grind finer. Slow shot is bitter: grind coarser.',
          'Doppio: a double shot, the standard in most cafés.'
        ]
      },
      {
        heading: 'Milk',
        points: [
          'Steam to about 55–65°C; hotter scalds the milk and loses its sweetness.',
          'Microfoam: milk with tiny, silky bubbles that pours glossy, used for latte art.'
        ]
      },
      {
        heading: 'Drinks',
        points: [
          'Americano: espresso plus hot water.',
          'Macchiato: espresso with a dash of milk foam.',
          'Cortado: espresso with an equal amount of warm milk.',
          'Flat white: double shot with a thin layer of velvety microfoam, stronger than a latte.',
          'Cappuccino: about equal espresso, steamed milk and foam.',
          'Latte: espresso with lots of steamed milk and a little foam.',
          'Mocha: latte plus chocolate.'
        ]
      }
    ],
    cards: [
      { q: 'Standard espresso recipe?', a: 'About 18 g in, 36 g out, in 25–30 seconds.' },
      { q: 'What is crema?', a: 'The golden foam on an espresso, from CO₂ and coffee oils.' },
      { q: 'Ristretto vs lungo?', a: 'Ristretto uses less water (sweeter, stronger); lungo uses more (thinner, more bitter).' },
      { q: 'Espresso shot runs in 15 seconds. Fix?', a: 'Grind finer.' },
      { q: 'Cappuccino vs latte?', a: 'A cappuccino has more foam and less milk; a latte is milkier with a thin foam layer.' },
      { q: 'Flat white vs latte?', a: 'A flat white is smaller, with less milk and thin microfoam, so it tastes stronger.' },
      { q: 'What is a cortado?', a: 'Espresso cut with an equal amount of warm milk.' },
      { q: 'Espresso brewing pressure?', a: 'About 9 bar.' },
      { q: 'Espresso shot runs slow and tastes bitter. Fix?', a: 'Grind coarser.' },
      { q: 'What is a doppio?', a: 'A double shot of espresso.' },
      { q: 'What is an Americano?', a: 'Espresso topped up with hot water.' },
      { q: 'What is a macchiato?', a: 'Espresso with a dash of milk foam.' },
      { q: 'What is a mocha?', a: 'A latte with chocolate.' },
      { q: 'What is microfoam?', a: 'Steamed milk with tiny, silky bubbles that pours glossy, used for latte art.' },
      { q: 'Best temperature for steamed milk?', a: 'About 55–65°C. Hotter scalds it and loses sweetness.' }
    ]
  }
];
