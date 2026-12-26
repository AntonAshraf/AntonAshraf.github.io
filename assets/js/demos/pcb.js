// Three circuits of the cart's board. Battery numbers come from battery_service.py: a 19.62k / 5.08k divider,
// a 10-bit converter at 3.3 V, and 9.0 to 12.6 V for 0 to 100 percent.
import { stage, loop, auto, box, C, clamp, lerp, all, bind, calm } from './kit.js';

const RATIO = (19620 + 5080) / 5080, AREA = { battery: [.6, .28, .27, .2, 'battery monitor'], light: [.66, .44, .33, .27, 'light driver'], weight: [.18, .33, .4, .5, 'load cells and HX711'] };
const EVENTS = { read: ['#3d8bff', 'Barcode read', [0, 0, 1]], add: ['#2fe37a', 'Item added', [0, 1, 0]], out: ['#ffd43b', 'Item removed', [1, 1, 0]], bad: ['#ff3b30', 'Not scanned', [1, 0, 0]] };

export async function mount(el) {
  const q = bind(el), s = stage(q.stage, w => w < 560 ? [600, 600] : [900, 540]), { c } = s, tabs = all(el, '[data-tab]'), events = all(el, '[data-event]'), photo = new Image();
  photo.src = el.dataset.photo; await photo.decode().catch(() => {});
  let tab = 'battery', volt = 12.4, ev = 'read', at = [.3, .35], want = [...at], t = 0, lock = 0, grab = false;
  const say = m => { if (q.status.textContent !== m) q.status.textContent = m; };
  const level = () => clamp((volt - 9) / 3.6 * 100, 0, 100), adc = () => Math.round(volt / RATIO / 3.3 * 1023);
  const cells = () => { const [x, y] = at, g = 1000; return [(1 - x) * (1 - y) * g, x * (1 - y) * g, (1 - x) * y * g, x * y * g]; };
  function show() {
    tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab)); events.forEach(b => b.setAttribute('aria-pressed', b.dataset.event === ev)); all(el, '[data-for]').forEach(b => { b.hidden = b.dataset.for !== tab; });
    q.volt.value = volt; q.voltout.textContent = volt.toFixed(1) + ' V';
    if (tab === 'battery') { const l = level(); say(l <= 5 ? 'At 5% the Raspberry Pi shuts itself down safely.' : l <= 10 ? 'At 10% a critical warning goes to the store.' : l <= 20 ? 'At 20% the cart asks for a charge.' : l < 30 ? 'Under 30% it checks every 2 minutes, averaging 20 readings.' : 'Healthy. Checked every 10 minutes.'); }
    else if (tab === 'light') say('A low pin leaves the transistor off, so 12 V opens the MOSFET and that color lights up.');
    else say('Move the box. Each corner feels a different share, but the four cells add up to the same weight.');
  }
  const go = n => { if (tab !== n) lock = 0; tab = n; show(); draw(); };
  tabs.forEach(b => { b.onclick = () => go(b.dataset.tab); }); events.forEach(b => { b.onclick = () => { ev = b.dataset.event; show(); draw(); }; });
  q.volt.oninput = () => { volt = +q.volt.value; show(); draw(); };

  // where the photo and the diagram go
  const parts = () => { const { W, H } = s; return W > 700 ? [[0, 0, W * .5, H], [W * .5, 0, W * .5, H]] : [[0, 0, W, H * .36], [0, H * .36, W, H * .64]]; };
  const plate = () => { const [, [x, y, w, h]] = parts(), k = Math.min(w * .62, h * .56); return [x + (w - k * 1.25) / 2, y + h * .1, k * 1.25, k]; };
  const txt = (m, x, y, px, col = C.white, w = 600, a = 'center') => { s.font(px, w); c.fillStyle = col; c.textAlign = a; c.textBaseline = 'middle'; c.fillText(m, x, y); };
  function step(x, y, w, h, top, big, on, col = C.hot) { c.fillStyle = on ? '#14505f' : '#0e4350'; c.fillRect(x, y, w, h); c.fillStyle = on ? col : '#24606e'; c.fillRect(x, y, 5, h); txt(top, x + 18, y + h * .5, 14, C.teal, 500, 'left'); txt(big, x + w - 14, y + h * .5, 18, C.white, 750, 'right'); }
  const wire = (x, y0, y1, col) => { c.strokeStyle = '#24606e'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); if (!calm) { const p = (t * 1.6) % 1; c.fillStyle = col; c.beginPath(); c.arc(x, lerp(y0, y1, p), 5, 0, 7); c.fill(); } };

  function draw() {
    const { W, H, u } = s, [[px, py, pw, ph], [x, y, w, h]] = parts(); c.fillStyle = C.field; c.fillRect(0, 0, W, H);
    // the real board, with the circuit in question marked
    c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip(); const A = AREA[tab], wide = W > 700;
    if (photo.naturalWidth) { const k = Math.max(pw / photo.naturalWidth, ph / photo.naturalHeight) * (wide ? 1 : 1.05), iw = photo.naturalWidth * k, ih = photo.naturalHeight * k, ox = clamp(px + pw / 2 - (A[0] + A[2] / 2) * iw, px + pw - iw, px), oy = clamp(py + ph / 2 - (A[1] + A[3] / 2) * ih, py + ph - ih, py); draw.x = draw.x === undefined ? ox : draw.x + (ox - draw.x) * .14; draw.y = draw.y === undefined ? oy : draw.y + (oy - draw.y) * .14; if (calm) { draw.x = ox; draw.y = oy; } c.drawImage(photo, draw.x, draw.y, iw, ih); box(s, draw.x + A[0] * iw, draw.y + A[1] * ih, A[2] * iw, A[3] * ih, A[4], calm ? 1 : lock); }
    c.restore();
    const m = 26, bx = x + m, bw = w - m * 2, bh = Math.min(62, h * .125), cx = x + w / 2;
    if (tab === 'battery') {
      const l = level(), col = l <= 10 ? '#ff3b30' : l <= 20 ? C.duck : '#2fe37a', hh = h * .19, gap = (h - m * 2 - hh - bh * 4) / 4; let Y = y + m;
      c.strokeStyle = C.white; c.lineWidth = 4; c.strokeRect(cx - 80, Y, 150, hh); c.fillStyle = C.white; c.fillRect(cx + 72, Y + hh * .3, 11, hh * .4); c.fillStyle = col; c.fillRect(cx - 73, Y + 7, 136 * l / 100, hh - 14); txt(volt.toFixed(1) + ' V', cx - 5, Y + hh / 2, 21, C.white, 800); Y += hh;
      [['Divider, two resistors', (volt / RATIO).toFixed(2) + ' V'], ['MCP3008, 0 to 1023', String(adc())], ['Charge', Math.round(l) + '%'], ['Cart does', l <= 5 ? 'Safe shutdown' : l <= 10 ? 'Critical alert' : l <= 20 ? 'Low alert' : 'Keeps going']].forEach(([a, b], i) => { wire(cx, Y, Y + gap, col); Y += gap; step(bx, Y, bw, bh, a, b, i === 3 && l <= 20, col); Y += bh; });
    } else if (tab === 'light') {
      const [col, name, rgb] = EVENTS[ev], strip = h * .15, rows = [['Red', 'GPIO27', '#ff3b30'], ['Green', 'GPIO22', '#2fe37a'], ['Blue', 'GPIO17', '#3d8bff']], rh = (h - m * 2 - strip - 34 * u) / 3 - 14;
      rows.forEach(([n, pin, k], i) => { const on = rgb[i], Y = y + m + i * (rh + 14), cw = (bw - 28) / 3; [[pin, on ? 'low' : 'high'], ['2N2222', on ? 'off' : 'on'], ['IRF1010', on ? 'on' : 'off']].forEach(([a, b], j) => { const X = bx + j * (cw + 14), hot = j === 2 && on; c.fillStyle = hot ? k : '#0e4350'; c.fillRect(X, Y, cw, rh); if (j) { c.strokeStyle = on ? k : '#24606e'; c.lineWidth = 4; c.beginPath(); c.moveTo(X - 14, Y + rh / 2); c.lineTo(X, Y + rh / 2); c.stroke(); } txt(a, X + cw / 2, Y + rh * .33, 13, hot ? C.ink : C.teal, 600); txt(b, X + cw / 2, Y + rh * .66, 18, hot ? C.ink : C.white, 800); }); });
      const Y = y + h - m - strip; c.save(); c.shadowColor = col; c.shadowBlur = 40; c.fillStyle = col; c.fillRect(bx, Y, bw, strip); c.restore(); txt(name, cx, Y + strip / 2, 20, C.ink, 800);
    } else {
      const [X, Y, pwid, phei] = plate(), v = cells(), sum = Math.round(v.reduce((a, b) => a + b, 0)); c.fillStyle = '#101c20'; c.fillRect(X, Y, pwid, phei); c.strokeStyle = '#46565b'; c.lineWidth = 3; c.strokeRect(X, Y, pwid, phei);
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b], i) => { const kx = X + 34 + a * (pwid - 68), ky = Y + 28 + b * (phei - 56), p = v[i] / 1000; c.fillStyle = `rgb(255 90 31/${.18 + p * .82})`; c.fillRect(kx - 28, ky - 17, 56, 34); txt(Math.round(v[i]) + ' g', kx, ky, 14, p > .45 ? C.ink : C.white, 750); });
      const gx = X + lerp(44, pwid - 44, at[0]), gy = Y + lerp(40, phei - 40, at[1]); c.fillStyle = C.duck; c.fillRect(gx - 27, gy - 27, 54, 54); c.strokeStyle = C.ink; c.lineWidth = 2; c.strokeRect(gx - 27, gy - 27, 54, 54); txt('1 kg', gx, gy, 16, C.ink, 800);
      const Z = Y + phei, gap = (y + h - m - Z - bh * 2) / 2; wire(cx, Z, Z + gap, C.hot); step(bx, Z + gap, bw, bh, 'Wired in parallel', '4 cells, 1 signal', false); wire(cx, Z + gap + bh, Z + gap * 2 + bh, C.hot); step(bx, Z + gap * 2 + bh, bw, bh, 'HX711, 24-bit', sum.toLocaleString('en-US') + ' g', true);
    }
  }
  const move = e => { const [X, Y, w, h] = plate(), [a, b] = s.at(e); want = [clamp((a - X - 44) / (w - 88), 0, 1), clamp((b - Y - 40) / (h - 80), 0, 1)]; at = [...want]; draw(); };
  q.stage.onpointerdown = e => { if (tab !== 'weight') return; grab = true; q.stage.setPointerCapture(e.pointerId); move(e); }; q.stage.onpointermove = e => { if (grab) move(e); }; q.stage.onpointerup = q.stage.onpointercancel = () => { grab = false; };
  loop(el, dt => { t += dt; lock = Math.min(1, lock + dt * 1.6); at = at.map((v, i) => v + (want[i] - v) * Math.min(1, dt * 5)); draw(); });
  show(); s.start(draw);
  auto(el, async hold => {
    go('battery'); for (volt = 12.5; volt > 8.95; volt -= .03) { show(); await hold(70); } await hold(2200); volt = 12.4;
    go('light'); for (const k of ['read', 'add', 'out', 'bad']) { ev = k; show(); await hold(2100); }
    go('weight'); for (const p of [[.1, .1], [.9, .15], [.85, .9], [.15, .8], [.5, .5]]) { want = p; await hold(1700); }
  }, () => { if (volt < 9.4) { volt = 12.4; show(); } });
}
