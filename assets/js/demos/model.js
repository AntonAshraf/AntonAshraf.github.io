// A 3D model to turn around and take apart. The parts and their text come from `model:` in the project file.
import * as T from '../film/three.min.js';
import { uav, rov, cart } from '../film/models.js';
import { calm, clamp, lerp, all, bind, loop } from './kit.js';

const V = (x, y, z) => new T.Vector3(x, y, z), away = k => m => V(Math.sign(m.position.x) * k, 0, 0);
// yaw and pitch of the camera, its distance, the point it looks at;
// parts: where the number sits, the angle that shows the part best, and where the part moves when taken apart
const KIT = {
  uav: { make: uav, view: [2.45, .28], far: 10.6, mid: [0, .15, .5], parts: {
    camera: { at: [0, -.5, -.4], view: [2.5, -.42], out: [0, -1.5, 0] }, body: { at: [.3, .1, .9], view: [1.9, .2], out: [0, 0, 0] },
    wing: { at: [2.2, .55, -.85], view: [2.7, .6], out: [0, 1.35, 0] }, tail: { at: [0, 1.1, 3.6], view: [1.05, .3], out: [0, .25, 1.4] },
    prop: { at: [0, 0, -2.6], view: [2.75, .1], out: [0, 0, -1.2] }, gear: { at: [.85, -.88, -1.4], view: [2.3, 0], out: [0, -.95, -.5] } } },
  rov: { make: rov, view: [2.55, .22], far: 5.7, mid: [0, .15, 0], parts: {
    lens: { at: [0, .1, -.95], view: [2.95, .08], out: [0, 0, -.85] }, tube: { at: [0, .1, .1], view: [.4, .2], out: [0, 0, 0] },
    tether: { at: [.03, 1.35, .95], view: [2.2, .2], out: [0, 1.25, 0] }, thrusters: { at: [1.2, 0, -.7], view: [2.2, .1], out: m => V(Math.sign(m.position.x) * (Math.abs(m.position.x) > 1 ? 1.15 : .15), Math.abs(m.position.x) > 1 ? 0 : .62, 0) },
    lamps: { at: [-.62, -.42, -1.2], view: [2.95, 0], out: [0, -.35, -.75] }, float: { at: [.75, .95, -.6], view: [2.5, .5], out: [0, 1.15, 0] },
    frame: { out: away(.62) }, gripper: { out: [0, -.35, -.7] } } },
  cart: { make: () => cart(true), view: [-.95, .26], far: 3.9, mid: [0, 1.12, 0], parts: {
    camera: { at: [0, 2.2, .02], view: [-1.1, .1], out: [0, .5, 0] }, items: { at: [-.05, 1.35, 0], view: [-.8, .5], out: [0, .62, 0] },
    edge: { at: [-.2, .46, -.05], view: [-1.2, .3], out: [-.8, -.04, 0] }, sensors: { at: [-.27, .63, -.5], view: [-1.3, -.22], out: [0, -.36, 0] },
    tablet: { at: [-.05, 1.5, .8], view: [-.3, .35], out: [0, .25, .5] } } }
};

