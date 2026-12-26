// Browser port of the PyOpenGL game. Numbers come from settings.py and main.py.
import { stage, loop, auto, C, clamp, bind, all } from './kit.js';

const W = 800, H = 600, BIN = 80, TRASH = 20, SPEED = 5 / .016, STEP = 20 / .033;
export function mount(el) {
  const q = bind(el), s = stage(q.stage, () => [W, H]), { c } = s, keys = new Set();
  let bin = W / 2, tx = 400, ty = H, score = 0, lives = 3, mode = 'ready', best = 0, clouds = [120, 420, 690], pop = null, kind = 0, bot = false;
  const say = m => { q.status.textContent = m; }, stats = () => { q.score.textContent = score; q.lives.textContent = lives; q.best.textContent = best; };
  const drop = () => { ty = H; tx = Math.random() * (W - TRASH); kind = Math.random() * 3 | 0; };
  const start = self => { bot = self === true; score = 0; lives = 3; mode = 'play'; drop(); stats(); say('Catch it before it lands'); q.play.textContent = 'Restart'; if (!bot) q.stage.focus({ preventScroll: true }); };
  q.play.onclick = () => start();
  q.stage.onkeydown = e => { const k = e.key.toLowerCase(); if (['arrowleft', 'arrowright', 'a', 'd', ' '].includes(k)) e.preventDefault(); if ((k === ' ' && mode !== 'play') || bot) start(); keys.add(k); };
  q.stage.onkeyup = e => keys.delete(e.key.toLowerCase()); q.stage.onblur = () => keys.clear();
  q.stage.onpointerdown = e => { if (mode !== 'play' || bot) start(); bin = s.at(e)[0]; }; q.stage.onpointermove = e => { if (mode === 'play') bin = clamp(s.at(e)[0], BIN / 2, W - BIN / 2); };

  function step(dt) {
    clouds = clouds.map((x, i) => x > W + 90 ? -90 : x + (14 + i * 5) * dt); if (pop && (pop.t -= dt) < 0) pop = null; if (mode !== 'play') return;
    const dir = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0); bin = clamp(bin + dir * STEP * dt, BIN / 2, W - BIN / 2);
    if (bot) { const aim = tx + TRASH / 2 + (score % 6 === 5 ? 130 : 0); bin = clamp(bin + clamp(aim - bin, -1, 1) * Math.min(Math.abs(aim - bin), 330 * dt), BIN / 2, W - BIN / 2); }
    ty -= SPEED * dt; const m = tx + TRASH / 2;
    if (ty < 100 && ty > 40 && bin - BIN / 2 < m && m < bin + BIN / 2) { score++; if (!bot) best = Math.max(best, score); pop = { x: bin, t: .6, m: score % 10 ? '+1' : 'Extra life' }; if (score % 10 === 0) { lives++; say('Ten more caught. One extra life.'); } drop(); stats(); }
    else if (ty < 0) { lives--; pop = { x: tx, t: .6, m: 'Missed' }; drop(); stats(); if (!lives) { mode = 'over'; say(`Game over with ${score} caught`); } else say(`${lives} ${lives === 1 ? 'life' : 'lives'} left`); }
  }
  const tree = (x, y, k) => { c.fillStyle = '#7a4a22'; c.fillRect(x - 9 * k, y - 60 * k, 18 * k, 60 * k); c.fillStyle = '#2f8a3b'; [[0, -108, 40], [-30, -82, 32], [30, -82, 32]].forEach(([a, b, r]) => { c.beginPath(); c.arc(x + a * k, y + b * k, r * k, 0, 7); c.fill(); }); };
  const bench = x => { c.fillStyle = '#5b3212'; c.fillRect(x + 12, 432, 10, 40); c.fillRect(x + 128, 432, 10, 40); c.fillStyle = '#8a4f20'; c.fillRect(x, 420, 150, 14); c.fillRect(x, 388, 150, 10); c.fillRect(x, 402, 150, 10); };
  function draw() {
    const g = c.createLinearGradient(0, 0, 0, 430); g.addColorStop(0, '#5fb4e5'); g.addColorStop(1, '#d3eef8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff'; clouds.forEach((x, i) => { const y = 80 + i * 46; [[0, 0, 26], [28, -9, 32], [60, 0, 25]].forEach(([a, b, r]) => { c.beginPath(); c.arc(x + a, y + b, r, 0, 7); c.fill(); }); });
    [[20, 150, 90], [118, 220, 70], [196, 120, 100], [306, 190, 80], [396, 250, 66], [470, 140, 110], [590, 210, 78], [676, 160, 96]].forEach(([x, h, w], i) => { c.fillStyle = i % 2 ? '#7fa6bd' : '#93b7ca'; c.fillRect(x, 410 - h, w, h); c.fillStyle = 'rgb(255 255 255/.4)'; for (let a = x + 10; a < x + w - 12; a += 20) for (let b = 424 - h; b < 392; b += 26) c.fillRect(a, b, 9, 13); });
    c.fillStyle = '#5fb04b'; c.fillRect(0, 404, W, 196); c.fillStyle = '#4f9c3e'; c.fillRect(0, 500, W, 100); tree(66, 436, 1.05); tree(410, 430, .9); tree(745, 440, 1.15); bench(120); bench(520);
    for (let i = 0; i < 14; i++) { const x = 30 + i * 57, y = 480 + (i * 37) % 26; c.fillStyle = ['#ff5a1f', '#ffc93c', '#fff'][i % 3]; for (let a = 0; a < 5; a++) { c.beginPath(); c.arc(x + Math.cos(a * 1.257) * 5, y + Math.sin(a * 1.257) * 5, 3.6, 0, 7); c.fill(); } }
    if (mode === 'play') { c.save(); c.translate(tx + 10, H - ty - 10); c.rotate(ty * .012); if (kind === 0) { c.fillStyle = '#7f4c00'; c.fillRect(-13, -13, 26, 26); c.fillStyle = '#b77a2a'; c.fillRect(-3, -13, 6, 26); } else if (kind === 1) { c.fillStyle = '#d8372b'; c.fillRect(-9, -15, 18, 30); c.fillStyle = '#dfe8ea'; c.fillRect(-9, -15, 18, 5); c.fillRect(-9, 10, 18, 5); } else { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, 0, 14, .35, 2.8); c.arc(0, -8, 14, 2.3, .85, true); c.fill(); } c.restore(); }
    c.save(); c.translate(bin, H - 100); c.fillStyle = '#1d5c3a'; c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 0); c.lineTo(31, 86); c.lineTo(-31, 86); c.fill(); c.fillStyle = '#2f8a57'; c.fillRect(-45, -9, 90, 14); c.strokeStyle = '#174a2e'; c.lineWidth = 4; [-16, 0, 16].forEach(x => { c.beginPath(); c.moveTo(x, 16); c.lineTo(x * .82, 76); c.stroke(); }); c.restore();
    if (pop) { s.font(20, 800); c.textAlign = 'center'; c.fillStyle = '#0c1f25'; c.globalAlpha = clamp(pop.t * 3, 0, 1); c.fillText(pop.m, clamp(pop.x, 60, W - 60), H - 124 - (.6 - pop.t) * 70); c.globalAlpha = 1; }
    if (mode !== 'play') { c.fillStyle = 'rgb(8 44 54/.72)'; c.fillRect(0, 0, W, H); c.fillStyle = C.white; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `850 ${Math.min(76, 60 * s.u)}px Archivo, Arial`; c.fillText(mode === 'over' ? `${score} caught` : 'TrashFall', W / 2, H * .42); s.font(18, 550); c.fillText(mode === 'over' ? 'Tap or press space to try again' : 'Tap, or press space, to start', W / 2, H * .42 + 62 * Math.min(s.u, 1.5)); }
  }
  stats(); loop(el, dt => { step(dt); draw(); }); s.start(draw);
  auto(el, async hold => {
    start(true); q.play.textContent = 'Play it yourself'; say('Playing by itself. Your turn whenever you like.');
    while (mode === 'play') await hold(300); await hold(2500);
  }, () => { if (bot) { bot = false; mode = 'ready'; score = 0; lives = 3; stats(); say(''); q.play.textContent = 'Start the game'; } });
}
