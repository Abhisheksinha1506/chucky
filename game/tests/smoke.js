'use strict';
const path = require('path');
global.DATA = require(path.join(__dirname, '..', 'js', 'data.js'));
const SIM = require(path.join(__dirname, '..', 'js', 'sim.js'));
let pass = 0, fail = 0;
const ok = (c, n) => { if (c) { pass++; } else { fail++; console.log('FAIL:', n); } };
const IDLE = {};
function run(s, raw, secs) { const n = Math.round(secs / 0.016); for (let i = 0; i < n; i++) SIM.step(s, raw, 0.016); }

ok(DATA.levels.length === 2, '2 levels');
ok(DATA.levels.every(l => l.map.length === 15), 'maps 15 rows');

const s = SIM.create();
ok(s.phase === 'title', 'title');
SIM.start(s);
ok(s.phase === 'play' && s.p.alive, 'play');
ok(s.fuses.length === DATA.levels[0].fuses, 'fuses placed: ' + s.fuses.length);
ok(s.dolls.length >= DATA.levels[0].dolls, 'dolls spawned: ' + s.dolls.length);
ok(s.door, 'door exists');

// grid sanity: all rows same width
ok(s.grid.every(r => r.length === s.W), 'uniform grid ' + s.W + 'x' + s.H);

// movement & wall collision
const x0 = s.p.x, y0 = s.p.y;
run(s, { r: true, d: true }, 0.5);
ok(s.p.x !== x0 || s.p.y !== y0, 'player moves');
// teleport into wall attempt: place at wall and push — verify can't pass
const wallTile = (() => { for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) if (s.grid[y][x] === '#') return { x: (x + 0.5) * DATA.tile, y: (y + 0.5) * DATA.tile }; })();
s.p.x = wallTile.x - 30; s.p.y = wallTile.y; s.p.kx = 0; s.p.ky = 0;
run(s, { r: true }, 0.5);
ok(s.p.x < wallTile.x - DATA.tile * 0.4 || s.tileAt(s.p.x, s.p.y) !== '#', 'wall blocks');

// fuse collection: teleport to each fuse
for (const f of s.fuses) { s.p.x = f.x; s.p.y = f.y; SIM.step(s, {}, 0.016); }
ok(s.fuses.every(f => f.got), 'all fuses collected');
ok(s.door.open, 'door opens after fuses');

// reach door -> levelclear
s.p.x = s.door.x; s.p.y = s.door.y;
SIM.step(s, {}, 0.016);
ok(s.phase === 'levelclear', 'door -> levelclear');

// advance to level 2
run(s, {}, 2.5);
ok(s.phase === 'play' && s.level === 1, 'level 2 starts');

// doll chase: doll should path toward player over time
const d0 = s.dolls[0];
const dist0 = Math.hypot(d0.x - s.p.x, d0.y - s.p.y);
// teleport doll far, player stationary; step 3s
s.p.x = 5 * DATA.tile; s.p.y = 5 * DATA.tile;
let best = dist0;
for (let i = 0; i < 200; i++) { SIM.step(s, {}, 0.016); best = Math.min(best, Math.hypot(s.dolls[0].x - s.p.x, s.dolls[0].y - s.p.y)); }
ok(best < dist0 - 40 || s.dolls[0].path, 'doll paths toward player');

// doll catch hurts
s.p.hurtT = 0; s.p.hp = 100; s.p.sanity = 100;
s.dolls[0].x = s.p.x + 5; s.dolls[0].y = s.p.y;
const php = s.p.hp;
run(s, {}, 0.3);
ok(s.p.hp < php || s.phase === 'over', 'doll catches player');

// sanity drains near doll
s.p.sanity = 100; s.p.hp = 9999; s.p.maxHp = 9999; s.p.hurtT = 5;
s.dolls.forEach(d => { d.x = s.p.x + 30; d.y = s.p.y; });
const san0 = s.p.sanity;
run(s, {}, 1.0);
ok(s.p.sanity < san0, 'sanity drains near dolls');

// win path: speedrun both levels
const s2 = SIM.create(); SIM.start(s2);
s2.p.hp = 9999; s2.p.maxHp = 9999; s2.p.sanity = 9999; s2.p.maxSanity = 9999;
let g = 0;
while (!['win', 'over'].includes(s2.phase) && g++ < 120000) {
  // grab fuses & exit instantly each frame
  for (const f of s2.fuses) if (!f.got) { s2.p.x = f.x; s2.p.y = f.y; }
  if (s2.door && s2.door.open) { s2.p.x = s2.door.x; s2.p.y = s2.door.y; }
  SIM.step(s2, {}, 0.016);
}
ok(s2.phase === 'win', 'win path: ' + s2.phase + ' lvl' + s2.level);

// death path
const s3 = SIM.create(); SIM.start(s3);
s3.p.hp = 5; s3.p.sanity = 100; s3.p.hurtT = 0;
s3.dolls[0].x = s3.p.x; s3.dolls[0].y = s3.p.y;
run(s3, {}, 0.5);
ok(s3.phase === 'over', 'death -> game over');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
