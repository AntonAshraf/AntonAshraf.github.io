import { stage, loop, auto, box, C, clamp, all, bind, calm } from './kit.js';

const TARGETS = [
  ['Egypt', .2, .24, ['#c8102e', '#f1f8f8', '#101820'], 0], ['France', .78, .2, ['#0b4ea2', '#f1f8f8', '#d8372b'], 1], ['Italy', .55, .5, ['#1f8a4c', '#f1f8f8', '#d8372b'], 1],
  ['Germany', .27, .74, ['#101820', '#d8372b', '#ffc93c'], 0], ['Japan', .86, .74, ['#f1f8f8', '#f1f8f8', '#f1f8f8'], 2]
];
export function mount(el) {
  const q = bind(el), s = stage(q.stage, w => w < 560 ? [560, 430] : [820, 540]), { c } = s, f = stage(q.feed, () => [320, 210]);
  const cover = document.createElement('canvas'), cc = cover.getContext('2d'); let land, bare;
  let pos, ang, route, trail, found, flying, home, t = 0;
  const say = m => { q.status.textContent = m; };
  const reset = keep => {
    home = [s.W * .08, s.H * .9]; pos = [...home]; ang = -1; route = []; trail = []; found = new Map(); flying = false;
    cover.width = s.W; cover.height = s.H; cc.fillStyle = 'rgb(5 34 43/.74)'; cc.fillRect(0, 0, s.W, s.H); list();
    if (!keep) say('Click the map to add a waypoint');
  };
  function paintLand() {
    land = document.createElement('canvas'); land.width = s.W * 2; land.height = s.H * 2; const g = land.getContext('2d'); g.scale(2, 2);
    g.fillStyle = '#c98a55'; g.fillRect(0, 0, s.W, s.H);
    // dunes, a runway, scrub
    for (let y = -30; y < s.H + 40; y += 17) { g.strokeStyle = y % 34 ? 'rgb(120 66 34/.2)' : 'rgb(255 214 170/.3)'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= s.W; x += 12) g.lineTo(x, y + Math.sin(x * .013 + y * .02) * 19 + Math.sin(x * .031 + y) * 5); g.stroke(); }
    g.save(); g.translate(s.W * .08, s.H * .9); g.rotate(-.5); g.fillStyle = '#7d6250'; g.fillRect(-34, -13, 180, 26); g.strokeStyle = '#f1e5d6'; g.setLineDash([12, 9]); g.lineWidth = 2; g.beginPath(); g.moveTo(-26, 0); g.lineTo(138, 0); g.stroke(); g.restore();
    for (let i = 0; i < 44; i++) { const x = (i * 197.3) % s.W, y = (i * 113.7) % s.H; g.fillStyle = i % 3 ? '#8b6f3d' : '#6f7a45'; g.beginPath(); g.arc(x, y, 2 + i % 4, 0, 7); g.arc(x + 4, y + 2, 2 + i % 3, 0, 7); g.fill(); }
    bare = document.createElement('canvas'); bare.width = land.width; bare.height = land.height; bare.getContext('2d').drawImage(land, 0, 0);
    TARGETS.forEach(([, x, y, k, m]) => {
      g.save(); g.translate(x * s.W, y * s.H); g.fillStyle = 'rgb(60 30 14/.35)'; g.fillRect(-20, -12, 44, 29);
      if (m === 1) k.forEach((a, i) => { g.fillStyle = a; g.fillRect(-22 + i * 14.67, -15, 14.7, 29); }); else k.forEach((a, i) => { g.fillStyle = a; g.fillRect(-22, -15 + i * 9.67, 44, 9.7); });
      if (m === 2) { g.fillStyle = '#c8102e'; g.beginPath(); g.arc(0, -.5, 8.5, 0, 7); g.fill(); } g.restore();
    });
  }
  const list = () => {
    q.list.innerHTML = TARGETS.map(([n], i) => found.has(i) ? `<li><span>${n}</span><span>identified</span></li>` : '<li data-off><span>Unknown target</span><span>not seen yet</span></li>').join('');
  };
  const survey = () => { const r = [], n = 4; for (let i = 0; i < n; i++) { const y = s.H * (.8 - i * .18), a = [s.W * .1, y], b = [s.W * .93, y]; r.push(...(i % 2 ? [b, a] : [a, b])); } return r; };
  q.stage.addEventListener('click', e => { route.push(s.at(e)); flying = true; say(`Waypoint ${route.length} set. Flying.`); });
  q.survey.onclick = () => { reset(true); route = survey(); flying = true; say('Flying a survey pattern over the field'); };
  q.clear.onclick = () => { reset(); draw(); };

  function step(dt) {
    t += dt; if (!flying) return;
    const goal = route[0] || home, dx = goal[0] - pos[0], dy = goal[1] - pos[1], d = Math.hypot(dx, dy);
    let da = Math.atan2(dy, dx) - ang; da = Math.atan2(Math.sin(da), Math.cos(da));
    ang += clamp(da, -1, 1) * Math.min(1, Math.abs(da)) ** .3 * (d < 95 ? 5 : 2.83) * dt;
    const v = 170; pos[0] += Math.cos(ang) * v * dt; pos[1] += Math.sin(ang) * v * dt;
    if (d < 22) { if (route.length) { route.shift(); if (!route.length) say(found.size === TARGETS.length ? 'All five targets identified. Heading home.' : `Route finished with ${found.size} of 5 found. Click to add more.`); } else { flying = false; pos = [...home]; } }
    trail.push([...pos]); if (trail.length > 900) trail.shift();
    const R = 62; cc.globalCompositeOperation = 'destination-out'; const g = cc.createRadialGradient(...pos, R * .55, ...pos, R); g.addColorStop(0, 'rgb(0 0 0/.35)'); g.addColorStop(1, 'transparent'); cc.fillStyle = g; cc.beginPath(); cc.arc(...pos, R, 0, 7); cc.fill(); cc.globalCompositeOperation = 'source-over';
    TARGETS.forEach(([n, x, y], i) => { if (!found.has(i) && Math.hypot(x * s.W - pos[0], y * s.H - pos[1]) < 60) { found.set(i, t); list(); say(`Target identified: ${n}. ${found.size} of 5 found.`); } });
  }
  const craft = (g, k = 1) => { g.save(); g.scale(k, k); g.fillStyle = 'rgb(20 10 4/.3)'; g.fillRect(-2, -20, 10, 58); g.fillStyle = '#fff'; g.fillRect(-26, -4, 46, 8); g.fillRect(-1, -32, 11, 64); g.fillRect(-28, -11, 8, 22); g.fillStyle = '#2f6d9e'; g.fillRect(-1, -24, 11, 11); g.fillRect(-1, 13, 11, 11); g.fillStyle = C.hot; g.fillRect(18, -3, 5, 6); g.restore(); };
  function draw() {
    const { W, H, u } = s; if (!land) return;
    c.drawImage(bare, 0, 0, W, H);
    found.forEach((at, i) => { const X = TARGETS[i][1] * W - 24, Y = TARGETS[i][2] * H - 17; c.drawImage(land, X * 2, Y * 2, 96, 68, X, Y, 48, 34); });
    c.drawImage(cover, 0, 0, W, H);
    c.strokeStyle = 'rgb(241 248 248/.55)'; c.lineWidth = 2; c.beginPath(); trail.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke();
    if (route.length) { c.setLineDash([3, 8]); c.lineCap = 'round'; c.strokeStyle = C.hot; c.lineWidth = 3.5; c.beginPath(); c.moveTo(...pos); route.forEach(p => c.lineTo(...p)); c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; }
    route.forEach((p, i) => { c.fillStyle = C.hot; c.beginPath(); c.arc(...p, 10 * u, 0, 7); c.fill(); c.fillStyle = C.ink; s.font(12, 750); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, p[0], p[1] + 1); });
    found.forEach((at, i) => { const [n, x, y] = TARGETS[i]; box(s, x * W - 28, y * H - 21, 56, 41, n, (t - at) * 2.2); });
    c.save(); c.translate(...pos); c.rotate(ang); c.strokeStyle = 'rgb(255 255 255/.8)'; c.lineWidth = 1.5; c.strokeRect(-46, -32, 92, 64); craft(c); c.restore();
    // what the camera sees, turned to the direction of flight
    const g = f.c; g.fillStyle = C.dark; g.fillRect(0, 0, 320, 210); g.save(); g.translate(160, 105); g.scale(3.3, 3.3); g.rotate(-ang - Math.PI / 2); g.translate(-pos[0], -pos[1]); g.drawImage(land, 0, 0, W, H); g.restore();
    TARGETS.forEach(([n, x, y], i) => { const a = -ang - Math.PI / 2, dx = x * W - pos[0], dy = y * H - pos[1], X = 160 + (dx * Math.cos(a) - dy * Math.sin(a)) * 3.3, Y = 105 + (dx * Math.sin(a) + dy * Math.cos(a)) * 3.3; if (found.has(i) && Math.abs(X - 160) < 190 && Math.abs(Y - 105) < 140) box(f, X - 82, Y - 82, 164, 164, n, (t - found.get(i)) * 2.2); });
  }
  s.onfit = () => { paintLand(); reset(); }; paintLand(); reset();
  loop(el, dt => { step(dt); draw(); }); s.start(draw); f.start(() => {});
  auto(el, async hold => { await hold(700); q.survey.onclick(); while (route.length) await hold(200); await hold(3200); }, () => say(`${found.size} of 5 found so far. Click the map to add a waypoint.`));
}
