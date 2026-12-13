export type GamePlatform = 'PlayStation' | 'PC'

export interface FeaturedGame {
  id: string
  title: string
  platform: GamePlatform
  genre: string
  description: string
  screenshotAlt: string
  source: string
  coverPosition?: string
}

export const featuredGames: FeaturedGame[] = [
  {
    id: 'astro-bot',
    title: 'Astro Bot',
    platform: 'PlayStation',
    genre: 'Platformer',
    description: 'Explore colorful planets, rescue Astro’s crew and experiment with powers that change how you move through each world.',
    screenshotAlt: 'Astro runs through a colorful valley with bright pink trees.',
    source: 'https://www.playstation.com/en-us/games/astro-bot/',
    coverPosition: '50% 42%',
  },
  {
    id: 'counter-strike-2',
    title: 'Counter-Strike 2',
    platform: 'PC',
    genre: 'Tactical shooter',
    description: 'Coordinate with your team in round-based matches where aim, information and timing matter.',
    screenshotAlt: 'Players cross a sunlit courtyard on the Inferno map in Counter-Strike 2.',
    source: 'https://store.steampowered.com/app/730/CounterStrike_2/',
    coverPosition: '50% 51%',
  },
  {
    id: 'gran-turismo-7',
    title: 'Gran Turismo 7',
    platform: 'PlayStation',
    genre: 'Sim racing',
    description: 'Find your line on the circuit, tune your car and race across a wide range of tracks.',
    screenshotAlt: 'A pack of race cars heads into a turn at Watkins Glen International.',
    source: 'https://www.playstation.com/en-us/games/gran-turismo-7/',
    coverPosition: '50% 55%',
  },
  {
    id: 'forza-horizon-5',
    title: 'Forza Horizon 5',
    platform: 'PC',
    genre: 'Open-world racing',
    description: 'Race across an open-world Mexico, from city streets to desert roads and jungle trails.',
    screenshotAlt: 'A silver sports car leads other drivers across a rain-soaked road.',
    source: 'https://store.steampowered.com/app/1551360/Forza_Horizon_5/',
    coverPosition: '50% 84%',
  },
  {
    id: 'marvels-spider-man-2',
    title: 'Marvel’s Spider-Man 2',
    platform: 'PlayStation',
    genre: 'Action adventure',
    description: 'Swing and glide through Marvel’s New York as Peter Parker and Miles Morales.',
    screenshotAlt: 'Miles Morales glides above Manhattan using his web wings.',
    source: 'https://www.playstation.com/en-us/games/marvels-spider-man-2/',
    coverPosition: '50% 48%',
  },
  {
    id: 'apex-legends',
    title: 'Apex Legends',
    platform: 'PC',
    genre: 'Battle royale',
    description: 'Choose a Legend, combine abilities with your squad and fight to be the last team standing.',
    screenshotAlt: 'A team fights on a futuristic battleground filled with blue energy.',
    source: 'https://store.steampowered.com/app/1172470/Apex_Legends/',
    coverPosition: '50% 48%',
  },
  {
    id: 'god-of-war-ragnarok',
    title: 'God of War Ragnarök',
    platform: 'PlayStation',
    genre: 'Action adventure',
    description: 'Journey through the Norse realms with Kratos and Atreus as Ragnarök approaches.',
    screenshotAlt: 'Kratos holds up his shield in a close-range fight.',
    source: 'https://www.playstation.com/en-us/games/god-of-war-ragnarok/',
    coverPosition: '50% 46%',
  },
  {
    id: 'elden-ring',
    title: 'Elden Ring',
    platform: 'PC',
    genre: 'Action RPG',
    description: 'Explore the Lands Between, build your Tarnished and take on the bosses you discover along the way.',
    screenshotAlt: 'A rider leaps through the air over a rocky valley in the Lands Between.',
    source: 'https://store.steampowered.com/app/1245620/ELDEN_RING/',
    coverPosition: '50% 59%',
  },
]
