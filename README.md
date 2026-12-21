# salt-and-cinder-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/donglin3800/salt-and-cinder-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/donglin3800/salt-and-cinder-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Salt & Cinder — The Keeper's Last Watch: a complete escape room in a single frame. The storm took the outer stair and the iron tide door sealed itself at 11:58. Three locks guard it — a keypad safe whose number is written by the tide chart in plain sight, a three-ring symbol dial that wants the stained-glass signs read backwards, as the sea reads them, and the iron key locked inside the safe — plus a door wheel whose crank is screwed under the rug. Light the lamp, search the coat, open the drawer, read the keeper's log, and escape before the tide bell. Inventory of everything you find, hover labels, a hint that speaks only once the room has stalled, synthesised surf, bells and lock clunks, keyboard and mouse, no build step, no network requests, no assets.

Controls: click objects to examine and use · click inventory items (or keys 1–6) to select, click the log page to read it · keypad and dial take keyboard too (digits; arrows) · H hint · Esc step back · M sound · R restart. Add `?shot=cover|keypad|dial|escape` for the screenshot poses.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand-in check (Node 22): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

---

<sub>Entered on [make.fun](https://make.fun/?ref=frrbny3y&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
