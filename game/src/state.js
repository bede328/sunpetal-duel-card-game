// Duel state machine: rounds, petals, clash resolution, win/loss.
import { buildDeck, makeCard, comboOf, powerOf, hasAbility, BEATS } from './cards.js';
import { moodForRound, chooseTelegraph, chooseSecond } from './ai.js';

export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export const MAX_ROUNDS = 8, START_LIFE = 24;
export function petalsForRound(round) { return round >= 4 ? 4 : 3; }

export function newGame(seed = Math.floor(Math.random() * 1e9)) {
  const rng = seededRng(seed);
  const st = {
    seed, rng, phase: 'title', round: 1,
    playerLife: START_LIFE, vesperLife: START_LIFE,
    playerDeck: buildDeck(rng), vesperDeck: buildDeck(rng),
    playerHand: [], vesperHand: [], telegraph: null, mood: 'AGGRESSIVE',
    selected: [], clash: null, log: [], lastResult: null, winner: null,
  };
  draw(st, 'player', 5); draw(st, 'vesper', 6); // 5 hidden + 1 telegraphed
  return st;
}
function draw(st, who, n) {
  const deck = who === 'player' ? st.playerDeck : st.vesperDeck;
  const hand = who === 'player' ? st.playerHand : st.vesperHand;
  for (let i = 0; i < n && deck.length; i++) hand.push(deck.pop());
}
export function startDuel(st) {
  st.phase = 'pick';
  st.log = ['Madame Vesper sets her shears down. "Show me your garden, dear."'];
  beginRound(st);
}
function beginRound(st) {
  st.selected = []; st.clash = null; st.lastResult = null;
  st.mood = moodForRound(st, st.rng);
  st.telegraph = chooseTelegraph(st.vesperHand, st.mood);
  st.vesperHand = st.vesperHand.filter(c => c !== st.telegraph);
  st.log.push(`Round ${st.round}: Vesper telegraphs ${st.telegraph.suit} — ${st.mood}.`);
}
export function petals(st) { return petalsForRound(st.round); }
export function selectedCost(st) { return st.selected.reduce((s, c) => s + c.cost, 0); }
export function toggleSelect(st, card) {
  if (st.phase !== 'pick') return false;
  const i = st.selected.indexOf(card);
  if (i >= 0) { st.selected.splice(i, 1); return true; }
  if (st.selected.length >= 2) return false;
  if (selectedCost(st) + card.cost > petals(st)) return false;
  st.selected.push(card); return true;
}
export function preview(st) {
  const cards = st.selected;
  const countered = cards.some(c => BEATS[c.suit] === st.telegraph.suit);
  return { power: powerOf(cards), tags: comboOf(cards).tags, countered, cost: selectedCost(st) };
}
// Resolve the clash. Returns a result object the renderer animates from.
export function clash(st) {
  if (st.phase !== 'pick' || !st.selected.length) return null;
  const mine = [...st.selected];
  const petalsLeft = petals(st) - st.telegraph.cost;
  const second = chooseSecond(st.vesperHand, st.telegraph, st.mood, Math.max(0, petalsLeft));
  const hers = second ? [st.telegraph, second] : [st.telegraph];
  if (second) st.vesperHand = st.vesperHand.filter(c => c !== second);
  st.playerHand = st.playerHand.filter(c => !mine.includes(c));

  const myPower = powerOf(mine), herPower = powerOf(hers);
  const countered = mine.some(c => BEATS[c.suit] === st.telegraph.suit);
  // Breakthrough: winning the clash outright adds +2 damage, so duels end in KOs.
  let dmgToHer = myPower > herPower ? myPower - herPower + 2 : 0;
  let dmgToMe = countered || herPower <= myPower ? 0 : herPower - myPower + 2;
  if (hasAbility(hers, 'SHIELD') && !hasAbility(mine, 'PIERCE')) dmgToHer = Math.max(0, dmgToHer - 3);
  if (hasAbility(mine, 'SHIELD') && !hasAbility(hers, 'PIERCE')) dmgToMe = Math.max(0, dmgToMe - 3);
  st.vesperLife = Math.max(0, st.vesperLife - dmgToHer);
  st.playerLife = Math.max(0, st.playerLife - dmgToMe);
  const notes = [];
  if (countered) notes.push('COUNTERED! Her damage is nullified.');
  for (const t of comboOf(mine).tags) notes.push('You: ' + t);
  for (const t of comboOf(hers).tags) notes.push('Vesper: ' + t);
  if (hasAbility(mine, 'MEND')) { st.playerLife = Math.min(START_LIFE, st.playerLife + 2); notes.push('✿ You mend +2 life.'); }
  if (hasAbility(hers, 'MEND')) { st.vesperLife = Math.min(START_LIFE, st.vesperLife + 2); notes.push('✿ Vesper mends +2 life.'); }
  const myDraw = hasAbility(mine, 'DRAW') ? 1 : 0;
  const herDraw = hasAbility(hers, 'DRAW') ? 1 : 0;
  st.clash = { mine, hers, myPower, herPower, dmgToHer, dmgToMe, countered, notes };
  st.log.push(`Clash ${myPower} vs ${herPower} — Vesper −${dmgToHer}, you −${dmgToMe}.`);
  st.phase = 'reveal';
  st._pendingDraw = { myDraw, herDraw };
  return st.clash;
}
export function nextRound(st) {
  if (st.vesperLife <= 0 || st.playerLife <= 0 || st.round >= MAX_ROUNDS) {
    st.winner = st.vesperLife === st.playerLife ? 'draw'
      : st.vesperLife <= 0 || st.playerLife > st.vesperLife ? 'player' : 'vesper';
    if (st.playerLife <= 0 && st.vesperLife > 0) st.winner = 'vesper';
    st.phase = 'over';
    return st.winner;
  }
  draw(st, 'player', 5 - st.playerHand.length + (st._pendingDraw?.myDraw || 0));
  draw(st, 'vesper', 6 - st.vesperHand.length + (st._pendingDraw?.herDraw || 0));
  st.round++;
  st.phase = 'pick';
  beginRound(st);
  return null;
}
// Deterministic showcase states (also reachable in normal play) for screenshots.
export function showcase(kind) {
  const st = newGame(20261218);
  startDuel(st);
  if (kind === 'cover') {
    st.round = 4; st.playerLife = 24; st.vesperLife = 17; st.mood = 'AGGRESSIVE';
    st.telegraph = makeCard('LEAF', 5);
    st.vesperHand = [makeCard('WAVE', 3), makeCard('STAR', 6), makeCard('LEAF', 2), makeCard('SUN', 4), makeCard('WAVE', 7)];
    const a = makeCard('SUN', 5), b = makeCard('SUN', 4); // cost 2+2 = 4 petals
    st.playerHand = [a, b, makeCard('WAVE', 4), makeCard('STAR', 3), makeCard('LEAF', 7)];
    st.selected = [a, b];
    st.log = ['Round 3: Clash 13 vs 9 — Vesper −4, you −0.', 'Round 4: Vesper telegraphs LEAF — AGGRESSIVE.', 'SUN beats LEAF. Strike now!'];
  } else if (kind === 'victory' || kind === 'defeat') {
    st.round = 7; st.mood = 'GREEDY';
    st.telegraph = makeCard('STAR', 4);
    st.vesperHand = [makeCard('LEAF', 3), makeCard('WAVE', 2), makeCard('SUN', 5), makeCard('STAR', 1), makeCard('LEAF', 6)];
    st.playerHand = [makeCard('SUN', 4), makeCard('WAVE', 6), makeCard('LEAF', 3), makeCard('STAR', 7), makeCard('SUN', 2)];
    const mine = kind === 'victory' ? [makeCard('WAVE', 7), makeCard('WAVE', 6)] : [makeCard('LEAF', 2)];
    const hers = kind === 'victory' ? [st.telegraph] : [st.telegraph, makeCard('STAR', 5)];
    st.clash = { mine, hers, myPower: powerOf(mine), herPower: powerOf(hers),
      dmgToHer: kind === 'victory' ? 9 : 0, dmgToMe: kind === 'victory' ? 0 : 8,
      countered: kind === 'victory', notes: [] };
    st.playerLife = kind === 'victory' ? 14 : 0;
    st.vesperLife = kind === 'victory' ? 0 : 11;
    st.winner = kind === 'victory' ? 'player' : 'vesper';
    st.phase = 'over';
    st.log = kind === 'victory'
      ? ['Final clash 16 vs 4 — Vesper −9, you −0.', 'The garden blooms at dusk.']
      : ['Final clash 2 vs 11 — Vesper −0, you −8.', 'The shears close. Dusk wins.'];
  }
  return st;
}