export function mount(el) {
  const q = bind(el), stage = el.querySelector('.demo-stage'), canvas = q.stage, kit = KIT[el.dataset.model], picks = all(el, '[data-part]');
  let gl;
  try { gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { el.classList.add('flat'); return; }
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 60), body = kit.make();
  scene.add(body, new T.HemisphereLight('#dff4f6', '#2c5560', 1.9));
  const sun = new T.DirectionalLight('#fff1dc', 2.9); sun.position.set(4, 7, -5); scene.add(sun);
  const rim = new T.DirectionalLight('#8fc7cc', 1.6); rim.position.set(-5, 2, 6); scene.add(rim);

  // sort the shapes into parts
  const pieces = [], group = {};
  body.children.forEach(m => {
    const spec = kit.parts[m.part]; if (m.ghost && m.part === 'lamps') m.visible = false;
    if (!spec) return;
    pieces.push({ m, home: m.position.clone(), out: typeof spec.out === 'function' ? spec.out(m) : V(...spec.out) }); (group[m.part] ||= []).push(m);
  });
  const pts = {};
  const outline = name => pts[name] ||= (group[name] || []).flatMap(top => {
    const out = []; body.updateMatrixWorld(true);
    top.traverse(m => { const a = m.geometry && !m.ghost && m.geometry.attributes.position; if (a) for (let i = 0, n = Math.max(1, a.count / 60 | 0); i < a.count; i += n) out.push([m, V(a.getX(i), a.getY(i), a.getZ(i))]); });
    return out;
  });

  const pins = picks.map((b, i) => {
    const p = document.createElement('button'); p.type = 'button'; p.className = 'model-pin'; p.tabIndex = -1; p.textContent = i + 1; p.title = b.querySelector('b').textContent; p.setAttribute('aria-hidden', 'true');
    q.pins.append(p); p.onclick = () => pick(i); return p;
  });
  const frame = document.createElement('span'); frame.className = 'box'; frame.innerHTML = '<b></b>'; frame.setAttribute('aria-hidden', 'true'); q.pins.prepend(frame);
  const tag = frame.firstChild, rect = [0, 0, 0, 0];

  let W = 0, H = 0, yaw = kit.view[0] - (calm ? 0 : 1.1), pitch = kit.view[1], wantYaw = kit.view[0], wantPitch = pitch, far = kit.far, open = 0, wantOpen = 0, now = -1, idle = true, fresh = false, t = 0;
  const mid = V(...kit.mid), look = mid.clone(), aim = V(0, 0, 0), v = V(0, 0, 0);
  const place = i => { const s = kit.parts[picks[i].dataset.part], o = typeof s.out === 'function' ? s.out({ position: V(...s.at) }) : V(...s.out); return v.set(...s.at).addScaledVector(o, open); };

  function pick(i) {
    now = now === i ? -1 : i; idle = false; fresh = true;
    picks.forEach((b, k) => b.setAttribute('aria-pressed', k === now)); pins.forEach((b, k) => b.setAttribute('aria-pressed', k === now));
    const to = now < 0 ? kit.view : kit.parts[picks[now].dataset.part].view;
    wantYaw = to[0] + Math.round((yaw - to[0]) / (Math.PI * 2)) * Math.PI * 2; wantPitch = to[1];
    if (now >= 0) tag.textContent = picks[now].querySelector('b').textContent;
    if (calm) step(9);
  }
  picks.forEach((b, i) => b.onclick = () => pick(i));
  q.apart.onclick = () => { wantOpen = 1 - wantOpen; q.apart.textContent = wantOpen ? 'Put it together' : 'Take it apart'; if (calm) step(9); };
  let grab = null;
  canvas.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY, wantYaw, wantPitch]; idle = false; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!grab) return; wantYaw = grab[2] - (e.clientX - grab[0]) * .008; wantPitch = clamp(grab[3] + (e.clientY - grab[1]) * .006, -.75, 1.2); if (calm) step(9); });
  ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { grab = null; }));
  canvas.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-.3, 0], ArrowRight: [.3, 0], ArrowUp: [0, .2], ArrowDown: [0, -.2] }[e.key]; if (!k) return;
    e.preventDefault(); idle = false; wantYaw += k[0]; wantPitch = clamp(wantPitch + k[1], -.75, 1.2); if (calm) step(9);
  });

  function step(dt) {
    if (!W) return;
    t += dt; const k = 1 - Math.exp(-dt * 4.5);
    if (idle && !calm) wantYaw += dt * .16;
    yaw += (wantYaw - yaw) * k; pitch += (wantPitch - pitch) * k; open += (wantOpen - open) * (1 - Math.exp(-dt * 3.6));
    pieces.forEach(p => p.m.position.copy(p.home).addScaledVector(p.out, open));
    const u = body.userData; if (u.prop) u.prop.rotation.z = calm ? 1 : t * lerp(16, 1, open); if (u.props && !calm) u.props.forEach((p, i) => { p.rotation.z = t * (i % 2 ? 5 : -5); }); if (u.scan) { u.scan.uniforms.t.value = calm ? .3 : t * .35; u.scan.uniforms.on.value = 1 - open * .75; }
    aim.copy(mid); if (now >= 0) aim.lerp(place(now), .6);
    const tight = Math.max(1, 1.28 / (W / H)); look.lerp(aim, k); far += (kit.far * tight * (now >= 0 ? .74 : 1) * lerp(1, 1.32, open) - far) * k;
    cam.position.set(look.x + Math.sin(yaw) * Math.cos(pitch) * far, look.y + Math.sin(pitch) * far, look.z + Math.cos(yaw) * Math.cos(pitch) * far); cam.lookAt(look);
    gl.render(scene, cam);
    pins.forEach((p, i) => { place(i); const d = v.distanceTo(cam.position) - far; v.project(cam); p.style.transform = `translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * H}px)`; p.style.opacity = i === now ? 0 : d > kit.far * .06 ? .45 : 1; });
    if (now >= 0) {
      let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
      for (const [m, a] of outline(picks[now].dataset.part)) { v.copy(a).applyMatrix4(m.matrixWorld).project(cam); if (v.z > 1) continue; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const g = 10, to = [clamp((x0 + 1) / 2 * W - g, 8, W - 60), clamp((1 - y1) / 2 * H - g, 34, H - 40), clamp((x1 + 1) / 2 * W + g, 60, W - 8), clamp((1 - y0) / 2 * H + g, 40, H - 8)];
      if (fresh) { const s = 70; [-s, -s, s, s].forEach((d, i) => { rect[i] = to[i] + d; }); fresh = false; }
      to.forEach((a, i) => { rect[i] += (a - rect[i]) * (1 - Math.exp(-dt * 9)); });
      frame.style.transform = `translate(${rect[0]}px,${rect[1]}px)`; frame.style.width = rect[2] - rect[0] + 'px'; frame.style.height = rect[3] - rect[1] + 'px';
    }
    frame.style.opacity = now >= 0 ? 1 : 0;
  }
  new ResizeObserver(() => {
    W = stage.clientWidth; H = stage.clientHeight; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); step(calm ? 9 : 0);
  }).observe(stage);
  canvas.addEventListener('webglcontextlost', () => el.classList.add('flat'));
  loop(el, dt => { if (!calm) step(dt); });
}
