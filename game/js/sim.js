'use strict';
// Chucky tribute — sim core. Top-down horror maze crawler.
const SIM = (() => {
  const T = DATA.tile;
  function create() {
    return { phase: 'title', level: 0, score: 0, time: 0,
      p: null, dolls: [], fuses: [], door: null, parts: [],
      msg: '', msgT: 0, shake: 0, overT: 0, repathT: 0 };
  }
  function toast(s, m) { s.msg = m; s.msgT = 1.6; }
  function parseMap(s, li) {
    const rows = DATA.levels[li].map;
    s.W = rows[0].length; s.H = rows.length;
    s.grid = rows.map(r => r.split(''));
    s.fuses = []; s.dolls = [];
    let spawn = null, door = null;
    for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) {
      const c = s.grid[y][x];
      if (c === 'P') spawn = { x: (x + 0.5) * T, y: (y + 0.5) * T };
      else if (c === 'D') door = { x: (x + 0.5) * T, y: (y + 0.5) * T, open: false };
      else if (c === 'F') s.fuses.push({ x: (x + 0.5) * T, y: (y + 0.5) * T, got: false });
      else if (c === 'E') s.dolls.push({ x: (x + 0.5) * T, y: (y + 0.5) * T, hp: 99, hitT: 0, path: null, pi: 0, repath: Math.random() });
    }
    s.door = door;
    // maps carry no F/D tiles — auto-place fuses & door on open floor
    const open = [];
    for (let y = 1; y < s.H - 1; y++) for (let x = 1; x < s.W - 1; x++)
      if (s.grid[y][x] === '.' && !(spawn && Math.abs(x * T - spawn.x) < 80 && Math.abs(y * T - spawn.y) < 80)) open.push({ x: (x + 0.5) * T, y: (y + 0.5) * T });
    for (let i = open.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [open[i], open[j]] = [open[j], open[i]]; }
    while (s.fuses.length < DATA.levels[li].fuses && open.length) { const c = open.pop(); s.fuses.push({ x: c.x, y: c.y, got: false }); }
    if (!s.door && open.length) { const c = open.pop(); s.door = { x: c.x, y: c.y, open: false }; }
    // add random extra dolls if needed
    while (s.dolls.length < DATA.levels[li].dolls) {
      const x = 1 + (Math.random() * (s.W - 2)) | 0, y = 1 + (Math.random() * (s.H - 2)) | 0;
      if (s.grid[y][x] === '.') s.dolls.push({ x: (x + 0.5) * T, y: (y + 0.5) * T, hp: 99, hitT: 0, path: null, pi: 0, repath: Math.random() });
    }
    s.p = { x: spawn.x, y: spawn.y, hp: DATA.player.hp, maxHp: DATA.player.hp,
      sanity: DATA.player.sanity, maxSanity: DATA.player.sanity, hurtT: 0, alive: true, moving: false };
    s.phase = 'play';
  }
  function start(s) { s.level = 0; s.score = 0; parseMap(s, 0); toast(s, DATA.levels[0].name.toUpperCase() + ' — find ' + DATA.levels[0].fuses + ' fuses'); }
  function tileAt(s, x, y) {
    const tx = Math.floor(x / T), ty = Math.floor(y / T);
    if (tx < 0 || ty < 0 || tx >= s.W || ty >= s.H) return '#';
    return s.grid[ty][tx];
  }
  function walkable(s, x, y) {
    const c = tileAt(s, x, y);
    return c !== '#' && !(c === 'D' && !s.door.open);
  }
  function moveCircle(s, e, dx, dy) {
    // axis-separated collision vs wall tiles
    const r = e.r || DATA.player.radius;
    if (walkable(s, e.x + dx + Math.sign(dx) * r, e.y - r * 0.5) && walkable(s, e.x + dx + Math.sign(dx) * r, e.y + r * 0.5)) e.x += dx;
    if (walkable(s, e.x - r * 0.5, e.y + dy + Math.sign(dy) * r) && walkable(s, e.x + r * 0.5, e.y + dy + Math.sign(dy) * r)) e.y += dy;
  }
  // BFS path on tile grid
  function bfs(s, sx, sy, tx, ty) {
    const W = s.W, H = s.H;
    const prev = new Int32Array(W * H).fill(-1);
    const q = [sy * W + sx]; prev[sy * W + sx] = sy * W + sx;
    const pass = (x, y) => { const c = s.grid[y][x]; return c !== '#' && !(c === 'D' && !s.door.open); };
    while (q.length) {
      const cur = q.shift(); const cx = cur % W, cy = (cur / W) | 0;
      if (cx === tx && cy === ty) break;
      for (const [nx, ny] of [[cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]]) {
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const ni = ny * W + nx;
        if (prev[ni] !== -1 || !pass(nx, ny)) continue;
        prev[ni] = cur; q.push(ni);
      }
    }
    const ti = ty * W + tx;
    if (prev[ti] === -1) return null;
    const path = [];
    let cur = ti;
    while (cur !== prev[cur]) { path.push({ x: (cur % W + 0.5) * T, y: (((cur / W) | 0) + 0.5) * T }); cur = prev[cur]; }
    path.reverse(); return path;
    function _unused() {}
  }
  function burst(s, x, y, color, n) {
    for (let i = 0; i < n; i++) s.parts.push({ x, y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, t: 0.4, color, r: 2 + Math.random() * 2 });
  }
  function hurtP(s, dmg, ex, ey) {
    const p = s.p;
    if (!p.alive || p.hurtT > 0) return;
    p.hp -= dmg; p.sanity = Math.max(0, p.sanity - 15); p.hurtT = 0.9; s.shake = 0.3;
    burst(s, p.x, p.y, '#ef5350', 10);
    if (ex !== undefined) { const d = Math.hypot(p.x - ex, p.y - ey) || 1; p.kx = (p.x - ex) / d * 200; p.ky = (p.y - ey) / d * 200; }
    if (p.hp <= 0) { p.hp = 0; p.alive = false; s.phase = 'over'; s.overT = 0; toast(s, 'IT GOT YOU'); }
    else if (p.sanity <= 0) { p.sanity = 0; p.alive = false; s.phase = 'over'; s.overT = 0; toast(s, 'YOUR NERVES FAILED'); }
  }
  function step(s, inp, dt) {
    s.time += dt;
    if (s.msgT > 0) s.msgT -= dt;
    if (s.shake > 0) s.shake -= dt;
    for (const pt of s.parts) pt.t -= dt;
    for (let i = s.parts.length - 1; i >= 0; i--) { const pt = s.parts[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; if (pt.t <= 0) s.parts.splice(i, 1); }
    if (s.phase === 'over') { s.overT += dt; return; }
    if (s.phase === 'levelclear') { s.overT += dt; if (s.overT > 2.0) { if (s.level + 1 >= DATA.levels.length) { s.phase = 'win'; s.overT = 0; } else { s.level++; parseMap(s, s.level); toast(s, DATA.levels[s.level].name.toUpperCase()); } } return; }
    if (s.phase !== 'play') return;
    const p = s.p;
    if (p.hurtT > 0) p.hurtT -= dt;
    const mx = (inp.r ? 1 : 0) - (inp.l ? 1 : 0), my = (inp.d ? 1 : 0) - (inp.u ? 1 : 0);
    const ml = Math.hypot(mx, my) || 1;
    p.moving = !!(mx || my);
    moveCircle(s, p, mx / ml * DATA.player.speed * dt + (p.kx || 0) * dt, my / ml * DATA.player.speed * dt + (p.ky || 0) * dt);
    p.kx = (p.kx || 0) * (1 - dt * 6); p.ky = (p.ky || 0) * (1 - dt * 6);
    // fuses
    for (const f of s.fuses) {
      if (!f.got && Math.hypot(f.x - p.x, f.y - p.y) < DATA.player.radius + 12) {
        f.got = true; s.score += 150; burst(s, f.x, f.y, '#ffd54f', 12);
        toast(s, `FUSE ${s.fuses.filter(x => x.got).length}/${s.fuses.length}`);
        if (s.fuses.every(x => x.got)) { s.door.open = true; toast(s, 'THE DOOR IS OPEN — RUN!'); }
      }
    }
    // door exit
    if (s.door.open && Math.hypot(p.x - s.door.x, p.y - s.door.y) < 26) {
      s.score += 400; s.phase = 'levelclear'; s.overT = 0;
    }
    // sanity: drains near dolls, regens otherwise
    let nearest = 1e9;
    for (const d of s.dolls) nearest = Math.min(nearest, Math.hypot(d.x - p.x, d.y - p.y));
    if (nearest < 240) p.sanity = Math.max(0, p.sanity - DATA.sanity.drainNear * dt);
    else p.sanity = Math.min(p.maxSanity, p.sanity + DATA.sanity.regen * dt);
    // dolls: repath + follow
    s.repathT -= dt;
    for (const d of s.dolls) {
      if (d.hitT > 0) d.hitT -= dt;
      d.repath -= dt;
      if (d.repath <= 0 || !d.path || d.pi >= d.path.length) {
        d.repath = 0.4 + Math.random() * 0.3;
        const stx = Math.floor(d.x / T), sty = Math.floor(d.y / T);
        const ttx = Math.floor(p.x / T), tty = Math.floor(p.y / T);
        d.path = bfs(s, stx, sty, ttx, tty); d.pi = 0;
      }
      if (d.path && d.pi < d.path.length) {
        const t = d.path[d.pi];
        const dx = t.x - d.x, dy = t.y - d.y, dd = Math.hypot(dx, dy);
        if (dd < 6) d.pi++;
        else { const sp = DATA.doll.speed; moveCircle(s, d, dx / dd * sp * dt, dy / dd * sp * dt); }
      } else {
        // no path (door shut?) — wander
        const a = s.time * 0.7 + d.x;
        moveCircle(s, d, Math.cos(a) * DATA.doll.speed * 0.4 * dt, Math.sin(a) * DATA.doll.speed * 0.4 * dt);
      }
      // separation between dolls
      for (const o of s.dolls) {
        if (o === d) continue;
        const ox = d.x - o.x, oy = d.y - o.y, od = Math.hypot(ox, oy), min = 24;
        if (od > 0.01 && od < min) { d.x += ox / od * (min - od) * 0.3; d.y += oy / od * (min - od) * 0.3; }
      }
      // catch player
      if (p.alive && Math.hypot(d.x - p.x, d.y - p.y) < DATA.doll.hp * 0 + 20) hurtP(s, DATA.doll.dmg, d.x, d.y);
    }
    // sanity zero check handled in hurtP only on hit; also direct:
    if (p.alive && p.sanity <= 0) { p.alive = false; s.phase = 'over'; s.overT = 0; toast(s, 'YOUR NERVES FAILED'); }
  }
  return { create, start, step, tileAt, walkable };
})();
if (typeof module !== 'undefined') module.exports = SIM;
