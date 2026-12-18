# four-beasts-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/gukeyang/four-beasts-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/gukeyang/four-beasts-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Four Beasts Duel** — an original elemental card battler. Command the Azure
Dragon (Wood ◆), Vermilion Bird (Fire ▲), White Tiger (Metal ●) and Black
Tortoise (Water ■) against Qilin, the Fifth Beast.

## How to play

- Click a card (or keys `1`–`8`) to play it; `Space` ends your turn; `M` mutes.
- **Beast pact** — pick Dragon / Phoenix / Tiger / Tortoise on the title
  screen: a run-long passive that bends your build.
- **Resonance chains** — chain Wood → Fire → Metal → Water → Wood; each
  consecutive step hits harder (+2/+4/+6), chains persist across turns, and
  a full four-element cycle unleashes Fourfold Harmony (8 piercing + heal 4).
- **Counter the intent** — Qilin telegraphs its move AND the element that
  answers it: play that element (or Counter Seal) to halve attacks and
  cancel its ward/mend outright. Every hand is race-vs-answer decision.
- **Boss phases + draft** — at 66% / 33% HP the Qilin Awakens, then turns
  Desperate (twin strikes, more curses); each phase break you draft 1 of 3
  boons (max HP, thorns, energy, a rare card…) to shape the deck mid-duel.
- **Status builds** — Burn, Weaken, Vulnerable (+2 per hit), Thorns
  (reflect), Empower (next hit), Exhaust finishers; 28-card pool, combo
  strike every 3rd card, three difficulties, score + best score.

## Structure

- `game/index.html` + `game/src/style.css` — ink-and-gold arena, screenshot-first UI
- `game/src/cards.js` — card catalogue, element colour+shape coding, seeded RNG
- `game/src/engine.js` — turn flow, resonance, combo, telegraphed intent AI
- `game/src/render.js` — card DOM, HP bars, meters, title / victory / defeat screens
- `game/src/fx.js` — canvas particles, floating numbers
- `game/src/audio.js` — fully synthesised WebAudio SFX (no audio files)
- `game/src/main.js` — boot, input, event wiring, fixed screenshot states
- `main.ts` — hand-in: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`
- `vendor/makefun-game.ts` — make.fun kit library, copied unchanged
- `screenshots/` — 1-title, 2-battle, 3-victory, 4-defeat (real browser renders)

Static files only, no network requests, no build step.

## Run it

```sh
node serve.ts        # play at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in check
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
