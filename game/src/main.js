// Boot + input: mouse, keyboard, showcase hashes, seeded test games.
import { newGame, startDuel, toggleSelect, clash, nextRound, showcase } from './state.js';
import { render } from './render.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const root = document.getElementById('root');
const ui = { help: false, muted: false };
let st;
function seedFromHash() {
  const m = location.hash.match(/seed=(\d+)/);
  return m ? Number(m[1]) : undefined;
}
function fresh() {
  const seed = seedFromHash();
  st = seed != null ? newGame(seed) : newGame();
}
function boot() {
  const h = location.hash.replace('#', '');
  if (['cover', 'victory', 'defeat'].includes(h)) st = showcase(h);
  else if (h === 'title') { fresh(); startDuel(st); st.phase = 'title'; }
  else { fresh(); startDuel(st); st.phase = 'title'; }
  draw();
}
function draw() { ui.muted = isMuted(); render(root, st, ui); }
function doClash() {
  const res = clash(st);
  if (!res) return;
  sfx.flip();
  setTimeout(() => {
    if (res.countered) sfx.counter();
    if (res.dmgToHer > 0 || res.dmgToMe > 0) sfx.hit();
    draw();
  }, 60);
  draw();
}
function doNext() {
  const winner = nextRound(st);
  if (winner === 'player') sfx.win();
  else if (winner === 'vesper') sfx.lose();
  else sfx.click();
  draw();
}
root.addEventListener('click', (e) => {
  const t = e.target;
  if (t.id === 'start-btn') { sfx.pick(); st.phase = 'pick'; draw(); return; }
  if (t.id === 'again-btn') { fresh(); startDuel(st); draw(); return; }
  if (t.id === 'clash-btn') { doClash(); return; }
  if (t.id === 'next-btn') { doNext(); return; }
  if (t.id === 'mute-btn') { toggleMute(); draw(); return; }
  if (t.id === 'help-close') { ui.help = false; draw(); return; }
  const cardNode = t.closest('.hand-card');
  if (cardNode && st.phase === 'pick') {
    const card = st.playerHand[Number(cardNode.dataset.index)];
    if (card && toggleSelect(st, card)) sfx.pick(); else sfx.click();
    draw();
  }
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') { ui.help = !ui.help; draw(); return; }
  if (k === 'm') { toggleMute(); draw(); return; }
  if (k === 'r') { fresh(); startDuel(st); draw(); return; }
  if (st.phase === 'title' && (k === 'enter' || k === ' ')) { st.phase = 'pick'; draw(); return; }
  if (st.phase === 'over') return;
  if (k >= '1' && k <= '9' && st.phase === 'pick') {
    const card = st.playerHand[Number(k) - 1];
    if (card && toggleSelect(st, card)) sfx.pick();
    draw(); return;
  }
  if (k === 'u' && st.phase === 'pick') { st.selected = []; sfx.click(); draw(); return; }
  if (k === 'enter' || k === ' ') {
    e.preventDefault();
    if (st.phase === 'pick') doClash();
    else if (st.phase === 'reveal') doNext();
  }
});
// Exposed for automated play-testing (read-only handle + the same actions a player has).
window.__sunpetal = { state: () => st, start: () => { if (st.phase === 'title') st.phase = 'pick'; draw(); } };
boot();
