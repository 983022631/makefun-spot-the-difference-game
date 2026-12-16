# Lantern Market — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/983022631/makefun-spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/983022631/makefun-spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

An original, complete spot-the-difference game for the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
Static files under `game/`, no build step, no network: open `game/index.html`
in desktop Chrome, or run `node serve.ts` and visit http://localhost:8080.

## The hunt

Three festival nights, one lantern-lit market painted twice on every screen —
almost the same. A moon thins to a crescent, the roof cat slips away, a
pickle jar turns purple, the soup stops steaming. Click a difference on
**either** picture and both sides ring it in gold with a check badge, while
the big counter up top ticks down how many are left to find.

- **Three nights, rising difficulty.** Lantern Market (8 differences),
  Harbour Festival (9), Snow Lantern Fair (10) — each with its own palette,
  weather and set of hiding places, and a tighter click radius.
- **Lantern time.** A countdown bar burns down; wrong clicks cost 5 seconds
  and shake the pictures, so wild clicking is a losing strategy.
- **Hints that glow.** Limited per night, a hint rings one unfound difference
  in breathing cyan on both pictures — helpful, never free (it costs score).
- **Combo scoring.** Consecutive finds pay more; clearing a night banks the
  leftover lantern time and earns up to three stars.
- **Keyboard and mouse.** Click or tap either panel, or steer the mirrored
  crosshair with arrows/WASD and confirm with Space. H hint, R restart,
  P pause, M mute, 1–3 jump between nights.
- **All procedural.** Both pictures are drawn by one canvas painter
  (`game/src/scene.js`) with variant switches for each difference; chimes,
  thuds and the win arpeggio are synthesized with WebAudio. No image, font
  or sound files, nothing loaded over the network.

## Layout

- `game/index.html` — the page; `game/src/game.js` — state, input, HUD,
  markers and overlays; `game/src/scene.js` — the festival painter;
  `game/src/levels.js` — nights, themes and difference spots;
  `game/src/audio.js` — the WebAudio synth.
- `screenshots/` — four real renders of the game (cover first), staged with
  the `?shot=` states listed in `shots.json`.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
