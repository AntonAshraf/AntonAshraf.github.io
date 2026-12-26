// The threshold and the decoding below really run in the browser, on the photos
// (or the visitor's camera). The box and outline were prepared in advance.
import { stage, loop, auto, box, C, clamp, all, bind, calm, ease } from './kit.js';

const PHOTOS = {
  product: { poly: [[33, 49.8], [59.2, 48.1], [59.6, 60.2], [33.5, 61.9]] },
  box: { poly: [[39.8, 25.1], [73.4, 56.8], [61.3, 79.7], [27.7, 48]] },
  ko7l: { poly: [[42.7, 52.6], [62.7, 52.2], [62.7, 57.4], [42.8, 57.8]] }
};
const L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'].map(s => [...s].map(Number));
const FIRST = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

// Reads one row of dark/light pixels as an EAN-13 code
export function decode(row) {
  const runs = [], at = []; let x = 0;
  while (x < row.length) { let e = x; while (e < row.length && row[e] === row[x]) e++; runs.push(e - x); at.push(x); x = e; }
  let best = null;
  for (let i = row[0] ? 0 : 1; i + 59 <= runs.length; i += 2) {
    const w = at[i + 58] + runs[i + 58] - at[i], m = w / 95; if (m < 1.2) continue;
    if ([0, 1, 2, 27, 28, 29, 30, 31, 56, 57, 58].some(k => runs[i + k] > m * 2.4 || runs[i + k] < m * .15)) continue;
    // a low threshold thins every bar by the same amount: measure it on the guard bars and undo it
    const thin = m - [0, 2, 28, 30, 56, 58].reduce((a, k) => a + runs[i + k], 0) / 6;
    let err = 0, code = '', par = '';
    for (let d = 0; d < 12; d++) {
      const o = i + 3 + d * 4 + (d > 5 ? 5 : 0), r = runs.slice(o, o + 4).map((v, k) => v + ((o - i + k) % 2 ? -thin : thin)), sum = r[0] + r[1] + r[2] + r[3]; let b = 9, n = 0, p = '';
      L.forEach((pat, v) => { const dist = q => q.reduce((a, k, j) => a + Math.abs(r[j] / sum * 7 - k), 0), a = dist(pat); if (a < b) [b, n, p] = [a, v, 'L']; if (d < 6) { const g = dist([...pat].reverse()); if (g < b) [b, n, p] = [g, v, 'G']; } });
      err += b; code += n; if (d < 6) par += p;
    }
    const f = FIRST.indexOf(par); if (f < 0) continue; code = f + code;
    const sum = [...code].slice(0, 12).reduce((a, v, k) => a + v * (k % 2 ? 3 : 1), 0); if ((10 - sum % 10) % 10 !== +code[12]) continue;
    if (!best || err < best.err) best = { code, err, x0: at[i], x1: at[i] + w };
  }
  return best && best.err < 14 ? best : null;
}
// One scan line: the average of a few neighboring rows, then the threshold, then specks removed
export function line(gray, W, H, y, th) {
  const r = Math.round(H * .02), row = new Uint8Array(W);
  for (let x = 0; x < W; x++) { let a = 0, n = 0; for (let k = -r; k <= r; k++) { const i = y + k; if (i >= 0 && i < H) { a += gray[i * W + x]; n++; } } row[x] = a / n < th ? 1 : 0; }
  for (let x = 1; x < W - 1; x++) if (row[x] !== row[x - 1] && row[x] !== row[x + 1]) row[x] = row[x - 1];
  return row;
}
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

