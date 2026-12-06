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
      }
    ],
    cards: [
      { q: 'Arabica vs Robusta?', a: 'Arabica: sweeter, more acidic, aromatic. Robusta: more bitter, about twice the caffeine, hardier.' },
      { q: 'Where did coffee originate?', a: 'Ethiopia.' },
      { q: 'World’s largest coffee producer?', a: 'Brazil.' },
      { q: 'Washed vs natural process?', a: 'Washed removes the fruit before drying (clean, bright); natural dries in the cherry (fruity, heavy).' },
      { q: 'Does dark roast have more caffeine?', a: 'No. Caffeine is about the same per bean; light roast is slightly denser.' },
      { q: 'Typical Kenyan coffee flavor?', a: 'Bright and juicy, with blackcurrant and berry notes.' },
      { q: 'Which roast best shows origin flavor?', a: 'Light roast.' }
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
      }
    ],
    cards: [
      { q: 'Standard filter coffee ratio?', a: 'About 1:16 coffee to water by weight.' },
      { q: 'Ideal brewing water temperature?', a: '90–96°C.' },
      { q: 'Coffee tastes sour. What to change?', a: 'It is under-extracted: grind finer or brew longer.' },
      { q: 'Coffee tastes bitter. What to change?', a: 'It is over-extracted: grind coarser or brew shorter.' },
      { q: 'Grind size for French press?', a: 'Coarse.' },
      { q: 'How is cold brew made?', a: 'Coarse grounds steeped in cold water for 12–24 hours.' }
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
          'Fast shot is sour: grind finer. Slow shot is bitter: grind coarser.'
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
      { q: 'What is a cortado?', a: 'Espresso cut with an equal amount of warm milk.' }
    ]
  }
];
