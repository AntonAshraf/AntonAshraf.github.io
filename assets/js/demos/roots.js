import { stage, auto, C, bind, all, calm, clamp } from './kit.js';

const F = {
  quad: { f: x => -2.3 * x * x + 3 * x + 12, d: x => -4.6 * x + 3, g: x => Math.sqrt((3 * x + 12) / 2.3), a: 1, b: 5, view: [-.5, 5.5], fixed: 'x = √((3x + 12) / 2.3)' },
  cubic: { f: x => x ** 3 - x - 2, d: x => 3 * x * x - 1, g: x => Math.cbrt(x + 2), a: 1, b: 2, view: [.4, 2.4], fixed: 'x = ∛(x + 2)' },
  cos: { f: x => Math.cos(x) - x, d: x => -Math.sin(x) - 1, g: x => Math.cos(x), a: 0, b: 1, view: [-.4, 1.5], fixed: 'x = cos x' }
};
const TOL = .005, n3 = v => v.toFixed(3);
// each method returns its steps as { x, err, row, draw }
const M = {
  bisection: { cols: ['Low', 'High', 'Middle', 'Error'], run: (p, more) => halve(p, more, (a, b) => (a + b) / 2) },
  falsepos: { cols: ['Low', 'High', 'Estimate', 'Error'], run: (p, more) => halve(p, more, (a, b, f) => b - f(b) * (a - b) / (f(a) - f(b)), true) },
  secant: { cols: ['x₀', 'x₁', 'x₂', 'Error'], run(p, more) { let a = p.a, b = p.b; while (true) { const x = b - p.f(b) * (a - b) / (p.f(a) - p.f(b)), err = Math.abs(x - b); if (!more({ x, err, row: [a, b, x, err], line: [[a, p.f(a)], [b, p.f(b)]] })) return; a = b; b = x; } } },
  newton: { cols: ['x', 'f(x)', 'Next x', 'Error'], run(p, more) { let a = p.b; while (true) { const x = a - p.f(a) / p.d(a), err = Math.abs(x - a); if (!more({ x, err, row: [a, p.f(a), x, err], line: [[a, p.f(a)], [x, 0]], from: a })) return; a = x; } } },
  fixed: { cols: ['x', 'Next x', 'f(x)', 'Error'], run(p, more) { let a = p.a; while (true) { const x = p.g(a), err = Math.abs(x - a); if (!more({ x, err, row: [a, x, p.f(x), err], hop: [a, x] })) return; a = x; } } }
};
function halve(p, more, pick, secant) { let a = p.a, b = p.b, was = null; while (true) { const x = pick(a, b, p.f), err = was === null ? Math.abs(b - a) / 2 : Math.abs(x - was); was = x; if (!more({ x, err, row: [a, b, x, err], span: [a, b], line: secant && [[a, p.f(a)], [b, p.f(b)]] })) return; if (p.f(a) * p.f(x) < 0) b = x; else a = x; } }

