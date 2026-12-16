# tidemark

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yihaabim/tidemark/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yihaabim/tidemark/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

TIDEMARK is a spot the difference game where the tide is the clock. Two near-identical paintings of a
stilt village sit side by side; the water climbs both pictures one rung at a time, and every change it
covers before you find it is lost.

The coast atlas holds 4 coasts of 12 tides each: 48 seeded tides and 528 changes, drawn from a codex of
12 kinds of change (recoloured, removed, added, moved, flipped, count changed, resized, swapped,
reworded, light switched, left open, pattern changed). Every tide is composed by a village generator
(`game/src/coasts/`) and its changes are chosen by a planner (`game/src/change-planner.js`) under fairness
rules (`game/src/fair-change-rules.js`): one change per object, click circles never overlap, nothing sits
below the first rung's line, and a share of every tide lies on the mudflat that floods first. Within a
coast the tides get faster and hide new kinds of change every third tide; across the atlas the water
rises a rung every 15 s on the first tide and every 7 s on the last.

- **Flare (H)** lights the change the tide will take first, but the water rises one rung.
- **Three finds in a row** push the tide back down a rung; a **wrong click** feeds its clock 3 s.
- A **tide report** after each tide says what was lost, why, what it cost and what to do next tide.

Mouse: click a tide in the atlas, then click either picture. Keyboard: arrows move through the atlas
(up/down jump a coast) and aim the twin cursor in a hunt, Space or Enter marks, H flare, P pause,
R retry, N next tide, T coast atlas, 1–4 jump to a coast, M mute.

## Run it

```sh
python3 -m http.server 8080 --directory game   # or any static file server
# then open http://localhost:8080 in desktop Chrome
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # the hand-in: game/, screenshots/, dossier.json
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
