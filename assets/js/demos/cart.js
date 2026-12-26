import { stage, loop, box, C, clamp, lerp, all, bind, calm } from './kit.js';

const GOODS = {
  milk: { name: 'Milk', price: 42, w: 62, h: 104, art(c, w, h) { c.fillStyle = '#f1f8f8'; c.fillRect(-w / 2, -h * .8, w, h * .8); c.beginPath(); c.moveTo(-w / 2, -h * .8); c.lineTo(-w * .34, -h * .95); c.lineTo(w * .34, -h * .95); c.lineTo(w / 2, -h * .8); c.fill(); c.fillRect(-w * .36, -h, w * .72, h * .08); c.fillStyle = '#2f6d9e'; c.fillRect(-w / 2, -h * .34, w, h * .34); c.beginPath(); c.arc(0, -h * .34, w * .26, 0, 7); c.fill(); word(c, 'milk', 0, -h * .66, 16, '#2f6d9e'); } },
  juice: { name: 'Juice', price: 35, w: 50, h: 88, art(c, w, h) { c.fillStyle = C.duck; c.beginPath(); c.roundRect(-w / 2, -h * .78, w, h * .78, 8); c.fill(); c.fillRect(-w * .2, -h * .92, w * .4, h * .2); c.fillStyle = C.hot; c.fillRect(-w * .24, -h, w * .48, h * .11); c.beginPath(); c.arc(0, -h * .32, w * .3, 0, 7); c.fill(); word(c, 'juice', 0, -h * .62, 14, C.ink); } },
  cereal: { name: 'Cereal', price: 95, w: 78, h: 118, art(c, w, h) { c.fillStyle = C.hot; c.fillRect(-w / 2, -h, w, h); c.fillStyle = C.duck; c.beginPath(); c.arc(0, -h * .32, w * .34, 0, Math.PI); c.fill(); c.fillStyle = '#f1f8f8'; c.beginPath(); c.ellipse(0, -h * .32, w * .34, w * .09, 0, 0, 7); c.fill(); word(c, 'cereal', 0, -h * .76, 19, C.ink); } },
  apple: { name: 'Apple', price: 12, w: 46, h: 50, art(c, w, h) { c.fillStyle = '#d8372b'; c.beginPath(); c.arc(-w * .19, -h * .44, w * .32, 0, 7); c.arc(w * .19, -h * .44, w * .32, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, -h * .3, w * .4, h * .3, 0, 0, 7); c.fill(); c.strokeStyle = '#4b2a14'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -h * .7); c.quadraticCurveTo(2, -h * .9, 6, -h); c.stroke(); c.fillStyle = '#5da04a'; c.beginPath(); c.ellipse(13, -h * .9, 10, 5, -.4, 0, 7); c.fill(); } },
  duck: { name: 'Rubber duck', price: 60, w: 80, h: 74, art(c, w, h) { c.fillStyle = C.duck; c.beginPath(); c.moveTo(-w * .5, -h * .52); c.quadraticCurveTo(-w * .42, 0, 0, 0); c.quadraticCurveTo(w * .44, 0, w * .38, -h * .4); c.quadraticCurveTo(0, -h * .5, -w * .2, -h * .38); c.closePath(); c.fill(); c.beginPath(); c.arc(w * .2, -h * .7, h * .29, 0, 7); c.fill(); c.fillStyle = '#eaa91c'; c.beginPath(); c.ellipse(-w * .08, -h * .26, w * .19, h * .13, -.15, 0, 7); c.fill(); c.fillStyle = C.hot; c.beginPath(); c.moveTo(w * .4, -h * .76); c.lineTo(w * .58, -h * .66); c.lineTo(w * .4, -h * .58); c.fill(); c.fillStyle = C.ink; c.beginPath(); c.arc(w * .27, -h * .78, 3.6, 0, 7); c.fill(); } }
};
function word(c, t, x, y, px, col) { c.fillStyle = col; c.font = `800 ${px}px Archivo, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); }

export function mount(el) {
  const q = bind(el), s = stage(q.stage, w => w < 560 ? [560, 540] : [820, 560]), { c } = s;
  const FLOOR = 318, L = -176, R = 176, MAX = 10;
  let items = [], id = 0, scan = 0, flash = 0, paid = false;
  const say = t => { q.status.textContent = t; };

  // rest each item on whatever is already below it
  const pack = () => {
    const placed = []; let x = L + 8;
    items.forEach(it => {
      const g = it.g; if (x + g.w > R - 6) x = L + 14;
      it.tx = x + g.w / 2; x += g.w + 8;
      it.ty = placed.reduce((y, p) => Math.abs(p.tx - it.tx) < (p.g.w + g.w) / 2 - 4 ? Math.min(y, p.ty - p.g.h) : y, FLOOR);
      placed.push(it);
    });
  };
  const list = () => {
    q.list.innerHTML = items.length ? '' : '<li data-off>The cart is empty</li>';
    items.forEach(it => {
      const li = document.createElement('li');
      li.innerHTML = `<span>${it.g.name}</span><span>${it.g.price}</span><button class="demo-x" type="button" aria-label="Take out ${it.g.name}">Remove</button>`;
      li.lastChild.onclick = () => { items = items.filter(i => i !== it); paid = false; pack(); list(); say(`${it.g.name} taken out`); };
      q.list.append(li);
    });
    q.total.textContent = items.reduce((a, i) => a + i.g.price, 0) + ' EGP';
    q.pay.disabled = !items.length || paid;
  };
  const add = key => {
    if (paid) { items = []; paid = false; }
    if (items.length >= MAX) return say('The cart is full. Pay or take something out.');
    const it = { id: id++, g: GOODS[key], x: 0, y: -90, vy: 0, rot: (Math.random() - .5) * .5, lock: 0, down: false };
    items.push(it); pack(); it.x = it.tx; list(); say(`Camera sees something new`);
    if (calm) { it.y = it.ty; it.down = true; it.lock = 1; it.rot = 0; say(`Recognized: ${it.g.name}`); draw(); }
  };
  all(el, '[data-add]').forEach(b => b.onclick = () => { stop(); add(b.dataset.add); });
  q.pay.onclick = () => { stop(); paid = true; flash = 1; q.pay.disabled = true; say(`Paid ${q.total.textContent}. No checkout line.`); };
  q.reset.onclick = () => { stop(); items = []; paid = false; pack(); list(); say('Pick something from the shelf'); draw(); };

  // a short intro until the visitor takes over
  const timers = calm ? [] : ['milk', 'juice', 'duck'].map((k, i) => setTimeout(() => { if (i === 0 && !visible()) return; add(k); }, 900 + i * 1700));
  const visible = () => { const b = el.getBoundingClientRect(); return b.top < innerHeight * 1.2; };
  function stop() { timers.forEach(clearTimeout); }

  function draw() {
    const { W, H } = s, cx = W < 700 ? W / 2 + 6 : W / 2 + 40; c.clearRect(0, 0, W, H);
    c.fillStyle = C.deep; c.fillRect(0, 0, W, H); c.fillStyle = C.field; c.fillRect(0, H - 62, W, 62);
    c.save(); c.translate(cx, H - 446);
    // camera view
    const camX = -20, camY = -46;
    const g = c.createLinearGradient(0, camY, 0, FLOOR); g.addColorStop(0, 'rgb(255 90 31/.34)'); g.addColorStop(1, 'rgb(255 90 31/.04)');
    c.fillStyle = g; c.beginPath(); c.moveTo(camX, camY + 14); c.lineTo(L - 6, 150); c.lineTo(L + 14, FLOOR); c.lineTo(R - 14, FLOOR); c.lineTo(R + 6, 150); c.fill();
    if (!calm) { const t = (scan % 2.6) / 2.6, y = lerp(20, FLOOR, t), hw = lerp(40, 172, clamp((y - camY) / 230, 0, 1)); c.fillStyle = `rgb(255 160 110/${.5 * Math.sin(t * Math.PI)})`; c.fillRect(camX * (1 - t) - hw, y, hw * 2, 3); }
    // back wire
    wire(c, .35);
    items.forEach(it => { c.save(); c.translate(it.x, it.y); c.rotate(it.rot); it.g.art(c, it.g.w, it.g.h); c.restore(); });
    wire(c, 1);
    // frame, handle, wheels, camera arm, tablet
    c.strokeStyle = C.teal; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.moveTo(R + 14, 130); c.lineTo(R + 62, 104); c.stroke();
    c.beginPath(); c.moveTo(R - 14, FLOOR + 4); c.lineTo(R + 6, 374); c.lineTo(L + 34, 374); c.lineTo(L + 52, FLOOR + 4); c.stroke();
    [L + 46, R - 6].forEach(x => { c.fillStyle = C.dark; c.beginPath(); c.arc(x, 392, 21, 0, 7); c.fill(); c.fillStyle = C.teal; c.beginPath(); c.arc(x, 392, 7, 0, 7); c.fill(); });
    c.strokeStyle = C.hot; c.lineWidth = 15; c.beginPath(); c.moveTo(R + 58, 104); c.lineTo(R + 88, 98); c.stroke();
    c.strokeStyle = '#d8e8ea'; c.lineWidth = 7; c.beginPath(); c.moveTo(R + 20, 126); c.lineTo(R + 20, -70); c.lineTo(camX + 16, -70); c.stroke();
    c.fillStyle = C.hot; c.beginPath(); c.roundRect(camX - 27, -86, 54, 33, 4); c.fill(); c.fillStyle = C.dark; c.fillRect(camX - 13, -54, 26, 13); c.fillStyle = flash > 0 || items.some(i => i.lock > 0 && i.lock < 1) ? C.duck : C.teal; c.fillRect(camX + 13, -76, 7, 7);
    c.save(); c.translate(R + 48, 58); c.rotate(.14); c.fillStyle = C.dark; c.beginPath(); c.roundRect(-46, -34, 92, 66, 6); c.fill(); c.fillStyle = paid ? '#2d8a5f' : C.mid; c.fillRect(-40, -28, 80, 54);
    word(c, paid ? 'Paid' : items.reduce((a, i) => a + i.g.price, 0) + ' EGP', 0, 0, 18, C.white); c.restore();
    // detection
    items.forEach((it, i) => { if (it.lock) box(s, it.x - it.g.w / 2 - 5, it.y - it.g.h - 5, it.g.w + 10, it.g.h + 10, i === items.length - 1 ? it.g.name : '', it.lock); });
    c.restore();
  }
  function wire(c, a) {
    c.save(); c.globalAlpha = a; c.strokeStyle = '#b9d9dd'; c.lineCap = 'round';
    const T = 128, B = FLOOR + 4, tl = L - 24, tr = R + 18, bl = L + 6, br = R - 8;
    if (a < 1) { c.lineWidth = 2; c.beginPath(); c.moveTo(tl + 26, T - 18); c.lineTo(tr - 26, T - 18); c.stroke(); c.restore(); return; }
    c.lineWidth = 2.2; c.beginPath();
    for (let i = 1; i < 12; i++) { c.moveTo(lerp(tl, tr, i / 12), T); c.lineTo(lerp(bl, br, i / 12), B); }
    for (let i = 1; i < 5; i++) { const t = i / 5; c.moveTo(lerp(tl, bl, t), lerp(T, B, t)); c.lineTo(lerp(tr, br, t), lerp(T, B, t)); }
    c.stroke(); c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(tl, T); c.lineTo(bl, B); c.lineTo(br, B); c.lineTo(tr, T); c.closePath(); c.stroke(); c.restore();
  }
  loop(el, dt => {
    scan += dt; flash = Math.max(0, flash - dt);
    items.forEach(it => {
      it.x += (it.tx - it.x) * Math.min(1, dt * 10);
      if (it.y < it.ty - .5 || it.vy < 0) { it.vy += 2100 * dt; it.y += it.vy * dt; if (it.y >= it.ty) { it.y = it.ty; it.vy = it.vy > 260 ? -it.vy * .22 : 0; it.rot *= .3; if (!it.down) { it.down = true; say(`Recognized: ${it.g.name}`); } } }
      else { it.y += (it.ty - it.y) * Math.min(1, dt * 12); it.vy = 0; it.rot *= Math.exp(-dt * 10); }
      if (it.down) it.lock = Math.min(1, it.lock + dt * 2.2);
    });
    draw();
  });
  pack(); list(); if (calm) ['milk', 'juice', 'duck'].forEach(add);
  s.start(draw);
}
