import { stage, loop, C, clamp, lerp, all, bind, calm, auto } from './kit.js';

const FW = 1000, FH = 600;
export function mount(el) {
  const q = bind(el), s = stage(q.stage, w => w < 560 ? [620, 400] : [860, 540]), { c } = s;
  const feeds = all(el, '[data-feed]').map(cv => ({ s: stage(cv, () => [320, 180]), way: cv.dataset.feed }));
  let x = 430, y = 270, vx = 0, vy = 0, tx = 430, ty = 270, t = 0, last = -1, log = [{ t: 0, x, y }], shown = log[0], idle = 0, packets = [];
  const keys = new Set(), say = m => { q.status.textContent = m; };

  const water = c.createLinearGradient(0, 0, 0, FH); [[0, '#2f97a3'], [.35, '#14596a'], [1, '#062833']].forEach(a => water.addColorStop(...a));
  const bed = X => 520 + Math.sin(X * .011) * 16 + Math.sin(X * .037) * 6;
  function world(g) {
    g.fillStyle = water; g.fillRect(-400, 0, FW + 800, FH + 200); g.fillStyle = '#cfe9ea'; g.fillRect(-400, -300, FW + 800, 334);
    g.fillStyle = 'rgb(200 240 240/.07)'; for (let i = 0; i < 6; i++) { g.beginPath(); const a = i * 190 - 60 + Math.sin(t * .3 + i) * 12; g.moveTo(a, 34); g.lineTo(a + 60, 34); g.lineTo(a - 60, 520); g.lineTo(a - 190, 520); g.fill(); }
    g.fillStyle = '#e8f6f6'; g.beginPath(); g.moveTo(-400, 34); for (let X = -400; X <= FW + 400; X += 20) g.lineTo(X, 34 + Math.sin(X * .03 + t * 1.6) * 3); g.lineTo(FW + 400, 28); g.lineTo(-400, 28); g.fill();
    // wreck
    g.save(); g.translate(770, 505); g.rotate(-.12); g.fillStyle = '#5b3a29'; g.beginPath(); g.moveTo(-150, -52); g.lineTo(140, -62); g.quadraticCurveTo(120, 22, 60, 30); g.lineTo(-110, 30); g.quadraticCurveTo(-145, 0, -150, -52); g.fill(); g.strokeStyle = '#3e261a'; g.lineWidth = 4; for (let i = -100; i < 120; i += 34) { g.beginPath(); g.moveTo(i, -52); g.lineTo(i * .8, 28); g.stroke(); } g.strokeStyle = '#5b3a29'; g.lineWidth = 9; g.beginPath(); g.moveTo(-20, -55); g.lineTo(-34, -158); g.stroke(); g.fillStyle = C.dark; [-88, -40, 52].forEach(a => { g.beginPath(); g.arc(a, -18, 10, 0, 7); g.fill(); }); g.restore();
    // seabed, rocks, plants, a pipe with a valve
    g.fillStyle = '#c08a5a'; g.beginPath(); g.moveTo(-400, 820); for (let X = -400; X <= FW + 400; X += 16) g.lineTo(X, bed(X)); g.lineTo(FW + 400, 820); g.fill(); g.fillStyle = 'rgb(6 40 51/.45)'; g.fill();
    [[120, 26], [168, 15], [560, 20], [960, 34]].forEach(([X, r]) => { g.fillStyle = '#28444b'; g.beginPath(); g.ellipse(X, bed(X), r * 1.5, r, 0, Math.PI, 0); g.fill(); });
    [60, 84, 230, 252, 610, 632, 930].forEach((X, i) => { g.strokeStyle = i % 2 ? '#3c8f6a' : '#2c7358'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, bed(X) + 4); g.quadraticCurveTo(X + Math.sin(t + i) * 9, bed(X) - 34, X + Math.sin(t * .9 + i) * 17, bed(X) - 62 - i * 3); g.stroke(); });
    g.fillStyle = C.duck; g.fillRect(330, bed(380) - 26, 130, 14); g.fillRect(350, bed(380) - 24, 9, 34); g.fillRect(432, bed(380) - 24, 9, 34); g.strokeStyle = C.hot; g.lineWidth = 6; g.beginPath(); g.arc(396, bed(380) - 38, 13, 0, 7); g.stroke();
    // fish
    for (let i = 0; i < 9; i++) { const d = i % 2 ? 1 : -1, X = ((i * 137 + t * (18 + i * 3) * d) % 1160 + 1160) % 1160 - 80, Y = 130 + (i * 71) % 330 + Math.sin(t + i) * 8; g.save(); g.translate(X, Y); g.scale(d, 1); g.fillStyle = i % 3 ? '#e9c46a' : '#f1f8f8'; g.beginPath(); g.ellipse(0, 0, 15, 7, 0, 0, 7); g.moveTo(-12, 0); g.lineTo(-23, -8); g.lineTo(-23, 8); g.fill(); g.fillStyle = C.dark; g.beginPath(); g.arc(8, -1.5, 1.8, 0, 7); g.fill(); g.restore(); }
  }
  const robot = (g, tilt) => {
    g.save(); g.rotate(tilt); const b = g.createLinearGradient(36, 0, 190, 0); b.addColorStop(0, 'rgb(255 240 200/.5)'); b.addColorStop(1, 'rgb(255 240 200/0)'); g.fillStyle = b; g.beginPath(); g.moveTo(38, 9); g.lineTo(195, -34); g.lineTo(195, 74); g.lineTo(38, 17); g.fill();
    g.fillStyle = C.dark; g.fillRect(-38, 0, 76, 25); g.fillStyle = C.hot; g.beginPath(); g.roundRect(-42, -22, 84, 23, 7); g.fill(); g.fillStyle = '#bfe9f0'; g.beginPath(); g.roundRect(-20, 4, 46, 13, 6); g.fill(); g.fillStyle = '#0f6b3c'; g.fillRect(-14, 9, 32, 4);
    g.fillStyle = '#fff6dd'; g.fillRect(35, 8, 6, 9); [[-30, 12], [32, 22]].forEach(([X, Y]) => { g.strokeStyle = C.teal; g.lineWidth = 3; g.beginPath(); g.arc(X, Y, 7, 0, 7); g.stroke(); }); g.fillRect(-4, 24, 8, 5); g.restore();
  };
  const view = () => { const k = Math.max(s.W / FW, s.H / FH); return [k, clamp(s.W / 2 - x * k, s.W - FW * k, 0), clamp(s.H / 2 - y * k, s.H - FH * k, 0)]; };

  function draw() {
    const [k, ox, oy] = view(), late = +q.delay.value / 1000; c.save(); c.translate(ox, oy); c.scale(k, k); world(c);
    // tether with video on its way up
    const A = [90, 30], B = [x - 8, y - 22], M = [lerp(A[0], B[0], .35), Math.max(A[1], B[1]) * .9 + 40], pt = u => [(1 - u) ** 2 * A[0] + 2 * u * (1 - u) * M[0] + u * u * B[0], (1 - u) ** 2 * A[1] + 2 * u * (1 - u) * M[1] + u * u * B[1]];
    c.strokeStyle = C.duck; c.lineWidth = 3.5; c.beginPath(); c.moveTo(...A); c.quadraticCurveTo(...M, ...B); c.stroke();
    packets.forEach(p => { const [X, Y] = pt(1 - p); c.fillStyle = C.hot; c.fillRect(X - 6, Y - 4, 12, 8); });
    c.fillStyle = C.field; c.fillRect(34, -14, 92, 46); c.fillStyle = C.hot; c.fillRect(34, 26, 92, 9);
    if (Math.hypot(shown.x - x, shown.y - y) > 14) { c.save(); c.translate(shown.x, shown.y); c.strokeStyle = C.white; c.lineWidth = 2; c.setLineDash([6, 6]); c.strokeRect(-44, -24, 88, 54); c.setLineDash([]); c.font = `600 ${15 * s.u / k}px Archivo, Arial`; c.fillStyle = C.white; c.textAlign = 'center'; c.fillText('what the pilot sees', 0, -34); c.restore(); }
    c.save(); c.translate(x, y); robot(c, clamp(vx * .0011, -.25, .25)); c.restore(); c.restore();
  }
  function screens() {
    feeds.forEach(({ s: f, way }) => {
      const g = f.c, z = way === 'down' ? 1.35 : 1.15, cx = shown.x + (way === 'front' ? 172 : way === 'back' ? -172 : 0), cy = shown.y + (way === 'down' ? 96 : 8);
      g.save(); g.beginPath(); g.rect(0, 0, 320, 180); g.clip(); g.translate(160 - cx * z, 90 - cy * z); g.scale(z, z); world(g); g.restore();
      const v = g.createRadialGradient(160, 90, 60, 160, 90, 190); v.addColorStop(0, 'transparent'); v.addColorStop(1, 'rgb(4 22 27/.75)'); g.fillStyle = v; g.fillRect(0, 0, 320, 180);
    });
  }
  function step(dt) {
    t += dt; idle += dt;
    const push = [(keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0)];
    if (push[0] || push[1]) { tx = x + push[0] * 130; ty = y + push[1] * 110; idle = 0; }
    if (idle > 4 && !calm && !touched) { tx = 430 + Math.sin(t * .35) * 250; ty = 300 + Math.sin(t * .5) * 90; }
    vx += ((tx - x) * 2.4 - vx * 2.2) * dt * 2; vy += ((ty - y) * 2.4 - vy * 2.2) * dt * 2; const sp = Math.hypot(vx, vy); if (sp > 240) { vx *= 240 / sp; vy *= 240 / sp; }
    x = clamp(x + vx * dt, 60, FW - 60); y = clamp(y + vy * dt, 80, bed(x) - 48);
    log.push({ t, x, y }); while (log.length > 400) log.shift();
    const late = +q.delay.value / 1000, fps = +q.fps.value;
    if (t - last >= 1 / fps) { last = t; shown = log.findLast(p => p.t <= t - late) || log[0]; screens(); packets.push(0); }
    packets = packets.map(p => p + dt / Math.max(.25, late)).filter(p => p < 1);
  }
  let touched = false, drag = false; const aim = e => { const [k, ox, oy] = view(), [a, b] = s.at(e); tx = clamp((a - ox) / k, 60, FW - 60); ty = clamp((b - oy) / k, 80, 500); touched = true; idle = 0; };
  q.stage.onpointerdown = e => { drag = true; q.stage.setPointerCapture(e.pointerId); aim(e); }; q.stage.onpointermove = e => { if (drag) aim(e); }; q.stage.onpointerup = q.stage.onpointercancel = () => { drag = false; };
  q.stage.onkeydown = e => { if (e.key.startsWith('Arrow')) { e.preventDefault(); keys.add(e.key); touched = true; } }; q.stage.onkeyup = e => keys.delete(e.key); q.stage.onblur = () => keys.clear();
  all(el, '[data-go]').forEach(b => b.onclick = () => { const [a, d] = b.dataset.go.split(',').map(Number); touched = true; tx = clamp(x + a * 170, 60, FW - 60); ty = clamp(y + d * 120, 80, 500); });
  const note = () => { q.delayout.textContent = q.delay.value + ' ms'; q.fpsout.textContent = q.fps.value + ' per second'; const d = +q.delay.value; say(d > 700 ? 'The robot has moved long before the pilot sees it.' : +q.fps.value < 8 ? 'The picture jumps, so small movements are hard to judge.' : d > 250 ? 'The pilot starts to overshoot.' : 'Smooth enough to steer by camera.'); };
  q.delay.oninput = q.fps.oninput = note; note(); screens();
  loop(el, dt => { step(dt); draw(); }); s.start(() => { draw(); screens(); }); feeds.forEach(f => f.s.start(screens));
  const set = (d, r) => { q.delay.value = d; q.fps.value = r; note(); };
  auto(el, async hold => {
    const to = async (a, b, ms) => { tx = a; ty = b; touched = true; await hold(ms); };
    set(120, 24); await to(250, 300, 2600); await to(640, 430, 3200); set(1000, 24); await to(900, 380, 3400); await to(520, 200, 3200); set(120, 5); await to(760, 420, 3400);
  }, () => set(120, 24));
}
