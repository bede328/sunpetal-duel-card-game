// Madame Vesper's mind: a readable mood each round, and plays that follow it.
import { powerOf } from './cards.js';
export const MOODS = {
  AGGRESSIVE: { icon: '⚔', hint: 'She will spend big. Counter her suit!' },
  GUARDED:    { icon: '⛨', hint: 'She plays cheap and shields. Pierce helps.' },
  GREEDY:     { icon: '✿', hint: 'She hoards cards and mends. Hit hard now.' },
};
export function moodForRound(state, rng) {
  if (state.vesperLife <= 8) return 'GREEDY';
  if (state.playerLife <= 8) return 'AGGRESSIVE';
  const cycle = ['AGGRESSIVE', 'GUARDED', 'GREEDY', 'AGGRESSIVE', 'GREEDY', 'GUARDED'];
  return cycle[(state.round - 1 + Math.floor(rng() * 2)) % cycle.length];
}
// Pick the telegraphed card from her hand according to mood (never pure random).
export function chooseTelegraph(hand, mood) {
  const sorted = [...hand];
  if (mood === 'AGGRESSIVE') sorted.sort((a, b) => (b.value - b.cost) - (a.value - a.cost) || b.value - a.value);
  else if (mood === 'GUARDED') sorted.sort((a, b) => (b.ability === 'SHIELD') - (a.ability === 'SHIELD') || a.cost - b.cost);
  else sorted.sort((a, b) => (b.ability === 'MEND' || b.ability === 'DRAW') - (a.ability === 'MEND' || a.ability === 'DRAW') || a.cost - b.cost);
  return sorted[0];
}
// After the player commits, Vesper may add a second card from her hidden hand.
export function chooseSecond(hand, telegraph, mood, petalsLeft) {
  const affordable = hand.filter(c => c.cost <= petalsLeft);
  if (!affordable.length) return null;
  if (mood === 'GUARDED') {
    const shield = affordable.filter(c => c.ability === 'SHIELD').sort((a, b) => b.value - a.value)[0];
    return shield || affordable.sort((a, b) => a.cost - b.cost || b.value - a.value)[0];
  }
  if (mood === 'GREEDY') {
    const keep = affordable.filter(c => c.ability === 'DRAW' || c.ability === 'MEND')
      .sort((a, b) => b.value - a.value)[0];
    return keep || affordable.sort((a, b) => b.value - a.value)[0];
  }
  // AGGRESSIVE: add the card that maximises total power (surge/chain aware).
  let best = null, bestPower = powerOf([telegraph]);
  for (const c of affordable) {
    const p = powerOf([telegraph, c]);
    if (p > bestPower) { bestPower = p; best = c; }
  }
  return best;
}
