// Follows the real cart's rules (cart-perception on GitHub): a barcode alone adds nothing, the floor
// has to feel the item too. Weight is matched within 10%, changes under 50 g are ignored.
import { stage, loop, auto, C, clamp, lerp, all, bind, calm } from './kit.js';

const GOODS = {
  milk: { name: 'Milk', price: 42, kg: 1040, code: '6221000010422', w: 62, h: 104, art(c, w, h) { c.fillStyle = '#f1f8f8'; c.fillRect(-w / 2, -h * .8, w, h * .8); c.beginPath(); c.moveTo(-w / 2, -h * .8); c.lineTo(-w * .34, -h * .95); c.lineTo(w * .34, -h * .95); c.lineTo(w / 2, -h * .8); c.fill(); c.fillRect(-w * .36, -h, w * .72, h * .08); c.fillStyle = '#2f6d9e'; c.fillRect(-w / 2, -h * .34, w, h * .34); c.beginPath(); c.arc(0, -h * .34, w * .26, 0, 7); c.fill(); word(c, 'milk', 0, -h * .66, 16, '#2f6d9e'); } },
  juice: { name: 'Juice', price: 35, kg: 1010, code: '6221000010354', w: 50, h: 92, art(c, w, h) { c.fillStyle = C.duck; c.beginPath(); c.roundRect(-w / 2, -h * .78, w, h * .78, 8); c.fill(); c.fillRect(-w * .2, -h * .92, w * .4, h * .2); c.fillStyle = C.hot; c.fillRect(-w * .24, -h, w * .48, h * .11); c.beginPath(); c.arc(0, -h * .32, w * .3, 0, 7); c.fill(); word(c, 'juice', 0, -h * .62, 14, C.ink); } },
  cereal: { name: 'Cereal', price: 95, kg: 430, code: '6221000010958', w: 78, h: 118, art(c, w, h) { c.fillStyle = C.hot; c.fillRect(-w / 2, -h, w, h); c.fillStyle = C.duck; c.beginPath(); c.arc(0, -h * .32, w * .34, 0, Math.PI); c.fill(); c.fillStyle = '#f1f8f8'; c.beginPath(); c.ellipse(0, -h * .32, w * .34, w * .09, 0, 0, 7); c.fill(); word(c, 'cereal', 0, -h * .76, 19, C.ink); } },
  duck: { name: 'Rubber duck', price: 60, kg: 90, code: '6221000010606', w: 80, h: 74, art(c, w, h) { c.fillStyle = C.duck; c.beginPath(); c.moveTo(-w * .5, -h * .52); c.quadraticCurveTo(-w * .42, 0, 0, 0); c.quadraticCurveTo(w * .44, 0, w * .38, -h * .4); c.quadraticCurveTo(0, -h * .5, -w * .2, -h * .38); c.closePath(); c.fill(); c.beginPath(); c.arc(w * .2, -h * .7, h * .29, 0, 7); c.fill(); c.fillStyle = '#eaa91c'; c.beginPath(); c.ellipse(-w * .08, -h * .26, w * .19, h * .13, -.15, 0, 7); c.fill(); c.fillStyle = C.hot; c.beginPath(); c.moveTo(w * .4, -h * .76); c.lineTo(w * .58, -h * .66); c.lineTo(w * .4, -h * .58); c.fill(); c.fillStyle = C.ink; c.beginPath(); c.arc(w * .27, -h * .78, 3.6, 0, 7); c.fill(); } }
};
const LIGHT = { idle: null, blue: '#3d8bff', green: '#2fe37a', yellow: '#ffd43b', red: '#ff3b30' };
const NOTE = { normal: 'Ready', unscanned: 'Not scanned', removal: 'Which item?', paid: 'Paid' };
function word(c, t, x, y, px, col) { c.fillStyle = col; c.font = `800 ${px}px Archivo, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); }

export function mount(el) {
  const q = bind(el), s = stage(q.stage, w => w < 560 ? [600, 440] : [820, 540]), { c } = s;
  const L = -182, R = 172, FLOOR = 300, RIM = 112, MAX = 9, GATE = [118, 62];
  let items = [], id = 0, mode = 'normal', light = 'idle', lightFor = 0, scale = 0, t = 0, code = '', queue = Promise.resolve(), gen = 0;
  const wait = ms => new Promise(ok => setTimeout(ok, calm ? 0 : ms)), say = m => { q.status.textContent = m; };
  const inside = () => items.filter(i => i.phase !== 'out'), basket = () => inside().filter(i => i.known), grams = () => inside().filter(i => i.down).reduce((a, i) => a + i.g.kg, 0);
  const glow = (k, sec = 1.6) => { light = k; lightFor = k === 'red' ? 1e9 : sec; };
  const set = m => { mode = m; el.dataset.mode = m; q.state.textContent = NOTE[m]; q.fix.hidden = m !== 'unscanned' && m !== 'removal'; q.fix.textContent = m === 'removal' ? 'Scan the item you took' : 'Scan it now'; };

  const pack = () => { const placed = []; let x = L + 14; inside().forEach(it => { const g = it.g; if (x + g.w > R - 10) x = L + 20; it.tx = x + g.w / 2; x += g.w + 9; it.ty = placed.reduce((y, p) => Math.abs(p.tx - it.tx) < (p.g.w + g.w) / 2 - 4 ? Math.min(y, p.ty - p.g.h) : y, FLOOR); placed.push(it); }); };
  const list = () => {
    const b = basket(); q.list.innerHTML = b.length ? '' : '<li data-off>The basket is empty</li>';
    b.forEach(it => { const li = document.createElement('li'); li.innerHTML = `<span>${it.g.name}</span><span>${it.g.price}</span><button class="demo-x" type="button" aria-label="Take out ${it.g.name}">Take out</button>`; li.lastChild.onclick = () => take(it); q.list.append(li); });
    q.total.textContent = b.reduce((a, i) => a + i.g.price, 0) + ' EGP'; q.pay.disabled = !b.length || mode !== 'normal';
  };
  // one thing at a time, like the cart's own loop
  const next = job => { const mine = gen; queue = queue.then(() => mine === gen ? job(() => mine === gen) : 0); return queue; };

  const add = (key, skip) => next(async ok => {
    if (mode === 'paid') { items = []; set('normal'); list(); }
    if (mode !== 'normal') return say(mode === 'removal' ? 'First scan the item you took out' : 'First scan the item in the basket');
    if (items.length >= MAX) return say('The basket is full. Pay or take something out.');
    const g = GOODS[key], it = { id: id++, g, known: false, down: false, phase: 'hand', x: 310, y: 20, rot: 0, seen: 0 }; items.push(it); pack();
    if (!skip) { it.phase = 'scan'; say('The camera looks for a barcode'); await wait(750); if (!ok()) return; it.seen = 1; code = g.code; q.code.textContent = code; glow('blue'); say(`Barcode read: ${g.name}. Waiting for the weight.`); await wait(650); if (!ok()) return; }
    it.phase = 'drop'; it.vy = 0; if (calm) { it.x = it.tx; it.y = it.ty; it.down = true; }
    while (ok() && !it.down) await wait(40); if (!ok()) return;
    await wait(420); if (!ok()) return;
    if (skip) { set('unscanned'); glow('red'); q.code.textContent = 'none'; say(`The floor feels ${g.kg} g more, but no barcode was read.`); }
    else { it.known = true; glow('green'); say(`Barcode and ${g.kg} g agree. ${g.name} added.`); }
    list(); draw(); await wait(500);
  });
  const fix = () => next(async ok => {
    if (mode === 'unscanned') { const it = inside().find(i => !i.known); if (!it) return; it.seen = 1; q.code.textContent = it.g.code; glow('blue'); say('Scanned. Checking the weight.'); await wait(700); if (!ok()) return; it.known = true; set('normal'); glow('green'); say(`${it.g.name} added. Warning cleared.`); }
    else if (mode === 'removal') { q.code.textContent = gone.g.code; glow('blue'); await wait(600); if (!ok()) return; set('normal'); glow('yellow'); say(`${gone.g.name} removed. Now it is certain.`); }
    list(); draw();
  });
  let gone = null;
  const take = it => next(async ok => {
    if (mode !== 'normal' || !items.includes(it)) return; it.phase = 'out'; it.down = false; it.known = false; gone = it; list(); await wait(650); if (!ok()) return;
    items = items.filter(i => i !== it); pack();
    // which products could weigh this much, give or take 10%?
    const kinds = [...new Set([...basket().map(i => i.g), it.g])].filter(g => Math.abs(it.g.kg - g.kg) <= g.kg * .1);
    if (kinds.length === 1) { glow('yellow'); say(`${it.g.kg} g lighter. Only ${it.g.name.toLowerCase()} weighs that, so it is removed.`); }
    else { set('removal'); glow('red'); say(`${it.g.kg} g lighter, but ${kinds.map(k => k.name.toLowerCase()).join(' and ')} weigh about the same.`); }
    list(); draw();
  });
  const pay = () => next(async () => { if (mode !== 'normal' || !basket().length) return; const sum = q.total.textContent; set('paid'); glow('green', 3); list(); say(`Paid ${sum} on the cart. No checkout line.`); draw(); });
  const reset = m => { gen++; queue = Promise.resolve(); items = []; gone = null; set('normal'); glow('idle'); q.code.textContent = 'none'; list(); say(m || 'Pick something from the shelf'); draw(); };

  all(el, '[data-add]').forEach(b => b.onclick = () => add(b.dataset.add, false));
  q.sneak.onclick = () => add('cereal', true); q.fix.onclick = fix; q.pay.onclick = pay; q.reset.onclick = () => reset();

  function draw() {
    const { W, H, u } = s, cx = W / 2 - (W < 700 ? 30 : 20), top = H - 424; c.clearRect(0, 0, W, H); c.fillStyle = C.deep; c.fillRect(0, 0, W, H); c.fillStyle = C.field; c.fillRect(0, H - 46, W, 46);
    c.save(); c.translate(cx, top);
    const lit = LIGHT[light], blink = light === 'red' && t % .6 > .32, on = lit && !blink;
    // back of the basket and the weighing floor
    mesh(.28); c.fillStyle = '#101c20'; c.fillRect(L + 12, FLOOR, R - L - 24, 10);
    // camera view across the opening
    const cam = [R + 6, RIM - 40], active = items.some(i => i.phase === 'scan'); c.fillStyle = `rgb(255 90 31/${active ? .3 : .1})`; c.beginPath(); c.moveTo(cam[0] - 8, cam[1]); c.lineTo(GATE[0] - 108, GATE[1] - 78); c.lineTo(GATE[0] - 108, GATE[1] + 56); c.fill();
    items.forEach(it => { c.save(); c.translate(it.x, it.y); c.rotate(it.rot); it.g.art(c, it.g.w, it.g.h); c.restore(); });
    mesh(1);
    // yellow back panel, handle, frame, wheels
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#ffc61a'; c.lineWidth = 11; c.beginPath(); c.moveTo(R + 20, RIM); c.lineTo(R - 4, FLOOR + 2); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(R + 20, RIM); c.lineTo(R + 62, RIM - 16); c.stroke(); c.lineWidth = 16; c.beginPath(); c.moveTo(R + 60, RIM - 17); c.lineTo(R + 86, RIM - 22); c.stroke();
    c.strokeStyle = '#46565b'; c.lineWidth = 9; c.beginPath(); c.moveTo(R - 12, FLOOR + 10); c.lineTo(R + 4, 356); c.lineTo(L + 36, 356); c.lineTo(L + 56, FLOOR + 10); c.stroke();
    [L + 46, R - 6].forEach(x => { c.fillStyle = C.dark; c.beginPath(); c.arc(x, 368, 19, 0, 7); c.fill(); c.fillStyle = '#7d8d92'; c.beginPath(); c.arc(x, 368, 6, 0, 7); c.fill(); });
    // light bar and speaker at the front
    c.save(); if (on) { c.shadowColor = lit; c.shadowBlur = 34; } c.fillStyle = '#101c20'; c.beginPath(); c.roundRect(L - 38, RIM - 26, 74, 30, 5); c.fill(); if (on) c.fillStyle = lit; else if (lit) c.fillStyle = '#3a1512'; else { const g = c.createLinearGradient(L - 30, 0, L + 14, 0); g.addColorStop(0, '#c9a4ff'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#ffb3e6'); c.fillStyle = g; } c.fillRect(L - 32, RIM - 20, 46, 18); c.restore();
    c.fillStyle = '#7d8d92'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(L + 21 + (i % 2) * 7, RIM - 18 + (i / 2 | 0) * 7, 1.8, 0, 7); c.fill(); }
    // scanning camera
    c.fillStyle = '#101c20'; c.beginPath(); c.roundRect(cam[0] - 11, cam[1] - 18, 24, 36, 4); c.fill(); c.fillStyle = active ? C.hot : C.teal; c.beginPath(); c.arc(cam[0] - 9, cam[1], 6, 0, 7); c.fill(); c.strokeStyle = '#46565b'; c.lineWidth = 6; c.beginPath(); c.moveTo(cam[0] + 2, cam[1] + 18); c.lineTo(cam[0] + 6, RIM); c.stroke();
    // tablet
    c.save(); c.translate(R + 74, RIM - 62); c.rotate(.16); c.fillStyle = C.dark; c.beginPath(); c.roundRect(-52, -36, 104, 72, 7); c.fill(); c.fillStyle = mode === 'paid' ? '#2d8a5f' : mode === 'normal' ? '#f1f8f8' : '#d8372b'; c.fillRect(-45, -29, 90, 58); word(c, mode === 'paid' ? 'Paid' : mode === 'normal' ? q.total.textContent : 'Scan item', 0, 1, mode === 'normal' ? 19 : 17, mode === 'normal' ? '#0b3a46' : '#fff'); c.restore();
    // scale readout
    c.fillStyle = C.hot; c.fillRect(L + 92, FLOOR + 17, 108, 28); word(c, `${Math.round(scale).toLocaleString('en-US')} g`, L + 146, FLOOR + 32, 18, C.ink);
    // names of the parts
    if (W > 700) { c.font = '600 15px Archivo, Arial'; c.fillStyle = C.teal; c.textBaseline = 'middle'; c.textAlign = 'left'; c.textAlign = 'right'; c.fillText('scanning camera', cam[0] - 24, cam[1] - 96); c.fillText('light and speaker', L + 22, RIM - 44); c.fillText('weighing floor', L + 80, FLOOR + 32); }
    items.forEach(it => { if (it.phase === 'scan' && it.seen) { const g = it.g; c.fillStyle = '#fff'; c.fillRect(it.x - 45, it.y - g.h - 40, 90, 31); c.fillStyle = '#000'; for (let i = 0; i < 26; i++) if ((+g.code[i % 13] + i) % 3) c.fillRect(it.x - 40 + i * 3.1, it.y - g.h - 36, 1 + (+g.code[i % 13] % 3) * .7, 23); } });
    c.restore();
  }
  function mesh(a) {
    c.save(); c.globalAlpha = a; c.strokeStyle = '#6f8288'; c.lineCap = 'round'; const T = RIM, B = FLOOR + 8, tl = L - 26, tr = R + 18, bl = L + 6, br = R - 6;
    if (a < 1) { c.lineWidth = 3; c.beginPath(); c.moveTo(tl + 26, T - 16); c.lineTo(tr - 20, T - 16); c.stroke(); c.restore(); return; }
    c.lineWidth = 2.6; c.beginPath(); for (let i = 1; i < 13; i++) { c.moveTo(lerp(tl, tr, i / 13), T); c.lineTo(lerp(bl, br, i / 13), B); } for (let i = 1; i < 6; i++) { const k = i / 6; c.moveTo(lerp(tl, bl, k), lerp(T, B, k)); c.lineTo(lerp(tr, br, k), lerp(T, B, k)); } c.stroke();
    c.strokeStyle = '#46565b'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(tr, T); c.lineTo(tl, T); c.lineTo(bl, B); c.lineTo(br, B); c.stroke(); c.restore();
  }
  loop(el, dt => {
    t += dt; lightFor -= dt; if (lightFor < 0) light = 'idle'; scale += (grams() - scale) * Math.min(1, dt * 9); if (Math.abs(scale - grams()) < 1) scale = grams();
    items.forEach(it => {
      const go = (x, y, k) => { it.x += (x - it.x) * Math.min(1, dt * k); it.y += (y - it.y) * Math.min(1, dt * k); };
      if (it.phase === 'scan') { go(GATE[0] - 60, GATE[1] + 34, 7); it.rot = Math.sin(t * 5) * .06; }
      else if (it.phase === 'out') go(it.tx - 20, -160, 4);
      else if (it.phase === 'drop' || it.phase === 'hand') { it.x += (it.tx - it.x) * Math.min(1, dt * 8); if (!it.down) { it.vy = (it.vy || 0) + 1900 * dt; it.y += it.vy * dt; if (it.y >= it.ty) { it.y = it.ty; it.down = true; it.phase = 'in'; } } }
      else { it.x += (it.tx - it.x) * Math.min(1, dt * 9); it.y += (it.ty - it.y) * Math.min(1, dt * 9); it.rot *= Math.exp(-dt * 10); }
    });
    draw();
  });
  reset(); s.start(draw);
  auto(el, async hold => {
    reset(); await hold(500); await add('milk'); await hold(500); await add('duck'); await hold(700); await add('cereal', true); await hold(2600); await fix(); await hold(1500);
    const d = basket().find(i => i.g === GOODS.duck); if (d) await take(d); await hold(2300); await pay(); await hold(3000);
  }, () => { if (mode === 'paid') reset(); else if (mode === 'normal') say('Your turn. Pick something from the shelf.'); });
  if (calm) { add('milk'); add('duck'); }
}
