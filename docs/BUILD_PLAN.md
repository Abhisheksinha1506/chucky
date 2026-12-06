# Build plan — Chucky tribute

## Evidence
- Vicious Cycle Software, "Engine 2.6", original-Xbox (Game.xex/Game-rel.xex,
  deploy_xbox.bat → devkit).
- Content structure: 2 maps, 4 regions, 6 loading screens, 5 sound streams.
- eng .loc strings: "Chucky", "Loading", "New G...", "GameSetting",
  "DevCheatsMenu" → English text layer + dev cheats.
- Genre unknown; horror suggested by title + map/region structure.

## Design (reconstruction)
- Top-down maze horror crawler, 2 levels (21×15 tile mazes).
- Collect fuses → door opens → reach exit.
- Pale doll enemies with BFS pathfinding chase.
- Sanity meter: drains near dolls, regens far; zero sanity = death.
- Flashlight radial darkness; procedural canvas art.

## Verify
19 headless smoke checks.
