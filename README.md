# tidemark

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yihaabim/tidemark/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yihaabim/tidemark/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

TIDEMARK is a spot the difference game where the tide is the clock. Two near-identical paintings of a
stilt village sit side by side; the water climbs both pictures one rung at a time, and every change it
covers before you find it is lost. Three tides, each faster and hiding new kinds of change: 30
hand-placed changes of 7 kinds (recoloured, removed, added, moved, flipped, resized, counted).

- **Flare (H)** lights the change the tide will take first, but the water rises one rung.
- **Three finds in a row** push the tide back down a rung; a **wrong click** feeds its clock 3 s.
- A **tide report** after each set says what was lost, why, what it cost and what to do next tide.

Mouse: click either picture. Keyboard: arrows aim the twin cursor, Space or Enter marks, H flare,
P pause, R retry, N next tide, T tide table, 1–3 pick a tide, M mute.

## Run it

```sh
python3 -m http.server 8080 --directory game   # or any static file server
# then open http://localhost:8080 in desktop Chrome
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # the hand-in: game/, screenshots/, dossier.json
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
