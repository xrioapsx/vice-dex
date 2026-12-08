// Pin types on the Map page, grouped for the quick filters. Ids match tracker.gg's categories
// (collectible cards are split by set as "card:<set>"); see scripts/build-map-data.mjs.
export interface PinType { id: string; label: string; icon: string }
export interface PinGroup { id: string; label: string; icon: string; color: string; types: PinType[] }

const t = (id: string, label: string, icon: string): PinType => ({ id, label, icon });
const card = (set: string, label = set) => t(`card:${set.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`, label, '🃏');

export const PIN_GROUPS: PinGroup[] = [
  {
    id: 'collectibles', label: 'Collectibles', icon: '💎', color: '#ffd23d',
    types: [t('luxury-watch', 'Luxury watches', '⌚'), t('meteorite', 'Meteorites', '☄️'), t('magazine', 'Magazines', '📰'), t('book-swap', 'Book swaps', '📚'), t('playlist', 'Unique playlists', '🎵'), t('weapon-pickup', 'Unique weapons', '🔫')],
  },
  {
    id: 'places', label: 'Places (WAiNK)', icon: '📸', color: '#ff3d9a',
    types: [t('landmark', 'Landmarks', '🏛️'), t('curiosity', 'Curiosities', '❓'), t('sculpture', 'Sculptures', '🗿'), t('mural', '1010 murals', '🎨')],
  },
  {
    id: 'cards', label: 'Cards', icon: '🃏', color: '#c084fc',
    types: [
      card('Los Santos Corkers'), card('Vice City Flamingos'), card('Liberty City Swingers'), card('Vice City Narcos'), card('Los Santos Panic'),
      card('Liberty City Penetrators'), card('Vice City Manatees'), card('Los Santos Pounders'), card('Liberty City Wrath'), card('Vice City Club de Fútbol'),
      card('Backyard Wrestling'), card("America's Next Top Hooker"), card('Jack of Hearts Dancers'), card('Delights Dancers'), card('NINE1NINE Dancers'),
      card("Right Wing: America's Hero", "Right Wing: America's Hero"), card('ED Comics Universe'), card('The Legends of Ratface'),
    ],
  },
  {
    id: 'robberies', label: 'Robberies', icon: '💰', color: '#a3e635',
    types: [t('bank', 'Banks', '🏦'), t('big-bank', 'Big banks', '🏛️'), t('payday-loans', 'Payday loans', '💵'), t('jewelry', 'Jewelry', '💍'), t('high-end-jewelry', 'High-end jewelry', '💎'), t('pawn-shop', 'Pawn shops', '🏷️'), t('atm-towable', 'Towable ATMs', '🏧'), t('store', 'Convenience stores', '🏪'), t('fast-food', 'Fast food', '🍔'), t('liquor-store', 'Liquor stores', '🍾'), t('contact', 'Contacts', '📞'), t('safe', 'Safes', '🔐')],
  },
  {
    id: 'racing', label: 'Racing & stunts', icon: '🏁', color: '#3de3ff',
    types: [t('track-race', 'Track races', '🏎️'), t('time-trial', 'Racing challenges', '⏱️'), t('mud-race', 'Mud club races', '🛻'), t('animal-crackers', 'Animal Crackers', '🐊'), t('hit-n-run', "Hit 'n' Run VC", '💥'), t('drone-race', 'Drone races', '🛸'), t('stunt-jump', 'Stunt jumps', '🏍️'), t('base-jump', 'Base jumps', '🪂'), t('knife-flight', 'Knife flights', '✈️'), t('under-the-bridge', 'Under the bridges', '🌉')],
  },
  {
    id: 'activities', label: 'Activities', icon: '🎯', color: '#4ade80',
    types: [t('golf', 'Golf', '⛳'), t('mini-golf', 'Mini-golf', '🏌️'), t('basketball', 'Basketball hoops', '🏀'), t('pool', 'Pool tables', '🎱'), t('arcade', 'Arcade machines', '🕹️'), t('gym', 'Gyms', '🏋️'), t('fishing', 'Fishing', '🎣'), t('shooting-range', 'Shooting ranges', '🎯')],
  },
  {
    id: 'travel', label: 'Vehicles & travel', icon: '🚗', color: '#60a5fa',
    types: [t('spawn', 'Cars', '🚗'), t('standout-vehicle', 'Standout vehicles', '⭐'), t('randy-vehicle', "Randy's cars", '🔑'), t('moses-vehicle', "Moses's cars", '🚙'), t('vehicle-rental', 'Vehicle rentals', '🧾'), t('boat-spawn', 'Boats', '🚤'), t('aircraft-spawn', 'Aircraft', '🛩️'), t('ferry', 'Ferry terminals', '⛴️'), t('train', 'Train stations', '🚆'), t('bus', 'Bus stops', '🚌')],
  },
  {
    id: 'gangs', label: 'Gangs & crime', icon: '🦹', color: '#f87171',
    types: [t('gang-kingfishers', 'Kingfishers', '🐦'), t('gang-kolt', 'Kolt & Associates', '💼'), t('gang-m7', 'M7', '7️⃣'), t('gang-polilla-negra', 'La Polilla Negra', '🦋'), t('gang-final-chapter', 'Final Chapter', '📕'), t('gang-san4san', 'San4San', '🎤'), t('gang-ptt-youngins', 'PTT Youngin$', '💸'), t('gang-guardia-brothers', 'The Guardia Brothers', '🛡️'), t('gang-criminals', 'Criminals', '🦹')],
  },
  {
    id: 'services', label: 'Services', icon: '🔧', color: '#fb923c',
    types: [t('safehouse', 'Safehouses', '🏠'), t('garage', 'Garages', '🅿️'), t('purchasable-garage', 'Garages to buy', '🏗️'), t('gun-store', 'Gun stores', '🔫'), t('vehicle-dealer', 'Vehicle dealers', '🚘'), t('mod-shop', 'Mod shops', '🔧'), t('respray', 'Resprays', '🎨'), t('car-wash', 'Car washes', '🧽'), t('gas-station', 'Gas stations', '⛽'), t('ev-charger', 'EV chargers', '🔌'), t('electronics', 'Electronics', '📱'), t('atm', 'ATMs', '🏧')],
  },
  {
    id: 'style', label: 'Style', icon: '👕', color: '#f0abfc',
    types: [t('clothing', 'Casual & streetwear', '👕'), t('sportswear', 'Sportswear', '🎽'), t('formalwear', 'Formalwear', '👔'), t('souvenirs', 'Souvenirs & swimwear', '🩱'), t('thrift-store', 'Thrift stores', '🧥'), t('footwear', 'Footwear', '👟'), t('barber', 'Hair & beauty', '💈'), t('tattoo-shop', 'Tattoo shops', '🖋️')],
  },
  {
    id: 'food', label: 'Food & drink', icon: '🍹', color: '#fde68a',
    types: [t('bar', 'Bars', '🍺'), t('street-food', 'Street food', '🌮'), t('cafe', 'Cafes & takeout', '☕'), t('nightlife', 'Clubs', '🪩')],
  },
];

