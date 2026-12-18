# Sunpetal Duel

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/bede328/sunpetal-duel-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/bede328/sunpetal-duel-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A telegraphed suit-counter card duel against **Madame Vesper, the Gardener of
Dusk**, played on a garden table at sunset. Every round she reveals one card
she will play and her mood — AGGRESSIVE, GUARDED or GREEDY — and you answer
with 1–2 cards of your own.

- **Counter the telegraph:** SUN ● beats LEAF ▲ beats WAVE ◆ beats STAR ★
  beats SUN. Play a suit that beats her revealed card and her damage is
  nullified — the COUNTERED badge is the whole game in one read.
- **Combos:** two cards of one suit SURGE for +3 power; consecutive values
  CHAIN for +2. Both can stack.
- **Petals:** 3 per round, 4 from round 4. Cards cost 1–3 pips.
- **Abilities:** PIERCE ignores shields, SHIELD blocks 3, DRAW draws a card,
  MEND restores 2 life.
- **The duel:** 24 life each, 8 rounds. Winning a clash wounds for the power
  difference + 2 breakthrough. Drop her to 0, or finish with more life.

Mouse or keyboard (1–5 pick, Enter/Space clash, U undo, H help, R restart,
M mute). Synthesized WebAudio sound, no audio files, no network — the game is
plain static files under `game/`.

## Run it

Serve the game folder with any static server and open it in a desktop browser:

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080
```

To produce the make.fun hand-in (copies `game/` and `screenshots/` to the
output directory and writes `dossier.json`), with Node.js 22:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html`, `game/style.css` — the dusk-garden table
- `game/src/cards.js` — suits, deck, combo rules
- `game/src/ai.js` — Madame Vesper's moods and card choices
- `game/src/state.js` — duel state machine and clash resolution
- `game/src/render.js` — table, hands, HUD, overlays
- `game/src/audio.js` — WebAudio synth effects
- `game/src/main.js` — input and boot
- `main.ts` — hand-in entrypoint; `vendor/makefun-game.ts` — make.fun library

![Mid-duel: a SUN surge counters Vesper's telegraphed LEAF](screenshots/1-cover-duel.jpg)

Entered on [make.fun](https://make.fun/bounty/best-card-game-20261218-0000)
for the "Make the best card game" bounty.
