// Controller settings are the ones in the project's Arduino sketch:
// P 2.05, I 0, D 0.85, target 15 cm, output -60..80 around a level servo angle of 102 degrees.
import { stage, loop, auto, C, clamp, all, bind, calm } from './kit.js';

const LEN = 30, LEVEL = 102, RATIO = .16, G = 700, TICK = .14;
export function mount(el) {
  const q = bind(el), s = stage(q.stage, w => w < 560 ? [600, 440] : [860, 560]), { c } = s;
  let x = 24, v = 0, out = 0, servo = 0, sum = 0, was = 24, clock = 0, t = 0, trace = [], drag = null, calmFor = 0, told = '';
  const get = k => +q[k].value, say = m => { if (m !== told) q.status.textContent = told = m; };
  const show = () => { q.pout.textContent = get('p').toFixed(2); q.iout.textContent = get('i').toFixed(2); q.dout.textContent = get('d').toFixed(2); q.goalout.textContent = get('goal') + ' cm'; };
  const gains = (p, i, d) => { q.p.value = p; q.i.value = i; q.d.value = d; sum = 0; show(); };

  function control() {
    const e = get('goal') - x, d = (x - was) / .1; was = x; sum = clamp(sum + get('i') * e * .1, -60, 80); out = clamp(get('p') * e + sum - get('d') * d, -60, 80);
    calmFor = Math.abs(e) < .8 && Math.abs(v) < 1.5 ? calmFor + TICK : 0;
    say(calmFor > 1 ? 'Balanced on the target' : x < 1.4 || x > LEN - 1.4 ? 'The ball hit the end of the beam' : get('d') < .15 ? 'Without D, nothing slows the ball down' : 'Correcting');
  }
  function step(dt) {
    for (let n = 0; n < 4; n++) {
      const h = dt / 4; clock += h; t += h; if (clock > TICK) { clock -= TICK; if (drag !== 'ball') control(); }
      servo += clamp(out - servo, -300 * h, 300 * h);
      if (drag !== 'ball') { v += (G * Math.sin(servo * RATIO * Math.PI / 180) - v * .12) * h; x += v * h; if (x < 1.2) { x = 1.2; v = Math.abs(v) * .3; } if (x > LEN - 1.2) { x = LEN - 1.2; v = -Math.abs(v) * .3; } }
    }
    trace.push([t, x, get('goal')]); while (trace.length && trace[0][0] < t - 10) trace.shift();
  }
  const geo = () => { const { W, H } = s, w = Math.min(W - 120, 620); return { w, x0: (W - w) / 2, y: H * .3, k: w / LEN }; };
  function draw() {
    const { W, H, u } = s, { w, x0, y, k } = geo(), a = -servo * RATIO * Math.PI / 180 * -1; c.fillStyle = C.deep; c.fillRect(0, 0, W, H);
    // base and pivot on the right, servo linkage on the left
    const px = x0 + w * .82, fy = H * .55; c.fillStyle = C.field; c.fillRect(0, fy, W, H - fy); c.fillStyle = '#c99a63'; c.fillRect(px - 9, y + 16, 18, fy - y - 16);
    const la = [x0 + w * .1 - px, 12], L = [px + la[0] * Math.cos(a) - la[1] * Math.sin(a), y + 12 + la[0] * Math.sin(a) + la[1] * Math.cos(a)], sx = x0 + w * .1 + 26, sy = fy - 34, arm = Math.PI + (servo * .7) * Math.PI / 180, e = [sx + Math.cos(arm) * 34, sy + Math.sin(arm) * 34];
    c.fillStyle = '#2f6d9e'; c.fillRect(sx - 22, sy - 15, 62, 34); c.strokeStyle = C.white; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(...e); c.stroke(); c.strokeStyle = C.teal; c.lineWidth = 5; c.beginPath(); c.moveTo(...e); c.lineTo(...L); c.stroke();
    c.save(); c.translate(px, y + 12); c.rotate(a); c.translate(-px, -y - 12);
    c.fillStyle = '#c99a63'; c.fillRect(x0 - 26, y, w + 52, 15); c.fillStyle = '#a87a48'; c.fillRect(x0 - 26, y + 11, w + 52, 4);
    // sensor at the zero end, echo, target, ball
    c.fillStyle = '#2f6d9e'; c.fillRect(x0 - 30, y - 42, 15, 42); c.fillStyle = '#d8e8ea'; c.fillRect(x0 - 15, y - 37, 9, 14); c.fillRect(x0 - 15, y - 19, 9, 14);
    const bx = x0 + x * k, r = 19; if (!calm) for (let i = 0; i < 3; i++) { const p = ((t * 1.7 + i / 3) % 1), X = x0 + p * (bx - x0 - r); if (bx - x0 > 40) { c.strokeStyle = `rgb(143 199 204/${.7 * (1 - p)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(X - 14, y - 21, 17, -.75, .75); c.stroke(); } }
    const gx = x0 + get('goal') * k; c.strokeStyle = C.duck; c.lineWidth = 3; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(gx, y - 58); c.lineTo(gx, y); c.stroke(); c.setLineDash([]); c.fillStyle = C.duck; c.beginPath(); c.moveTo(gx - 9, y - 71); c.lineTo(gx + 9, y - 71); c.lineTo(gx, y - 56); c.fill();
    c.fillStyle = C.white; c.beginPath(); c.arc(bx, y - r, r, 0, 7); c.fill(); c.strokeStyle = C.hot; c.lineWidth = 4; c.beginPath(); c.arc(bx, y - r, r - 6, bx / r, bx / r + 2.2); c.stroke(); c.restore();
    s.font(14, 600); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = C.teal; c.fillText(`servo ${Math.round(LEVEL + servo)}°`, sx + 50, sy + 3);
    // last ten seconds
    const top = H * .61, bot = H - 26, l = 54 * u, R = W - 20, Y = q => bot - q / LEN * (bot - top), X = q => R - (t - q) / 10 * (R - l);
    c.lineWidth = 1; c.textAlign = 'right'; [0, 15, 30].forEach(g => { c.strokeStyle = C.line; c.beginPath(); c.moveTo(l, Y(g)); c.lineTo(R, Y(g)); c.stroke(); c.fillStyle = C.teal; s.font(13, 500); c.fillText(g + ' cm', l - 8, Y(g)); });
    [[2, C.duck, 2.5], [1, C.hot, 4]].forEach(([i, col, lw]) => { c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath(); trace.forEach((p, n) => n ? c.lineTo(X(p[0]), Y(p[i])) : c.moveTo(X(p[0]), Y(p[i]))); c.stroke(); });
    if (trace.length) { c.fillStyle = C.hot; c.beginPath(); c.arc(R, Y(x), 6, 0, 7); c.fill(); }
  }
  const toX = e => { const { x0, k } = geo(); return clamp((s.at(e)[0] - x0) / k, 1.2, LEN - 1.2); };
  q.stage.onpointerdown = e => { const [, my] = s.at(e), p = toX(e); if (my > s.H * .5) return; drag = my < s.H * .3 - 50 ? 'goal' : 'ball'; q.stage.setPointerCapture(e.pointerId); if (drag === 'ball') { x = p; v = 0; } else { q.goal.value = p; show(); } };
  q.stage.onpointermove = e => { if (!drag) return; if (drag === 'ball') { x = toX(e); v = 0; was = x; } else { q.goal.value = toX(e); show(); } }; q.stage.onpointerup = q.stage.onpointercancel = () => { drag = null; };
  ['p', 'i', 'd', 'goal'].forEach(k => { q[k].oninput = () => { if (k === 'i') sum = 0; show(); }; });
  q.preset.onclick = () => { gains(2.05, 0, .85); q.goal.value = 15; show(); }; q.ponly.onclick = () => { gains(2.05, 0, 0); x = clamp(x + 6, 2, 28); }; q.push.onclick = () => { v += x > 15 ? -34 : 34; };
  show(); loop(el, dt => { step(dt); draw(); }); s.start(draw);
  const aim = v => { q.goal.value = v; show(); };
  auto(el, async hold => {
    q.preset.onclick(); await hold(3600); q.push.onclick(); await hold(3800); aim(22); await hold(3600); aim(9); await hold(3600); aim(15); await hold(2600); q.ponly.onclick(); await hold(5200);
  }, () => q.preset.onclick());
}