export function mount(el) {
  const q = bind(el), s = stage(q.stage, w => w < 560 ? [600, 400] : [820, 540]), { c } = s, chips = all(el, '[data-method]');
  let key = 'quad', method = 'bisection', steps = [], shown = 0, timer = 0;
  const reset = () => {
    clearInterval(timer); timer = 0; steps = []; const p = F[key]; let last; M[method].run(p, st => { steps.push(st); last = st; return st.err > TOL && steps.length < 40 && isFinite(st.x); });
    shown = 1; q.head.innerHTML = '<th>Step</th>' + M[method].cols.map(h => `<th>${h}</th>`).join(''); update();
  };
  const update = () => {
    q.rows.innerHTML = steps.slice(0, shown).map((st, i) => `<tr><td>${i + 1}</td>${st.row.map(v => `<td>${n3(v)}</td>`).join('')}</tr>`).join(''); const w = q.rows.closest('.demo-table'); w.scrollTop = w.scrollHeight;
    const st = steps[shown - 1], end = shown === steps.length; q.next.disabled = end; q.run.disabled = end; q.status.textContent = end ? `Root ${st.x.toFixed(6)} after ${shown} steps` : `Step ${shown}: estimate ${n3(st.x)}, error ${n3(st.err)}`; draw();
  };
  const next = () => { if (shown < steps.length) { shown++; update(); } if (shown >= steps.length) { clearInterval(timer); timer = 0; } };
  q.next.onclick = () => { clearInterval(timer); timer = 0; next(); }; q.run.onclick = () => { if (!timer) timer = setInterval(next, calm ? 60 : 480); }; q.reset.onclick = reset;
  q.fn.onchange = () => { key = q.fn.value; reset(); }; chips.forEach(b => b.onclick = () => { method = b.dataset.method; chips.forEach(o => o.setAttribute('aria-pressed', o === b)); reset(); });

  function draw() {
    const { W, H, u } = s, p = F[key], [x0, x1] = p.view, st = steps[shown - 1]; if (!st) return; let lo = 0, hi = 0; for (let i = 0; i <= 80; i++) { const y = p.f(x0 + (x1 - x0) * i / 80); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const pad = (hi - lo) * .12; lo -= pad; hi += pad; const X = v => (v - x0) / (x1 - x0) * W, Y = v => H - (v - lo) / (hi - lo) * H; c.fillStyle = C.deep; c.fillRect(0, 0, W, H);
    const gap = x1 - x0 > 4 ? 1 : .25; c.strokeStyle = '#0f424f'; c.lineWidth = 1; for (let g = Math.ceil(x0 / gap) * gap; g < x1; g += gap) { c.beginPath(); c.moveTo(X(g), 0); c.lineTo(X(g), H); c.stroke(); }
    if (st.span) { const [a, b] = [Math.min(...st.span), Math.max(...st.span)]; c.fillStyle = 'rgb(255 201 60/.16)'; c.fillRect(X(a), 0, Math.max(2, X(b) - X(a)), H); c.fillStyle = C.duck; c.fillRect(X(a) - 1, 0, 2, H); c.fillRect(X(b) - 1, 0, 2, H); }
    c.strokeStyle = C.teal; c.lineWidth = 2; c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(W, Y(0)); c.stroke(); c.fillStyle = C.teal; s.font(13, 500); c.textAlign = 'center'; c.textBaseline = 'top'; for (let g = Math.ceil(x0 / gap) * gap; g < x1; g += gap * (gap < 1 ? 2 : 1)) if (X(g) > 24) c.fillText(+g.toFixed(2), X(g), Y(0) + 7);
    if (st.line) { const [[a, b], [d, e]] = st.line, m = (e - b) / (d - a || 1e-9); c.strokeStyle = C.duck; c.lineWidth = 3; c.setLineDash([8, 7]); c.beginPath(); c.moveTo(0, Y(b + m * (x0 - a))); c.lineTo(W, Y(b + m * (x1 - a))); c.stroke(); c.setLineDash([]); }
    c.strokeStyle = C.white; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 200; i++) { const v = x0 + (x1 - x0) * i / 200; c.lineTo(X(v), Y(p.f(v))); } c.stroke();
    if (method === 'fixed') steps.slice(0, shown).forEach(({ hop: [a, b] }) => { c.strokeStyle = C.duck; c.lineWidth = 3; c.beginPath(); c.ellipse(X((a + b) / 2), Y(0), Math.abs(X(b) - X(a)) / 2, Math.min(70, Math.abs(X(b) - X(a)) / 2), 0, Math.PI, 0); c.stroke(); });
    steps.slice(0, shown - 1).forEach(o => { c.fillStyle = 'rgb(255 90 31/.4)'; c.beginPath(); c.arc(X(o.x), Y(0), 5, 0, 7); c.fill(); });
    c.strokeStyle = C.hot; c.lineWidth = 2.5; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(X(st.x), Y(0)); c.lineTo(X(st.x), Y(p.f(st.x))); c.stroke(); c.setLineDash([]); c.fillStyle = C.hot; c.beginPath(); c.arc(X(st.x), Y(0), 9 * Math.min(u, 1.5), 0, 7); c.fill();
    s.font(17, 700); const lab = 'x = ' + n3(st.x), w = c.measureText(lab).width + 18 * u, lx = clamp(X(st.x) - w / 2, 6, W - w - 6), ly = Y(0) - 48 * u; c.fillStyle = C.hot; c.fillRect(lx, ly, w, 29 * u); c.fillStyle = C.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(lab, lx + 9 * u, ly + 15.5 * u);
    if (method === 'fixed') { s.font(15, 600); c.fillStyle = C.duck; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText('Rewritten as ' + p.fixed, 16, 16); }
  }
  reset(); s.start(draw);
  auto(el, async hold => { for (const b of chips) { b.onclick(); await hold(1100); while (shown < steps.length) { next(); await hold(shown < 4 ? 900 : 420); } await hold(2000); } });
}
