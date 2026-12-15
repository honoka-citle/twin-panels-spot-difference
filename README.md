[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/honoka-citle/twin-panels-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/honoka-citle/twin-panels-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Twin Panels — Spot the Difference

Entry for the make.fun bounty **"Make the best spot the difference game"**
([contest page](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)).

Two hand-drawn procedural illustrations sit side by side — almost identical.
Hunt down every difference across four scenes of rising difficulty:

1. **Harbor Morning** — 6 differences, a gentle warm-up by the water
2. **Market Street** — 7 differences among stalls, bunting and a clock tower
3. **Garden Café** — 9 differences around umbrellas, a fountain and flower beds
4. **Lantern Festival** — 12 differences under fireworks and floating lanterns

## How to play

- **Mouse:** click a difference on either panel. Found spots get a green ring
  on both pictures; wrong clicks cost 25 points.
- **Keyboard:** arrow keys move the crosshair, `Enter` marks, `Tab` switches
  panel, `H` spends a hint, `R` restarts, `1`–`4` jump to a level, `M` mutes.
- The big counter always shows how many differences remain. Streaks of finds
  build bonus points, hints pulse a ring around one unfound spot (3 per level,
  −50 each), and finishing under par time with few mistakes earns three stars.

## Run it

Static files, no build step, no network. Serve the `game/` folder with any
static server, or from the repository root:

```
node serve.ts
```

then open the local address it prints. To produce the hand-in output
(`game/`, `screenshots/`, `dossier.json`) exactly as the grader runs it:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page, HUD and overlays
- `game/src/scenes.js` — the four illustrated scenes and their difference spots
- `game/src/game.js` — engine: input, timer, score, hints, markers, confetti
- `game/src/audio.js` — WebAudio sound effects, no audio files
- `main.ts` / `vendor/makefun-game.ts` — make.fun hand-in program and library