export const PIN_TYPE: Record<string, PinType & { group: PinGroup }> = Object.fromEntries(
  PIN_GROUPS.flatMap((g) => g.types.map((ty) => [ty.id, { ...ty, group: g }])),
);

/**
 * Pin types that count on the Checklist (things you collect or complete). Shops, ATMs, bus stops and
 * other plain places stay map-only. Left out to avoid double counting: unique weapons (they may be the
 * same guns as the legendary weapons list under other names) and standout vehicles (the Checklist
 * already has the 25 vehicle sets).
 */
export const CHECKLIST_GROUPS = ['collectibles', 'places', 'cards', 'racing'];
export const CHECKLIST_EXTRA = ['safe'];
export const NOT_ON_CHECKLIST = ['weapon-pickup'];
export const countsOnChecklist = (type: string) => {
  const g = PIN_TYPE[type]?.group.id;
  return !NOT_ON_CHECKLIST.includes(type) && (CHECKLIST_EXTRA.includes(type) || (!!g && CHECKLIST_GROUPS.includes(g)));
};

/** Checklist guide each linked pin type opens */
export const PIN_TIP: Record<string, string> = {
  'randy-vehicle': 'mission-randys-wish-list-car-locations',
  'luxury-watch': 'luxury-watches-34',
  sculpture: 'waink-sculptures-23',
  'card:liberty-city-wrath': 'liberty-city-wrath-cards-24',
  'card:jack-of-hearts-dancers': 'jack-of-hearts-dancers-cards-36',
};

/** Plain facts shown on a pin's card */
export const FACT_LABEL: Record<string, string> = {
  code: 'Safe code', codes: 'Safe codes', noCode: 'Code', takeValue: 'Take', potentialTake: 'Possible total', security: 'Security',
  buyIn: 'Buy-in', laps: 'Laps', maxPayout: 'Top payout', raceNumber: 'Race no.', racers: 'Racers', raceType: 'Route',
  rental: 'Rental', parTime: 'Par time', timeToBeat: 'Time to beat', medalBronze: '🥉 Bronze', medalSilver: '🥈 Silver', medalGold: '🥇 Gold',
  reward: 'Reward', availability: 'When',
};
const MONEY = new Set(['takeValue', 'potentialTake', 'buyIn', 'maxPayout', 'reward', 'medalBronze', 'medalSilver', 'medalGold']);
export const factText = (k: string, v: unknown) =>
  MONEY.has(k) && /^\d+$/.test(String(v)) ? `$${Number(v).toLocaleString('en-US')}` :
  k === 'noCode' ? 'None needed' : k === 'availability' ? ({ 'free-roam': 'Free roam', story: 'During the story', both: 'Story or free roam' } as Record<string, string>)[String(v)] ?? String(v) : String(v);
