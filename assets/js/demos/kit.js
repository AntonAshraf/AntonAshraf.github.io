// Shared helpers for the demos
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const C = { deep: '#082c36', field: '#0b3a46', mid: '#14596a', line: '#24606e', teal: '#8fc7cc', white: '#f1f8f8', hot: '#ff5a1f', ink: '#1b0a03', duck: '#ffc93c', dark: '#04161b' };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 4);
export const all = (el, s) => [...el.querySelectorAll(s)];
export const bind = el => new Proxy({}, { get: (_, k) => el.querySelector(`[data-${k}]`) });

// A sharp canvas that follows the width of its box. size(cssWidth) returns the drawing size.
export function stage(cv, size) {
  const c = cv.getContext('2d'), s = { c, cv, W: 0, H: 0, u: 1, draw: null, onfit: null };
  let was = 0;
  const fit = () => {
    const css = cv.parentElement.clientWidth || 600;
    if (Math.abs(css - was) < 1) return;
    was = css; [s.W, s.H] = size(css);
    const r = Math.min(devicePixelRatio || 1, 2);
    cv.style.width = '100%'; cv.style.aspectRatio = `${s.W} / ${s.H}`;
    cv.width = Math.round(css * r); cv.height = Math.round(css * s.H / s.W * r);
    c.setTransform(cv.width / s.W, 0, 0, cv.width / s.W, 0, 0);
    s.u = Math.max(1, s.W / css);
    if (s.onfit) s.onfit();
    if (s.draw) s.draw();
  };
  s.at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * s.W, (e.clientY - b.top) / b.height * s.H]; };
  s.font = (px, w = 600) => { c.font = `${w} ${px * s.u}px Archivo, Arial, sans-serif`; };
  s.start = draw => { s.draw = draw; fit(); draw(); new ResizeObserver(fit).observe(cv.parentElement); document.fonts.ready.then(draw); };
  fit();
  return s;
}

// Runs step(dt) while the demo is on screen. With reduced motion it waits for the visitor to act.
export function loop(el, step) {
  let raf = 0, last = 0, seen = false, go = !calm;
  const tick = t => { raf = requestAnimationFrame(tick); const dt = Math.min((t - last) / 1000, .05); last = t; step(dt, t / 1000); };
  const set = () => { const on = seen && go && !document.hidden; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; set(); }).observe(el);
  document.addEventListener('visibilitychange', set);
  if (calm) ['pointerdown', 'keydown'].forEach(n => el.addEventListener(n, () => { go = true; set(); }));
}

// Detection box: t runs 0..1 while it locks on
export function box(s, x, y, w, h, label, t = 1, color = C.hot) {
  const { c, u } = s, k = 1 + (1 - ease(t)) * .5, l = Math.min(18 * u, w * .35, h * .35);
  const X = x + w / 2 - w * k / 2, Y = y + h / 2 - h * k / 2, W = w * k, H = h * k;
  c.save(); c.globalAlpha *= clamp(t * 4, 0, 1); c.strokeStyle = color;
  c.lineWidth = 1.2 * u; c.globalAlpha *= .75; c.strokeRect(X, Y, W, H); c.globalAlpha /= .75;
  c.lineWidth = 4 * u; c.beginPath();
  [[X, Y, 1, 1], [X + W, Y, -1, 1], [X, Y + H, 1, -1], [X + W, Y + H, -1, -1]].forEach(([a, b, i, j]) => { c.moveTo(a + l * i, b); c.lineTo(a, b); c.lineTo(a, b + l * j); });
  c.stroke();
  if (label) {
    s.font(14, 650); const tw = c.measureText(label).width + 14 * u, th = 23 * u, up = Y - th < 2 ? Y + H : Y - th, left = clamp(X - 2 * u, 2, Math.max(2, s.W - tw - 2));
    c.beginPath(); c.rect(left, up, tw * ease(t * 1.4 - .4), th); c.clip();
    c.fillStyle = color; c.fillRect(left, up, tw, th); c.fillStyle = C.ink; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(label, left + 7 * u, up + th * .54);
  }
  c.restore();
}

// Plays a demo by itself until the visitor steps in. play(hold) is one round; hold(ms) waits, and only
// counts time while the demo is on screen. A finger that is only scrolling the page does not stop it.
export function auto(el, play, onstop) {
  if (calm) return { on: () => false, stop() {} };
  let done = false, seen = false, press = 0; const STOP = {};
  const tag = document.createElement('p'); tag.className = 'demo-auto'; tag.textContent = matchMedia('(hover: hover)').matches ? 'Auto play. Click to take over' : 'Auto play. Tap to take over';
  el.querySelector('.demo-stage').append(tag);
  const stop = () => { if (done) return; done = true; clearTimeout(press); tag.remove(); if (onstop) onstop(); };
  const by = e => { if (e.isTrusted) stop(); };
  el.addEventListener('pointerdown', e => { if (!e.isTrusted) return; if (e.pointerType === 'mouse') stop(); else press = setTimeout(stop, 220); }, true);
  ['pointercancel', 'touchmove'].forEach(n => el.addEventListener(n, () => { if (n === 'pointercancel') clearTimeout(press); }, { capture: true, passive: true }));
  ['click', 'keydown', 'input'].forEach(n => el.addEventListener(n, by, true));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .25 }).observe(el.querySelector('.demo-stage'));
  const hold = ms => new Promise((ok, no) => {
    let left = ms, last = performance.now();
    const tick = now => { if (done) return no(STOP); if (seen && !document.hidden) left -= Math.min(100, now - last); last = now; left <= 0 ? ok() : requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  (async () => { try { while (!done) { await hold(60); await play(hold); } } catch (e) { if (e !== STOP) throw e; } })();
  return { on: () => !done, stop };
}
