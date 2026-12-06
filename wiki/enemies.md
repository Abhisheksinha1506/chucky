# Enemies — the Dolls
- Unkillable chasers (hp 99) that repath via BFS every ~0.4–0.7s.
- Speed 62 px/s vs player 130 — outrunable in straight lines, deadly in
  corridors where BFS corners you.
- Catch radius ~20px: 12 HP damage + 15 sanity loss + knockback.
- Separation steering keeps them from stacking.
