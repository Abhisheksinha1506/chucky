# Design
- Two hand-authored 21×15 tile mazes: Nursery, Playroom.
- Objective: collect all fuses → exit door unlocks → reach it.
- Enemies: pale dolls with BFS pathfinding, unkillable, catch = damage.
- Sanity meter: drains within 240px of a doll, regens otherwise;
  zero sanity = "nerves failed" game over.
- Flashlight: radial darkness gradient around player, tighter when
  sanity is low; red pulse vignette under 35 sanity.
