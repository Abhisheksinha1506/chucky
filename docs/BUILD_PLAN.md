# Build plan — Nursery Fuse Escape tribute

## Notes
- Content structure: 2 maps, 4 regions, 6 loading screens, 5 sound streams.
- Genre unknown; horror suggested by title + map/region structure.

## Design (reconstruction)
- Top-down maze horror crawler, 2 levels (21×15 tile mazes).
- Collect fuses → door opens → reach exit.
- Pale doll enemies with BFS pathfinding chase.
- Sanity meter: drains near dolls, regens far; zero sanity = death.
- Flashlight radial darkness; procedural canvas art.

## Verify
19 headless smoke checks.
