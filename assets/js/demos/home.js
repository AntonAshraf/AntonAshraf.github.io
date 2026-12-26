// Follows the main loop of SmartHome.c: card, then fire, then laser, one at a time.
import { stage, loop, C, clamp, lerp, all, bind, calm, auto } from './kit.js';

export function mount(el) {
  const q = bind(el), s = stage(q.stage, w => w < 560 ? [620, 420] : [860, 540]), { c } = s;
  const pin = { green: 0, red: 0, blue: 0, buzzer: 0, fan: 0, door: 0 }, NAMES = { green: 'Green LED', red: 'Red LED', blue: 'Blue LED', buzzer: 'Buzzer', fan: 'Fan', door: 'Door servo' };
  let card = null, fire = false, thief = false, busy = false, door = 0, spin = 0, speed = 0, t = 0, cardT = 0, walker = 0, turn = 0;
  const HALT = {}, sleep = ms => { const mine = turn; return new Promise((ok, no) => setTimeout(() => mine === turn ? ok() : no(HALT), ms)); }, lcd = (a, b = '') => { q.lcd.textContent = a + '\n' + b; };
  const set = o => { Object.assign(pin, o); q.pins.innerHTML = Object.keys(NAMES).map(k => `<li${pin[k] ? '' : ' data-off'}><span>${NAMES[k]}</span><span>${k === 'door' ? (pin.door ? 'open' : 'closed') : pin[k] ? 'on' : 'off'}</span></li>`).join(''); };
  const buttons = () => { q.fire.textContent = fire ? 'Put out the fire' : 'Light a fire'; q.fire.setAttribute('aria-pressed', fire); };
  const idle = () => { set({ green: 0, red: 0, blue: 0, buzzer: 0, fan: 0, door: 0 }); lcd('  Happy House'); };

  async function run() { if (busy) return; busy = true; try { await work(); busy = false; } catch (e) { if (e !== HALT) throw e; } }
  async function work() {
    while (card || fire || thief) {
      if (card) {
        const n = card; cardT = 1; lcd(' Card Detected!', '   ' + n); await sleep(1500);
        if (n[0] === '1') { lcd(' Card Detected!', ' Welcome Home!'); set({ green: 1, buzzer: 1 }); await sleep(900); set({ buzzer: 0, door: 1 }); await sleep(2600); set({ door: 0 }); }
        else { lcd(' Card Detected!', ' Access Denied!'); set({ red: 1 }); for (let i = 0; i < 4; i++) { set({ buzzer: 1 }); await sleep(150); set({ buzzer: 0 }); await sleep(150); } set({ red: 0 }); }
        await sleep(900); card = null; idle();
      }
      if (fire) { set({ blue: 1, fan: 1, buzzer: 1 }); lcd('Fire Alarm!', 'Evacuate Now!'); while (fire && !card && !thief) await sleep(120); idle(); }
      if (thief) { lcd('Thief detected!!', 'Call 911'); for (let i = 0; i < 3; i++) { set({ green: 1, red: 1, blue: 1, buzzer: 1 }); await sleep(280); set({ green: 0, red: 0, blue: 0, buzzer: 0 }); await sleep(180); } await sleep(700); thief = false; idle(); }
    }
  }
  // the visitor took over: drop whatever the auto play was doing, keep a fire burning
  const handOver = () => { turn++; busy = false; card = null; thief = false; walker = cardT = 0; idle(); if (fire) run(); };
  q.known.onclick = () => { card = card || '1234567890'; run(); }; q.unknown.onclick = () => { card = card || '2718281828'; run(); };
  q.fire.onclick = () => { fire = !fire; buttons(); run(); }; q.laser.onclick = () => { thief = true; walker = 1; run(); };

  function draw() {
    const { W, H, u } = s, k = Math.min(W / 860, H / 540) * (W < 700 ? 1.08 : 1); c.fillStyle = '#062630'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H - 58 * k); c.scale(k, k);
    c.fillStyle = C.field; c.fillRect(-700, 0, 1400, 200);
    // walls of laser-cut board
    c.fillStyle = '#c99a63'; c.beginPath(); c.moveTo(-300, 0); c.lineTo(-300, -270); c.lineTo(0, -400); c.lineTo(300, -270); c.lineTo(300, 0); c.fill();
    c.fillStyle = '#f0dcc0'; c.beginPath(); c.moveTo(-284, 0); c.lineTo(-284, -262); c.lineTo(0, -384); c.lineTo(284, -262); c.lineTo(284, 0); c.fill();
    if (fire) { const g = c.createRadialGradient(150, -40, 10, 150, -40, 260); g.addColorStop(0, 'rgb(255 110 30/.55)'); g.addColorStop(1, 'rgb(255 110 30/0)'); c.fillStyle = g; c.fillRect(-284, -300, 568, 300); }
    c.strokeStyle = '#a87a48'; c.lineWidth = 3; for (let x = -290; x < 300; x += 40) { c.fillStyle = '#a87a48'; c.fillRect(x, -276, 20, 8); }
    c.fillStyle = '#c99a63'; c.fillRect(-40, -262, 10, 262);
    // door on the left, hinged; servo above; reader beside it
    c.fillStyle = '#062630'; c.fillRect(-232, -176, 100, 176); c.fillStyle = C.duck; c.globalAlpha = .16 * door; c.fillRect(-232, -176, 100, 176); c.globalAlpha = 1;
    const a = door * 1.25, dw = 100 * Math.cos(a), sk = 26 * Math.sin(a); c.fillStyle = '#8a5a30'; c.beginPath(); c.moveTo(-232, -176); c.lineTo(-232 + dw, -176 + sk * .6); c.lineTo(-232 + dw, sk); c.lineTo(-232, 0); c.fill(); c.fillStyle = C.duck; c.beginPath(); c.arc(-232 + dw * .86, -84 + sk * .8, 6, 0, 7); c.fill();
    c.fillStyle = C.dark; c.fillRect(-242, -206, 40, 24); c.save(); c.translate(-222, -194); c.rotate(-a); c.fillStyle = C.white; c.fillRect(-4, -4, 32, 8); c.restore();
    c.fillStyle = '#0b4ea2'; c.fillRect(-112, -128, 52, 40); c.strokeStyle = C.white; c.lineWidth = 2; [6, 12].forEach(r => { c.beginPath(); c.arc(-86, -108, r, 0, 7); c.stroke(); });
    if (cardT > 0) { const m = Math.sin(cardT * Math.PI); c.save(); c.translate(-86 + (1 - m) * 30, -100 + (1 - m) * 90); c.rotate(-.12); c.globalAlpha = Math.min(1, m * 2); c.fillStyle = card && card[0] === '2' ? '#d8372b' : C.white; c.beginPath(); c.roundRect(-34, -21, 68, 42, 5); c.fill(); c.fillStyle = C.mid; c.fillRect(-26, 4, 34, 6); c.restore(); }
    // LCD on the center wall
    c.fillStyle = C.dark; c.fillRect(6, -238, 160, 56); c.fillStyle = '#a8c93a'; c.fillRect(13, -231, 146, 42); c.fillStyle = '#1c2a05'; c.font = '600 14px ui-monospace, Menlo, Consolas, monospace'; c.textAlign = 'left'; c.textBaseline = 'top'; q.lcd.textContent.split('\n').forEach((l, i) => c.fillText(l, 17, -227 + i * 18));
    // LEDs and buzzer
    [['green', '#38c172'], ['red', '#ff4433'], ['blue', '#3ea6ff']].forEach(([n, col], i) => { const x = 20 + i * 34; if (pin[n]) { const g = c.createRadialGradient(x, -160, 2, x, -160, 42); g.addColorStop(0, col); g.addColorStop(1, 'transparent'); c.globalAlpha = .75; c.fillStyle = g; c.fillRect(x - 44, -204, 88, 88); c.globalAlpha = 1; } c.fillStyle = pin[n] ? col : '#8a7a66'; c.beginPath(); c.arc(x, -160, 9, 0, 7); c.fill(); });
    c.fillStyle = C.dark; c.beginPath(); c.arc(140, -160, 14, 0, 7); c.fill(); c.fillStyle = '#54666b'; c.beginPath(); c.arc(140, -160, 4, 0, 7); c.fill(); if (pin.buzzer) { c.strokeStyle = C.hot; c.lineWidth = 3.5; [22, 31].forEach(r => { c.beginPath(); c.arc(140, -160, r, -.7, .7); c.stroke(); }); }
    // fan
    c.save(); c.translate(236, -214); c.fillStyle = C.dark; c.beginPath(); c.arc(0, 0, 35, 0, 7); c.fill(); c.rotate(spin); c.fillStyle = C.teal; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.ellipse(15, 5, 15, 8, .35, 0, 7); c.fill(); } c.fillStyle = C.white; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); c.restore();
    // stove, flame, flame sensor
    c.fillStyle = C.mid; c.fillRect(112, -62, 84, 62); c.fillStyle = C.dark; c.fillRect(122, -42, 64, 32); c.fillStyle = '#b3261e'; c.fillRect(224, -108, 24, 15); c.fillStyle = fire ? C.duck : C.dark; c.fillRect(216, -105, 9, 9);
    if (fire) [[0, 1, C.hot], [2, .62, C.duck]].forEach(([o, z, col]) => { const f = Math.sin(t * 9 + o) * 6; c.fillStyle = col; c.beginPath(); c.moveTo(154 - 25 * z, -62); c.quadraticCurveTo(154 - 34 * z, -98 * z - 10, 154 + f, -62 - 76 * z); c.quadraticCurveTo(154 + 36 * z, -98 * z - 10, 154 + 25 * z, -62); c.fill(); });
    // laser across the yard
    const cut = walker > 0 && walker < .75, X = lerp(420, -20, 1 - walker) ; c.fillStyle = C.dark; c.fillRect(300, -44, 22, 16); c.fillRect(398, -46, 15, 20);
    c.strokeStyle = '#ff2f2f'; c.lineWidth = 3; c.shadowColor = '#ff2f2f'; c.shadowBlur = 9; c.beginPath(); c.moveTo(398, -36); c.lineTo(thief && cut ? 368 : 322, -36); c.stroke(); c.shadowBlur = 0;
    if (walker > 0) { const m = 1 - Math.abs(walker - .5) * 2, y = 0; c.save(); c.globalAlpha = clamp(m * 5, 0, 1); c.translate(362 + (walker - .5) * 60, y); c.fillStyle = '#101820'; c.beginPath(); c.arc(0, -92, 13, 0, 7); c.fill(); c.beginPath(); c.roundRect(-13, -78, 26, 44, 9); c.fill(); const g = Math.sin(t * 8) * 9; c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = '#101820'; c.beginPath(); c.moveTo(-3, -38); c.lineTo(-7 - g, -3); c.moveTo(3, -38); c.lineTo(7 + g, -3); c.stroke(); c.lineCap = 'butt'; c.fillStyle = '#f0dcc0'; c.fillRect(-10, -96, 16, 5); c.restore(); }
    // names of the parts
    c.fillStyle = '#5c3d1f'; c.font = `600 ${13 * Math.max(1, u / k * .92)}px Archivo, Arial`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; if (W > 700) { c.fillText('RFID reader', -86, -138); c.fillText('servo', -176, -188); c.fillText('flame sensor', 236, -116); }
    c.restore();
  }
  loop(el, dt => {
    t += dt; door += (pin.door - door) * Math.min(1, dt * 5); speed += ((pin.fan ? 16 : 0) - speed) * Math.min(1, dt * 1.6); spin += speed * dt;
    cardT = Math.max(0, cardT - dt * .7); walker = Math.max(0, walker - dt * .5); draw();
  });
  idle(); buttons(); s.start(draw);
  const rest = async hold => { while (busy) await hold(120); await hold(1100); };
  auto(el, async hold => {
    await hold(700); q.known.onclick(); await rest(hold); q.unknown.onclick(); await rest(hold);
    q.fire.onclick(); await hold(3400); q.fire.onclick(); await rest(hold); q.laser.onclick(); await rest(hold);
  }, handOver);
}