export async function mount(el) {
  const q = bind(el), base = el.dataset.base, s = stage(q.stage, w => w < 560 ? [560, 400] : [820, 540]), { c } = s;
  const steps = all(el, '[data-step-n]'), picks = all(el, '[data-photo]'), bw = document.createElement('canvas'), bc = bw.getContext('2d', { willReadFrequently: true });
  let photo, crop, gray, cur = 'product', step = 0, t = 0, scan = .5, hit = null, cam = null;
  const say = m => { q.status.textContent = m; };

  const clean = () => {
    if (!gray) return; const th = +q.level.value, { width: W, height: H } = bw, d = bc.createImageData(W, H);
    for (let i = 0; i < gray.length; i++) { const v = gray[i] < th ? 12 : 245; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
    bc.putImageData(d, 0, 0); q.levelout.textContent = th; read();
  };
  const read = () => {
    hit = decode(line(gray, bw.width, bw.height, Math.round(scan * bw.height), +q.level.value));
    q.scanout.textContent = Math.round(scan * 100) + '%';
    if (step === 3) { q.code.textContent = hit ? hit.code : 'No code'; say(hit ? 'Read in your browser. The check digit matches.' : 'This line can’t be read. Move it, or set the threshold back to 90.'); }
  };
  const go = n => {
    step = n; t = calm ? 1 : 0; steps.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    q.levelbox.hidden = n < 2; q.scanbox.hidden = n < 3;
    if (n < 3) q.code.textContent = '';
    say(['A box is placed around the barcode. Its center is the hint for the next step.', 'Everything outside the outline is dropped.', 'Pixels darker than the threshold turn black, and the rest turn white.', ''][n]);
    if (n === 3) read(); draw();
  };
  const pick = async name => {
    stopCam(); cur = name; picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.photo === name)); steps.forEach(b => b.disabled = false);
    [photo, crop] = await Promise.all(['photo', 'crop'].map(k => load(`${base}barcode-${name}-${k}.webp`)));
    bw.width = crop.width; bw.height = crop.height; bc.drawImage(crop, 0, 0); const px = bc.getImageData(0, 0, bw.width, bw.height).data;
    gray = new Uint8Array(px.length / 4); for (let i = 0; i < gray.length; i++) gray[i] = px[i * 4] * .299 + px[i * 4 + 1] * .587 + px[i * 4 + 2] * .114;
    clean();
  };
  // live camera: every frame stays on this device
  const stopCam = () => { if (!cam) return; cam.srcObject.getTracks().forEach(k => k.stop()); cam = null; q.camera.textContent = 'Use your camera'; };
  q.camera.onclick = async () => {
    if (cam) { await pick(cur); return go(0); }
    try {
      const v = document.createElement('video'); v.muted = v.playsInline = true; v.srcObject = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
      await v.play(); cam = v; q.camera.textContent = 'Stop camera'; q.levelbox.hidden = q.scanbox.hidden = true; q.code.textContent = ''; steps.forEach(b => { b.disabled = true; b.setAttribute('aria-pressed', false); }); picks.forEach(b => b.setAttribute('aria-pressed', false)); hit = null; say('Hold a product barcode level, inside the frame.');
    } catch { say('The camera isn’t available. The three photos still work.'); }
  };
  const tmp = document.createElement('canvas'), tc = tmp.getContext('2d', { willReadFrequently: true });
  const camRead = () => {
    const W = 900, H = 9, v = cam; tmp.width = W; tmp.height = H;
    for (const at of [.42, .5, .58]) {
      tc.drawImage(v, v.videoWidth * .15, v.videoHeight * at, v.videoWidth * .7, 9, 0, 0, W, H); const px = tc.getImageData(0, 0, W, H).data, r = new Float32Array(W);
      for (let i = 0; i < px.length; i += 4) r[(i / 4) % W] += (px[i] + px[i + 1] + px[i + 2]) / 27;
      const row = Array.from(r, (_, x) => { let a = 0, n = 0; for (let k = Math.max(0, x - 36); k < Math.min(W, x + 37); k += 3) { a += r[k]; n++; } return r[x] < a / n - 3 ? 1 : 0; });
      const h = decode(row); if (h && h.err < 9) return h;
    }
  };

  function draw() {
    const { W, H, u } = s; c.fillStyle = C.deep; c.fillRect(0, 0, W, H);
    if (cam) {
      const v = cam, k = Math.max(W / v.videoWidth, H / v.videoHeight); c.drawImage(v, (W - v.videoWidth * k) / 2, (H - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k);
      box(s, W * .14, H * .3, W * .72, H * .4, hit ? hit.code : 'looking for a barcode', 1, hit ? C.duck : C.hot); return;
    }
    if (!photo) return; const e = ease(t);
    if (step < 2) {
      const k = Math.max(W / photo.width, H / photo.height), ox = (W - photo.width * k) / 2, oy = (H - photo.height * k) / 2; c.drawImage(photo, ox, oy, photo.width * k, photo.height * k);
      const p = PHOTOS[cur].poly.map(([x, y]) => [ox + x / 100 * photo.width * k, oy + y / 100 * photo.height * k]), xs = p.map(a => a[0]), ys = p.map(a => a[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
      if (step === 0) { box(s, x0 - 8, y0 - 8, w + 16, h + 16, 'barcode', t * 1.3); if (t > .6) { c.fillStyle = C.hot; c.beginPath(); c.arc(x0 + w / 2, y0 + h / 2, 7 * u, 0, 7); c.fill(); c.strokeStyle = C.white; c.lineWidth = 2.5; c.stroke(); } }
      else { c.save(); c.beginPath(); c.rect(0, 0, W, H); p.forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); c.closePath(); c.fillStyle = `rgb(8 44 54/${.86 * e})`; c.fill('evenodd'); c.restore(); c.strokeStyle = C.hot; c.lineWidth = 4 * u; c.setLineDash([2400 * e, 2400]); c.beginPath(); p.forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); c.closePath(); c.stroke(); c.setLineDash([]); }
      return;
    }
    const k = Math.min((W - 40) / crop.width, (H - 120) / crop.height), w = crop.width * k, h = crop.height * k, x = (W - w) / 2, y = (H - h) / 2 - 14;
    c.imageSmoothingEnabled = true; c.drawImage(crop, x, y, w, h);
    const cut = step === 2 ? w * e : w; if (cut > 1) c.drawImage(bw, 0, 0, bw.width * cut / w, bw.height, x, y, cut, h);
    if (step === 2 && e < .99) { c.fillStyle = C.hot; c.fillRect(x + cut - 2, y - 8, 4, h + 16); }
    if (step === 3) {
      const sy = y + scan * h; c.fillStyle = hit ? C.hot : C.duck; c.fillRect(x - 12, sy - 2 * u, w + 24, 4 * u); c.beginPath(); c.arc(x + w + 6, sy, 11 * u, 0, 7); c.fill();
      if (hit) { const a = x + hit.x0 * k, b = x + hit.x1 * k, m = (b - a) / 95; c.fillStyle = C.white; s.font(clamp(m * 6.4 / u, 11, 26), 700); c.textAlign = 'center'; c.textBaseline = 'top';
        [...hit.code].forEach((d, i) => { if (t * 26 > i) c.fillText(d, i === 0 ? a - m * 6 : a + m * (i < 7 ? 3 + (i - .5) * 7 : 8 + (i - .5) * 7), y + h + 14); }); }
    }
  }
  steps.forEach((b, i) => b.onclick = () => go(i));
  picks.forEach(b => b.onclick = async () => { await pick(b.dataset.photo); go(cam ? 0 : step); });
  q.level.oninput = () => { clean(); draw(); };
  q.scan.oninput = () => { scan = q.scan.value / 100; read(); draw(); };
  let drag = false; const move = e => { const k = Math.min((s.W - 40) / crop.width, (s.H - 120) / crop.height), h = crop.height * k; scan = clamp((s.at(e)[1] - (s.H - h) / 2 + 14) / h, .02, .98); q.scan.value = scan * 100; read(); draw(); };
  q.stage.onpointerdown = e => { if (step === 3 && !cam) { drag = true; q.stage.setPointerCapture(e.pointerId); move(e); } };
  q.stage.onpointermove = e => { if (drag) move(e); }; q.stage.onpointerup = q.stage.onpointercancel = () => { drag = false; };

  await pick('product'); go(0);
  let tick = 0;
  loop(el, dt => {
    t = Math.min(1, t + dt * .9);
    if (cam && ++tick % 6 === 0) { const h = camRead(); if (h) { hit = h; q.code.textContent = h.code; say('Read from your camera. The check digit matches.'); } }
    draw();
  });
  s.start(draw);
  const lines = v => { scan = v; q.scan.value = v * 100; read(); };
  auto(el, async hold => {
    for (const n of ['product', 'box', 'ko7l']) {
      await pick(n); go(0); await hold(2400); go(1); await hold(2200); go(2); await hold(1900);
      go(3); for (let i = 0; i < 46; i++) { lines(.5 + Math.sin(i / 7) * .34); draw(); await hold(60); } lines(.5); await hold(1500);
    }
  });
}
