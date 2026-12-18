// Sunpetal Duel — card definitions, deck building and combo rules.
export const SUITS = {
  SUN:  { glyph: '●', color: '#e8890c', soft: '#fde9c8', label: 'SUN' },
  LEAF: { glyph: '▲', color: '#2e8b3a', soft: '#dcf2d8', label: 'LEAF' },
  WAVE: { glyph: '◆', color: '#1c6fc4', soft: '#d8ecfd', label: 'WAVE' },
  STAR: { glyph: '★', color: '#7b3fc4', soft: '#ecdefc', label: 'STAR' },
};
export const SUIT_ORDER = ['SUN', 'LEAF', 'WAVE', 'STAR'];
// The garden cycle: Sun scorches Leaf, Leaf drinks Wave, Wave drowns Star, Star outshines Sun.
export const BEATS = { SUN: 'LEAF', LEAF: 'WAVE', WAVE: 'STAR', STAR: 'SUN' };
export const NAMES = {
  SUN:  ['Ember Seed', 'Dawn Herald', 'Gilded Bee', 'Solar Fence', 'Amber Lion', 'Noon Banner', 'Sunpetal Crown'],
  LEAF: ['Moss Button', 'Fern Scout', 'Thorn Sister', 'Ivy Archer', 'Old Gardener', 'Briar Knight', 'World-Tree Sapling'],
  WAVE: ['Dew Drop', 'Pond Ripple', 'Rain Sparrow', 'Canal Singer', 'Tide Lantern', 'River Serpent', 'Moonlit Flood'],
  STAR: ['Dust Mote', 'Firefly', 'Comet Kitten', 'Night Moth', 'Violet Oracle', 'Meteor Duchess', 'First Star'],
};
export const ABILITIES = {
  PIERCE: { icon: '➤', text: 'Pierces shields' },
  SHIELD: { icon: '⛨', text: 'Blocks 3 damage' },
  DRAW:   { icon: '✦', text: 'Draw a card' },
  MEND:   { icon: '✿', text: 'Restore 2 life' },
};
const ABILITY_CYCLE = ['DRAW', 'SHIELD', 'PIERCE', 'MEND'];
export function costOf(value) { return value <= 3 ? 1 : value <= 5 ? 2 : 3; }
export function makeCard(suit, value) {
  const si = SUIT_ORDER.indexOf(suit);
  return {
    id: suit + '-' + value, suit, value, cost: costOf(value),
    name: NAMES[suit][value - 1],
    ability: ABILITY_CYCLE[(value + si) % 4],
  };
}
export function buildDeck(rng) {
  const deck = [];
  for (const suit of SUIT_ORDER) for (let v = 1; v <= 7; v++) deck.push(makeCard(suit, v));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
// Combo bonuses for a set of played cards. Returns {bonus, tags:[...]}.
export function comboOf(cards) {
  let bonus = 0; const tags = [];
  if (cards.length === 2) {
    if (cards[0].suit === cards[1].suit) { bonus += 3; tags.push('SURGE +3'); }
    if (Math.abs(cards[0].value - cards[1].value) === 1) { bonus += 2; tags.push('CHAIN +2'); }
  }
  return { bonus, tags };
}
export function powerOf(cards) {
  return cards.reduce((s, c) => s + c.value, 0) + comboOf(cards).bonus;
}
export function hasAbility(cards, ability) { return cards.some(c => c.ability === ability); }
