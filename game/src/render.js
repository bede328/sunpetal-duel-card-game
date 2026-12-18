// Rendering: the dusk-garden table, hands, clash zone, HUD and overlays.
import { SUITS, ABILITIES, BEATS } from './cards.js';
import { petals, preview, MAX_ROUNDS } from './state.js';
import { MOODS } from './ai.js';

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
export function cardEl(card, opts = {}) {
  const s = SUITS[card.suit];
  const n = el('div', 'card' + (opts.cls ? ' ' + opts.cls : ''));
  n.style.setProperty('--suit', s.color);
  n.style.setProperty('--soft', s.soft);
  const top = el('div', 'card-top');
  top.append(el('span', 'card-value', String(card.value)), el('span', 'card-glyph', s.glyph));
  const pips = el('div', 'pips');
  for (let i = 0; i < 3; i++) pips.append(el('span', 'pip' + (i < card.cost ? ' on' : ''), '❀'));
  top.append(pips);
  const mid = el('div', 'card-mid');
  mid.append(el('div', 'card-big-glyph', s.glyph), el('div', 'card-suit', s.label));
  const bot = el('div', 'card-bot');
  bot.append(el('div', 'card-name', card.name));
  const ab = ABILITIES[card.ability];
  bot.append(el('div', 'card-ability', `${ab.icon} ${card.ability}`));
  n.append(top, mid, bot);
  n.title = `${card.name} — ${card.suit} ${card.value}, cost ${card.cost}, ${ab.text}`;
  if (opts.key != null) n.append(el('span', 'key-hint', String(opts.key)));
  return n;
}
function cardBack() {
  const n = el('div', 'card back');
  n.append(el('div', 'back-sun', '☀'), el('div', 'back-text', 'SUNPETAL'));
  return n;
}
function lifeBadge(label, life, cls) {
  const n = el('div', 'life ' + cls);
  n.append(el('span', 'life-label', label), el('span', 'life-num', String(life)),
    el('span', 'life-heart', '♥'));
  const bar = el('div', 'life-bar');
  const fill = el('div', 'life-fill');
  fill.style.width = Math.max(0, Math.min(100, life / 24 * 100)) + '%';
  bar.append(fill); n.append(bar);
  return n;
}
export function render(root, st, ui) {
  root.replaceChildren();
  const app = el('div', 'app' + (st.phase === 'reveal' && st.clash && (st.clash.dmgToMe > 0 || st.clash.dmgToHer > 0) ? ' shake' : ''));

  // ---- top HUD ----
  const hud = el('header', 'hud');
  hud.append(lifeBadge('MADAME VESPER', st.vesperLife, 'vesper'));
  const center = el('div', 'hud-center');
  center.append(el('div', 'round', `ROUND ${st.round} / ${MAX_ROUNDS}`));
  const pet = el('div', 'petals');
  pet.append(el('span', 'petals-label', 'PETALS'));
  for (let i = 0; i < petals(st); i++) {
    const spent = i < preview(st).cost;
    pet.append(el('span', 'petal' + (spent ? ' spent' : ''), '❀'));
  }
  center.append(pet);
  hud.append(center);
  const right = el('div', 'hud-right');
  right.append(lifeBadge('YOU', st.playerLife, 'you'));
  const mute = el('button', 'icon-btn', ui.muted ? '🔇' : '🔊');
  mute.id = 'mute-btn'; mute.title = 'Mute (M)';
  right.append(mute);
  hud.append(right);
  app.append(hud);

  // ---- opponent row ----
  const opp = el('section', 'opp-row');
  const oppInfo = el('div', 'opp-info');
  oppInfo.append(el('div', 'opp-name', '🌙 Madame Vesper'));
  oppInfo.append(el('div', 'opp-title', 'the Gardener of Dusk'));
  const mood = el('div', 'mood');
  mood.append(el('span', 'mood-tag', `${MOODS[st.mood].icon} ${st.mood}`));
  mood.append(el('span', 'mood-hint', MOODS[st.mood].hint));
  oppInfo.append(mood);
  oppInfo.append(el('div', 'deck-count', `Her deck: ${st.vesperDeck.length} · Your deck: ${st.playerDeck.length}`));
  opp.append(oppInfo);
  const backs = el('div', 'backs');
  for (let i = 0; i < st.vesperHand.length; i++) backs.append(cardBack());
  opp.append(backs);
  const tele = el('div', 'telegraph');
  tele.append(el('div', 'tele-label', '⚠ SHE WILL PLAY'));
  tele.append(cardEl(st.telegraph, { cls: 'tele-card' }));
  const beatsSuit = Object.keys(BEATS).find(k => BEATS[k] === st.telegraph.suit);
  tele.append(el('div', 'tele-hint', `${SUITS[beatsSuit].glyph} ${beatsSuit} counters ${st.telegraph.suit}`));
  opp.append(tele);
  app.append(opp);

  // ---- clash zone + log ----
  const mid = el('section', 'mid-row');
  const clashZone = el('div', 'clash-zone');
  const myCards = st.clash ? st.clash.mine : st.selected;
  const herCards = st.clash ? st.clash.hers : [];
  const mineBox = el('div', 'clash-side mine');
  mineBox.append(el('div', 'clash-label', 'YOUR CLASH'));
  const mineCards = el('div', 'clash-cards');
  if (myCards.length) myCards.forEach(c => mineCards.append(cardEl(c, { cls: 'clash-card' })));
  else mineCards.append(el('div', 'clash-empty', 'Pick 1–2 cards below'));
  mineBox.append(mineCards);
  const pv = preview(st);
  const myPower = st.clash ? st.clash.myPower : pv.power;
  mineBox.append(el('div', 'power mine-power', myCards.length ? `POWER ${myPower}` : 'POWER —'));
  const badges = el('div', 'badges');
  const tags = st.clash ? [] : pv.tags;
  for (const t of tags) badges.append(el('span', 'badge surge', t));
  const countered = st.clash ? st.clash.countered : pv.countered;
  if (countered && myCards.length) badges.append(el('span', 'badge counter', 'COUNTERED!'));
  mineBox.append(badges);
  const vs = el('div', 'vs', 'VS');
  const herBox = el('div', 'clash-side hers');
  herBox.append(el('div', 'clash-label', "VESPER'S CLASH"));
  const herCardsBox = el('div', 'clash-cards');
  if (herCards.length) herCards.forEach(c => herCardsBox.append(cardEl(c, { cls: 'clash-card flip-in' })));
  else herCardsBox.append(el('div', 'clash-empty', `${st.telegraph.suit} ${st.telegraph.value} + ?`));
  herBox.append(herCardsBox);
  herBox.append(el('div', 'power her-power', st.clash ? `POWER ${st.clash.herPower}` : `POWER ${st.telegraph.value}+?`));
  const herBadges = el('div', 'badges');
  if (st.clash && st.clash.dmgToHer > 0) herBadges.append(el('span', 'badge dmg', `−${st.clash.dmgToHer} LIFE`));
  if (st.clash && st.clash.dmgToMe > 0) badges.append(el('span', 'badge dmg', `−${st.clash.dmgToMe} LIFE`));
  herBox.append(herBadges);
  clashZone.append(mineBox, vs, herBox);
  mid.append(clashZone);
  const logBox = el('aside', 'log');
  logBox.append(el('div', 'log-title', 'DUEL LOG'));
  for (const line of st.log.slice(-6)) logBox.append(el('div', 'log-line', line));
  if (st.clash) for (const n of st.clash.notes) logBox.append(el('div', 'log-line note', n));
  const legend = el('div', 'log-legend', '●>▲>◆>★>●  counter cycle\n➤PIERCE ⛨SHIELD−3 ✦DRAW ✿MEND+2');
  legend.style.whiteSpace = 'pre-line';
  logBox.append(legend);
  mid.append(logBox);
  app.append(mid);

  // ---- player hand + controls ----
  const handRow = el('section', 'hand-row');
  const hand = el('div', 'hand');
  st.playerHand.forEach((card, i) => {
    const sel = st.selected.includes(card);
    const affordable = sel || (st.selected.length < 2 && pv.cost + card.cost <= petals(st));
    const n = cardEl(card, { cls: 'hand-card' + (sel ? ' selected' : '') + (!affordable && st.phase === 'pick' ? ' dim' : ''), key: i + 1 });
    n.dataset.index = String(i);
    n.style.animationDelay = (i * 60) + 'ms';
    hand.append(n);
  });
  handRow.append(hand);
  const controls = el('div', 'controls');
  if (st.phase === 'pick') {
    const btn = el('button', 'clash-btn', st.selected.length ? `⚔ CLASH!  (power ${pv.power})` : '⚔ CLASH!');
    btn.id = 'clash-btn'; btn.disabled = !st.selected.length;
    controls.append(btn);
    controls.append(el('div', 'controls-hint', 'Click / 1–5 pick · Enter clash · U undo · H help · R restart'));
  } else if (st.phase === 'reveal') {
    const btn = el('button', 'clash-btn', st.round >= MAX_ROUNDS || st.playerLife <= 0 || st.vesperLife <= 0 ? 'SEE RESULT ▸' : 'NEXT ROUND ▸');
    btn.id = 'next-btn';
    controls.append(btn);
    controls.append(el('div', 'controls-hint', 'Enter to continue'));
  }
  handRow.append(controls);
  app.append(handRow);

  // ---- overlays ----
  if (st.phase === 'title') app.append(titleOverlay());
  if (st.phase === 'over') app.append(endOverlay(st));
  if (ui.help) app.append(helpOverlay());
  root.append(app);
}
function titleOverlay() {
  const o = el('div', 'overlay title-overlay');
  const panel = el('div', 'panel');
  panel.append(el('div', 'title-sun', '☀'));
  panel.append(el('h1', 'game-title', 'SUNPETAL DUEL'));
  panel.append(el('div', 'subtitle', 'Out-read Madame Vesper, the Gardener of Dusk'));
  const rules = el('div', 'title-rules');
  rules.append(
    el('div', '', '🌙 She telegraphs a card + mood every round — counter its suit to nullify her damage.'),
    el('div', '', '❀ Spend Petals on 1–2 cards. Same suit = SURGE +3 · consecutive values = CHAIN +2.'),
    el('div', '', '● SUN > ▲ LEAF > ◆ WAVE > ★ STAR > ● SUN'),
    el('div', '', '♥ 24 life each · 8 rounds · higher power wounds. First to fall loses.'),
  );
  panel.append(rules);
  const btn = el('button', 'start-btn', '▶  START DUEL');
  btn.id = 'start-btn';
  panel.append(btn);
  panel.append(el('div', 'title-keys', 'Mouse or keys 1–5 · Enter = Clash · H = Help'));
  o.append(panel);
  return o;
}
function endOverlay(st) {
  const win = st.winner === 'player';
  const o = el('div', 'overlay end-overlay ' + (win ? 'win' : 'lose'));
  if (win) {
    const conf = el('div', 'confetti');
    const glyphs = ['❀', '✿', '●', '▲', '◆', '★'];
    for (let i = 0; i < 40; i++) {
      const p = el('span', 'confetti-petal', glyphs[i % glyphs.length]);
      p.style.left = ((i * 97) % 100) + '%';
      p.style.animationDelay = ((i * 137) % 2000) + 'ms';
      p.style.color = ['#f5b301', '#7ed957', '#4db2ff', '#c39bff', '#ff8fab'][i % 5];
      conf.append(p);
    }
    o.append(conf);
  }
  const panel = el('div', 'panel end-panel');
  panel.append(el('div', 'end-icon', win ? '☀' : '🌙'));
  panel.append(el('h1', 'end-title', win ? 'VICTORY!' : st.winner === 'draw' ? 'A DRAW AT DUSK' : 'DEFEAT'));
  panel.append(el('div', 'end-text', win
    ? 'The Sunpetal Crown is yours. Vesper bows: "The garden is yours, dear."'
    : 'Vesper snips the last stem. "Come back at dawn, dear."'));
  panel.append(el('div', 'end-score', `YOU ${st.playerLife} ♥  —  ${st.vesperLife} ♥ VESPER · round ${st.round}`));
  const btn = el('button', 'start-btn', '↻  DUEL AGAIN (R)');
  btn.id = 'again-btn';
  panel.append(btn);
  o.append(panel);
  return o;
}
function helpOverlay() {
  const o = el('div', 'overlay help-overlay');
  const panel = el('div', 'panel help-panel');
  panel.append(el('h2', '', 'How to duel'));
  const lines = [
    'Each round Vesper telegraphs one card and her mood (AGGRESSIVE / GUARDED / GREEDY).',
    'Pick 1–2 cards costing at most your Petals (3, then 4 from round 4). Press CLASH.',
    'Higher total power wounds: damage = power difference + 2 breakthrough.',
    'COUNTER: play a suit that beats her telegraphed suit and her damage becomes 0.',
    'Suit cycle: SUN ● beats LEAF ▲ beats WAVE ◆ beats STAR ★ beats SUN ●.',
    'SURGE: two cards of one suit +3 power. CHAIN: consecutive values +2.',
    'Abilities — PIERCE ignores shields · SHIELD blocks 3 · DRAW draws a card · MEND +2 life.',
    'Life 24 each, 8 rounds. Drop her to 0, or finish with more life.',
    'Keys: 1–5 pick · Enter/Space clash · U undo · R restart · M mute · H close help.',
  ];
  for (const l of lines) panel.append(el('p', 'help-line', l));
  const btn = el('button', 'start-btn', 'CLOSE (H)');
  btn.id = 'help-close';
  panel.append(btn);
  o.append(panel);
  return o;
}
