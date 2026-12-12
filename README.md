# Chucky

![Concept art: Pale red-eyed dolls close in through a dark nursery while a flashlight beam picks out a fuse box.](docs/concept-art.svg)

## Overview

Chucky is a horror maze-crawler fan tribute. The source archive is a
fascinating piece of preservation: an original-Xbox game by Vicious
Cycle Software, built on their in-house Engine 2.6, complete with a
devkit deployment script (`deploy_xbox.bat` copying files to
`devkit:\Chucky`), retail and release XEX executables, two map files,
four region files, six loading screens, five sound streams, and English
localization strings including the title "Chucky", "Loading",
"New G...", "GameSetting", and a "DevCheatsMenu". The actual binaries
and content files are not runnable here, and the genre is unconfirmed —
the title suggests horror. This build is an original top-down horror
game consistent with that evidence: escape the maze, collect fuses,
and keep your sanity intact while unkillable dolls hunt you through
BFS-pathfinding corridors.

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
- `wiki/` — evidence audit and per-system design notes.
- `docs/` — build plan, playtest notes, known issues.

## Roadmap / known issues

Possible extensions: hiding spots and a noise mechanic, sanity-based
powers (reveals, sprint bursts), more mazes matching the original's
four-region structure, and WebAudio drones and stingers. Known
limitations: procedural art only, no audio, fixed camera showing the
whole maze, dolls cannot be fought (intentional horror design), and
the original game's actual genre, controls, and objectives are
unknowable from the surviving file structure — everything here is a
labeled reconstruction. See `docs/KNOWN_ISSUES.md`.

## Background / history

Chucky appears to be a small original-Xbox title by Vicious Cycle
Software — the same studio behind Vicious Cycle engine tech — built
with their Engine 2.6 and deployed to a devkit via `deploy_xbox.bat`.
The presence of two XEX executables (retail-style and release/debug),
six loading screens, and a developer cheats menu suggests a compact
but structured game. Whether it is connected to the Child's Play
franchise cannot be confirmed from filenames alone; this tribute
deliberately uses generic nightmare imagery rather than any licensed
likeness.

## Credits

All code, art, and design in this repository are original work produced
for this tribute. The only source material used is the file inventory
and localization strings documented in the supplied archive.

## Disclaimer / no affiliation

Unofficial fan project for archival and educational purposes. Not
affiliated with or endorsed by Vicious Cycle Software, the original
developers, or any rights holder. All trademarks belong to their
respective owners.

## License

MIT License — see `LICENSE`.
