# Nursery Fuse Escape

![Concept art: Pale red-eyed dolls close in through a dark nursery while a flashlight beam picks out a fuse box.](docs/concept-art.svg)

Horror maze crawler: find the fuses, hide from haunted dolls and get out of the nursery.

> Unofficial, non-commercial fan project inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://nursery-fuse-escape.vercel.app

## Features

- Two hand-authored 21×15 tile mazes — the Nursery and the Playroom —
  with wall collision, fuses, and a locked exit door.
- Unkillable pale-doll enemies that chase via real BFS pathfinding,
  repathing every fraction of a second and separating from each other.
- A dual health/sanity survival model: dolls damage health on catch
  and drain sanity when near; zero sanity is its own game over
  ("your nerves failed").
- Flashlight-style darkness that tightens as sanity drops, plus a red
  warning pulse at low sanity.
- Score attack, level-clear interstitial, full win/lose/restart flow,
  and a pure headless-testable simulation core.

## How to play / controls

Open `game/index.html` in any modern browser.

- **WASD / Arrow keys** — move through the maze.
- **Enter** — start from the title screen, or restart after a win or
  game over.

There is no attack button — survival is pure evasion. Collect every
fuse to unlock the exit door, then reach it before the dolls corner
you. Watch the purple sanity bar: it drains within roughly 240 pixels
of any doll and regenerates in safety, so breaking line-of-sight
corridors matters as much as raw speed.

## Getting started / run

No build step, dependencies, bundler, or network access. Open
`game/index.html` directly in a browser, or serve the folder statically.
To run the verification suite:

```
node --check game/js/*.js game/tests/*.js
node game/tests/smoke.js
```

The smoke suite runs 19 headless checks covering data sanity, grid
integrity, wall collision, fuse and door flow, level transitions, doll
pathfinding, catch damage, sanity drain, the complete two-level
victory path, and the game-over path.

## Game content

- **The Nursery** — 4 fuses, 4 dolls. Roomier layout, an introduction
  to being hunted.
- **The Playroom** — 5 fuses, 6 dolls. Tighter corridors and more
  hunters; the sanity drain becomes the real threat.

Fuses and the exit are placed on open floor at random each run, so no
two escapes route identically. Each level ends with a "you escaped"
interstitial before the next maze.

## Project structure

- `game/js/data.js` — player/doll stats, sanity tuning, and both maze
  layouts as ASCII grids.
- `game/js/sim.js` — pure simulation: grid collision, BFS pathfinding,
  doll chase AI, fuse/door logic, sanity model, and level flow. No DOM
  access, fully headless-testable.
- `game/js/render.js` — canvas renderer: maze tiles, dolls, fuses,
  door, particles, flashlight darkness, sanity vignette, and HUD.
- `game/js/game.js` — keyboard input and requestAnimationFrame shell.
- `game/tests/smoke.js` — 19 headless checks.
- `docs/` — build plan, playtest notes, known issues.

## Roadmap / known issues

See `docs/KNOWN_ISSUES.md`.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
