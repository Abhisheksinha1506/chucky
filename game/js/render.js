'use strict';
// Chucky tribute — dark maze renderer with flashlight.
const RENDER = (() => {
  const VW = 840, VH = 600;
  function draw(ctx, s) {
    const T = DATA.tile;
    ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, VW, VH);
    if (s.phase === 'title') return drawTitle(ctx, s);
    if (s.phase === 'over' || s.phase === 'win' || s.phase === 'levelclear') return drawEnd(ctx, s);
    ctx.save();
    if (s.shake > 0) ctx.translate((Math.random() - 0.5) * s.shake * 16, (Math.random() - 0.5) * s.shake * 16);
    // walls
    for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) {
      if (s.grid[y][x] === '#') {
        ctx.fillStyle = '#1c2030'; ctx.fillRect(x * T, y * T, T, T);
        ctx.strokeStyle = '#2e3550'; ctx.strokeRect(x * T + 0.5, y * T + 0.5, T - 1, T - 1);
      } else {
        ctx.fillStyle = ((x + y) % 2) ? '#0b0e18' : '#0d111d'; ctx.fillRect(x * T, y * T, T, T);
      }
    }
    // door
    if (s.door) {
      ctx.fillStyle = s.door.open ? '#ffd54f' : '#5d4037';
      ctx.fillRect(s.door.x - 16, s.door.y - 20, 32, 40);
      ctx.fillStyle = '#000'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
      ctx.fillText(s.door.open ? 'EXIT' : 'LOCK', s.door.x, s.door.y + 4);
    }
    // fuses
    for (const f of s.fuses) {
      if (f.got) continue;
      const pu = 1 + Math.sin(s.time * 5 + f.x) * 0.2;
      ctx.fillStyle = '#ffd54f'; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-5 * pu, -5 * pu, 10 * pu, 10 * pu); ctx.restore();
    }
    // dolls — pale creepy figures
    for (const d of s.dolls) {
      ctx.fillStyle = d.hitT > 0 ? '#fff' : '#cfd8dc';
      ctx.beginPath(); ctx.arc(d.x, d.y - 6, 10, 0, 7); ctx.fill();
      ctx.fillStyle = '#ef9a9a';
      ctx.beginPath(); ctx.arc(d.x - 3.5, d.y - 8, 1.6, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(d.x + 3.5, d.y - 8, 1.6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(d.x, d.y + 4); ctx.lineTo(d.x, d.y + 16); ctx.stroke();
    }
    // particles
    for (const pt of s.parts) { ctx.globalAlpha = Math.min(1, pt.t * 2); ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
    // flashlight darkness overlay with radial hole
    const p = s.p;
    const darkness = ctx.createRadialGradient(p.x, p.y, 40, p.x, p.y, 190);
    const dim = Math.max(0.45, 1 - (p.sanity / p.maxSanity) * 0.35);
    darkness.addColorStop(0, 'rgba(0,0,0,0)');
    darkness.addColorStop(1, `rgba(0,0,0,${dim})`);
    ctx.fillStyle = darkness; ctx.fillRect(0, 0, VW, VH);
    // sanity vignette pulse when low
    if (p.sanity < 35) {
      ctx.strokeStyle = `rgba(239,83,80,${0.4 + Math.sin(s.time * 6) * 0.2})`; ctx.lineWidth = 10;
      ctx.strokeRect(0, 0, VW, VH);
    }
    // player
    ctx.fillStyle = p.hurtT > 0 && ((p.hurtT * 12) | 0) % 2 ? '#fff' : '#90caf9';
    ctx.beginPath(); ctx.arc(p.x, p.y, DATA.player.radius, 0, 7); ctx.fill();
    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, 0, VW, 46);
    ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
    ctx.fillStyle = '#ef9a9a'; ctx.fillText(DATA.levels[s.level].name.toUpperCase(), 12, 20);
    ctx.fillStyle = '#ffd54f'; ctx.fillText(`FUSES ${s.fuses.filter(f => f.got).length}/${s.fuses.length}`, 12, 38);
    bar(ctx, VW - 210, 12, 180, 12, p.hp / p.maxHp, '#ef5350');
    bar(ctx, VW - 210, 30, 180, 10, p.sanity / p.maxSanity, '#7e57c2');
    if (s.msgT > 0) { ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center'; ctx.fillText(s.msg, VW / 2, VH - 12); }
    if (s.phase === 'levelclear') { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, VW, VH); ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 30px monospace'; ctx.textAlign = 'center'; ctx.fillText('YOU ESCAPED!', VW / 2, VH / 2); }
  }
  function bar(ctx, x, y, w, h, f, c) { ctx.fillStyle = '#000'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.fillStyle = c; ctx.fillRect(x, y, w * Math.max(0, f), h); }
  function drawTitle(ctx, s) {
    ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ef9a9a'; ctx.font = 'bold 52px monospace';
    ctx.fillText('CHUCKY', VW / 2, VH / 2 - 80);
    ctx.fillStyle = '#78909c'; ctx.font = '14px monospace';
    ctx.fillText('original-Xbox tribute — Vicious Cycle Software engine build', VW / 2, VH / 2 - 54);
    ctx.fillStyle = '#bbb'; ctx.font = '15px monospace';
    ctx.fillText('WASD/ARROWS move · collect all fuses · reach the exit', VW / 2, VH / 2 - 14);
    ctx.fillText('dolls hunt you — watch your SANITY (purple bar)', VW / 2, VH / 2 + 12);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 18px monospace';
    ctx.fillText('— PRESS ENTER —', VW / 2, VH / 2 + 66);
  }
  function drawEnd(ctx, s) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center';
    ctx.fillStyle = s.phase === 'win' ? '#ffd54f' : '#ef5350';
    ctx.font = 'bold 38px monospace';
    ctx.fillText(s.phase === 'win' ? 'YOU SURVIVED' : 'GAME OVER', VW / 2, VH / 2 - 20);
    ctx.fillStyle = '#fff'; ctx.font = '17px monospace';
    ctx.fillText(`SCORE ${s.score}`, VW / 2, VH / 2 + 18);
    ctx.fillText('ENTER — title', VW / 2, VH / 2 + 54);
  }
  return { draw, VW, VH };
})();
