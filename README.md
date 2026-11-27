# Gobble Run — The Great Turkey Escape

[![Make the best turkey escape game](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/0xgabiru/turkey-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/0xgabiru/turkey-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

An entry for [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01) on [make.fun](https://make.fun).

`main.ts` (Node 22, no network, no dependencies) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with the
vendored make.fun library.

## The game

A turkey escapes becoming Thanksgiving dinner. The farmer chases from the
left; fences, hay bales, mud, crates, pitchforks, ovens and carving knives
stand in the way. Run through the farmyard, the barn and the kitchen, hide
in the hay when the farmer searches, and reach the forest gate at 900 m.

- Move between 3 lanes: Up/Down or W/S (or click a lane)
- Jump: Space — clears fences, mud and pitchforks
- Hide: H near a hay bale — only while the farmer searches
- Pause: P · Mute: M · Restart: R

## Run

```sh
node serve.ts   # play at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand the game in
```
