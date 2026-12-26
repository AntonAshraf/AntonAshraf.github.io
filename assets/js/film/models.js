// The three machines in the opening film and the project pages, built from simple shapes.
// `part` names the piece a shape belongs to, so the project page can take the model apart.
import * as T from './three.min.js';

const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .62, metalness: .05, ...o });
const add = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const me = new T.Mesh(geo, m);
  me.position.set(x, y, z); me.rotation.set(rx, ry, rz);
  me.castShadow = true; me.part = g.part; g.add(me);
  return me;
};
const poly = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return s; };
const slab = (shape, depth, bevel = 0) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 20 });

// A boxy body from rectangles [z, width, height, y]
function loft(secs) {
  const v = [], q = (a, b, c, d) => v.push(...a, ...b, ...c, ...a, ...c, ...d);
  const ring = ([z, w, h, y]) => [[-w / 2, y - h / 2, z], [w / 2, y - h / 2, z], [w / 2, y + h / 2, z], [-w / 2, y + h / 2, z]];
  const rs = secs.map(ring);
  rs.slice(1).forEach((b, i) => { const a = rs[i]; for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; q(a[k], a[n], b[n], b[k]); } });
  const f = rs[0], l = rs[rs.length - 1];
  q(f[3], f[2], f[1], f[0]); q(l[0], l[1], l[2], l[3]);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}

// RobEn's fixed-wing aircraft: white box fuselage, high wing with blue panels, tall fin
export function uav() {
  const g = new T.Group(), white = mat('#f6f4ef'), blue = mat('#2f6d9e'), navy = mat('#0d1f33'), gray = mat('#b9b5ab'), hot = mat('#ff5a1f');
  g.part = 'body';
  add(g, loft([[-2.35, .44, .46, -.02], [-2.1, .6, .62, 0], [.1, .62, .7, .02], [1.1, .46, .54, .06], [3.75, .13, .2, .2]]), white);
  add(g, loft([[-2.36, .62, .1, .3], [-1.75, .64, .12, .34], [-1.3, .64, .05, .38]]), navy);
  add(g, new T.BoxGeometry(.635, .1, 2.6), hot, 0, -.12, -.75);
  g.part = 'wing';
  // wing: airfoil section, extruded along the span
  const foil = [[-.62, .02], [-.56, .11], [-.3, .16], [.1, .13], [.62, .01], [.1, -.01], [-.5, -.03]];
  const span = (w, m, x, grow = 0) => {
    const ge = slab(poly(foil.map(([a, b]) => [a * (1 + grow), b * (1 + grow * 3)])), w); ge.rotateY(-Math.PI / 2);
    return add(g, ge, m, x + w / 2, .4, -.85);
  };
  span(7.4, white, 0);
  [[-2.95, 1.1], [-.95, .95], [.95, .95], [2.95, 1.1]].forEach(([x, w]) => span(w, blue, x, .006));
  const lead = slab(poly([[-.63, .02], [-.57, .115], [-.44, .15], [-.44, -.035], [-.52, -.035]]), 7.42); lead.rotateY(-Math.PI / 2);
  add(g, lead, navy, 3.71, .4, -.85);
  // tail
  g.part = 'tail';
  add(g, new T.BoxGeometry(2.5, .05, .62), white, 0, .22, 3.25);
  add(g, new T.BoxGeometry(2.5, .045, .3), gray, 0, .22, 3.71);
  const fin = slab(poly([[2.75, .25], [3.55, 1.45], [3.75, 1.5], [3.72, .25]]), .06); fin.rotateY(-Math.PI / 2); add(g, fin, white, .03, 0, 0);
  const edge = slab(poly([[2.45, .25], [3.42, 1.47], [3.56, 1.47], [2.95, .25]]), .068); edge.rotateY(-Math.PI / 2); add(g, edge, navy, .034, 0, 0);
  const rud = slab(poly([[3.74, .25], [3.77, 1.5], [4.05, 1.42], [4.05, .25]]), .05); rud.rotateY(-Math.PI / 2); add(g, rud, gray, .025, 0, 0);
  // undercarriage
  g.part = 'gear';
  [-1, 1].forEach(s => {
    const c = new T.CatmullRomCurve3([[.2 * s, -.3, -1.3], [.55 * s, -.42, -1.35], [.78 * s, -.85, -1.4]].map(a => new T.Vector3(...a)));
    add(g, new T.TubeGeometry(c, 10, .035, 6), navy);
    add(g, new T.CylinderGeometry(.2, .2, .11, 20), navy, .85 * s, -.88, -1.4, 0, 0, Math.PI / 2);
    add(g, new T.CylinderGeometry(.09, .09, .12, 12), gray, .85 * s, -.88, -1.4, 0, 0, Math.PI / 2);
  });
  // camera under the body
  g.part = 'camera';
  add(g, new T.SphereGeometry(.17, 18, 12), navy, 0, -.4, -.35);
  add(g, new T.CylinderGeometry(.075, .075, .08, 16), mat('#8fd3e0', { emissive: '#2a7f90' }), 0, -.5, -.42, .5);
  const prop = new T.Group(); prop.part = 'prop'; prop.position.set(0, 0, -2.5); g.add(prop);
  add(prop, new T.ConeGeometry(.12, .28, 16), hot, 0, 0, -.06, -Math.PI / 2);
  add(prop, new T.BoxGeometry(1.7, .11, .03), navy);
  const disc = add(prop, new T.CircleGeometry(.86, 40), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .12, side: T.DoubleSide, depthWrite: false }));
  disc.castShadow = false; disc.ghost = true;
  g.userData = { prop, box: new T.Box3(new T.Vector3(-3.7, -1.05, -2.6), new T.Vector3(3.7, 1.5, 4)) };
  return g;
}

// Underwater robot: foam float, open frame, clear tube with electronics, thrusters, lamps
export function rov() {
  const g = new T.Group(), foam = mat('#ff5a1f'), black = mat('#17343d', { roughness: .5 }), white = mat('#eef4f4'), steel = mat('#9fb4ba', { metalness: .6, roughness: .3 });
  g.part = 'float';
  const top = new T.Shape(); top.moveTo(-.85, -1.05); top.lineTo(.85, -1.05); top.quadraticCurveTo(1.02, -1.05, 1.02, -.85); top.lineTo(1.02, .95); top.quadraticCurveTo(1.02, 1.15, .82, 1.15); top.lineTo(-.82, 1.15); top.quadraticCurveTo(-1.02, 1.15, -1.02, .95); top.lineTo(-1.02, -.85); top.quadraticCurveTo(-1.02, -1.05, -.85, -1.05);
  [[-.42, .1], [.42, .1]].forEach(([x, y]) => { const h = new T.Path(); h.absarc(x, y, .29, 0, Math.PI * 2); top.holes.push(h); });
  const tg = slab(top, .34, .07); tg.rotateX(Math.PI / 2); add(g, tg, foam, 0, .92, 0);
  add(g, new T.BoxGeometry(.5, .02, .5), white, 0, 1.0, .82);
  g.part = 'frame';
  const side = poly([[-1.2, -.7], [1.2, -.7], [1.2, -.45], [.95, .5], [-.95, .5], [-1.2, -.45]]);
  [[-.45, -.1, .26], [.45, -.1, .26]].forEach(([x, y, r]) => { const h = new T.Path(); h.absarc(x, y, r, 0, Math.PI * 2); side.holes.push(h); });
  [-1, 1].forEach(s => { const sg = slab(side, .07); sg.rotateY(Math.PI / 2); add(g, sg, black, s * .92 - .035, 0, 0); });
  [-.95, .95].forEach(z => add(g, new T.CylinderGeometry(.045, .045, 1.8, 10), steel, 0, -.6, z, 0, 0, Math.PI / 2));
  // electronics tube
  g.part = 'tube';
  add(g, new T.CylinderGeometry(.33, .33, 1.5, 28, 1, true), mat('#bfe9f0', { transparent: true, opacity: .28, roughness: .1, side: T.DoubleSide, depthWrite: false }), 0, .02, .05, Math.PI / 2);
  add(g, new T.BoxGeometry(.4, .05, 1.2), mat('#0f6b3c'), 0, -.03, .1);
  for (let i = 0; i < 7; i++) add(g, new T.BoxGeometry(.09, .07, .1), i % 3 ? black : mat('#ffc93c', { emissive: '#a87400' }), (i % 2 - .5) * .2, .03, -.35 + i * .14);
  g.part = 'lens';
  add(g, new T.SphereGeometry(.33, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat('#c9f1f7', { transparent: true, opacity: .32, roughness: .05, depthWrite: false }), 0, .02, -.7, -Math.PI / 2);
  add(g, new T.CylinderGeometry(.13, .15, .24, 20), black, 0, .02, -.74, Math.PI / 2);
  add(g, new T.CylinderGeometry(.085, .085, .04, 20), mat('#5fd0e6', { emissive: '#1d8ea6' }), 0, .02, -.87, Math.PI / 2);
  // thrusters
  const props = [];
  const thruster = (x, y, z, rx, ry) => {
    const t = new T.Group(); t.part = 'thrusters'; t.position.set(x, y, z); t.rotation.set(rx, ry, 0); g.add(t);
    add(t, new T.TorusGeometry(.23, .045, 10, 28), black); add(t, new T.CylinderGeometry(.08, .08, .3, 12), steel, 0, 0, 0, Math.PI / 2);
    const p = new T.Group(); t.add(p); for (let i = 0; i < 3; i++) { const b = add(p, new T.BoxGeometry(.2, .09, .02), white, Math.cos(i * 2.094) * .11, Math.sin(i * 2.094) * .11, 0, .5, 0, i * 2.094); b.castShadow = false; }
    props.push(p);
  };
  thruster(-.42, .78, .1, Math.PI / 2, 0); thruster(.42, .78, .1, Math.PI / 2, 0);
  thruster(-1.2, .0, .7, 0, .7); thruster(1.2, .0, .7, 0, -.7); thruster(-1.2, .0, -.7, 0, -.7); thruster(1.2, .0, -.7, 0, .7);
  // lamps and beams
  const beam = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: 'varying float y;varying vec3 n,e;void main(){y=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying float y;varying vec3 n,e;void main(){float f=pow(abs(dot(n,e)),1.6);gl_FragColor=vec4(vec3(1.,.9,.68)*pow(y,2.2)*f*.3,1.);}'
  });
  const lamps = []; g.part = 'lamps';
  [-.62, .62].forEach(x => {
    add(g, new T.CylinderGeometry(.13, .11, .2, 18), black, x, -.42, -1.05, -Math.PI / 2);
    lamps.push(add(g, new T.CircleGeometry(.115, 22), new T.MeshBasicMaterial({ color: '#fff6dd' }), x, -.42, -1.16, 0, Math.PI));
    const c = new T.ConeGeometry(2.1, 9, 36, 1, true); c.translate(0, -4.5, 0);
    const b = add(g, c, beam, x, -.42, -1.16, Math.PI / 2 - .08, 0, x * -.05); b.castShadow = false; b.ghost = true;
  });
  // gripper
  g.part = 'gripper';
  add(g, new T.BoxGeometry(.1, .1, .7), steel, 0, -.62, -1.2); [-1, 1].forEach(s => add(g, new T.BoxGeometry(.05, .07, .36), foam, s * .1, -.62, -1.62, 0, s * .35));
  g.part = 'tether';
  const line = new T.CatmullRomCurve3([[0, .95, .7], [.1, 2.2, 1.5], [-1, 5, 2.6], [1.2, 11, 4.5], [0, 20, 6]].map(a => new T.Vector3(...a)));
  add(g, new T.TubeGeometry(line, 70, .035, 6), mat('#ffc93c', { emissive: '#7a5a10' }));
  g.userData = { props, lamps, box: new T.Box3(new T.Vector3(-1.45, -.8, -1.8), new T.Vector3(1.45, 1.05, 1.25)) };
  return g;
}

export function duck(s = 1) {
  const g = new T.Group(), y = mat('#ffc93c', { roughness: .35 }), o = mat('#ff5a1f'), k = mat('#0c1f25', { roughness: .2 });
  const b = add(g, new T.SphereGeometry(.2, 28, 20), y, 0, .15, 0); b.scale.set(.95, .78, 1.2);
  const t = add(g, new T.ConeGeometry(.09, .2, 16), y, 0, .24, .22, .9); t.scale.x = 1.3;
  add(g, new T.SphereGeometry(.135, 24, 18), y, 0, .37, -.1);
  const p = add(g, new T.ConeGeometry(.065, .13, 16), o, 0, .345, -.25, -Math.PI / 2); p.scale.z = .5; p.scale.x = 1.25;
  [-1, 1].forEach(i => { add(g, new T.SphereGeometry(.02, 10, 8), k, i * .06, .41, -.21); const w = add(g, new T.SphereGeometry(.12, 16, 12), y, i * .17, .18, .04); w.scale.set(.35, .6, 1.1); });
  g.scale.setScalar(s);
  return g;
}

function label(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const pack = (w, h, d, bg, fg, word) => {
  const face = label(256, Math.round(256 * h / w), (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.fillRect(0, H * .62, W, H * .38);
    c.beginPath(); c.arc(W / 2, H * .62, W * .27, 0, 7); c.fill();
    c.font = `800 ${W * .24}px Archivo, Arial`; c.textAlign = 'center'; c.fillText(word, W / 2, H * .22);
  });
  const g = new T.Group(), s = mat(bg), f = mat('#fff', { map: face });
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), [s, s, s, s, f, f]); m.position.y = h / 2; m.castShadow = true; g.add(m);
  return g;
};

// Ducky Cart, after the real one: black basket, yellow back panel and handle, a scanning camera
// on each side, light bar with speakers at the front, tablet on the handle, weighing floor
export function cart(kit) {
  const g = new T.Group(), black = mat('#313c40', { metalness: .25, roughness: .5 }), dark = mat('#0c1f25', { roughness: .4 }), yellow = mat('#ffc61a', { roughness: .45 }), gray = mat('#7d8d92', { metalness: .4, roughness: .4 });
  const V = (x, y, z) => new T.Vector3(x, y, z), sets = { black: [], yellow: [] };
  const bar = (a, b, r = .011, set = 'black') => sets[set].push([a, b, r]);
  const lo = { x: .36, f: -.62, b: .5 }, hi = { x: .5, f: -.88, b: .62 }, Y0 = .66, Y1 = 1.3;
  const at = (k, sx, sz) => V(sx * (lo.x + (hi.x - lo.x) * k), Y0 + (Y1 - Y0) * k, sz < 0 ? lo.f + (hi.f - lo.f) * k : lo.b + (hi.b - lo.b) * k);
  const mix = (a, b, t) => a.clone().lerp(b, t);
  const wall = (a, b, n, set, rows, r) => {
    for (let i = 0; i <= n; i++) bar(mix(at(0, ...a), at(0, ...b), i / n), mix(at(1, ...a), at(1, ...b), i / n), i % n ? r : .017, set);
    for (let k = 0; k <= rows; k++) bar(at(k / rows, ...a), at(k / rows, ...b), k === rows ? .024 : r, set);
  };
  wall([-1, -1], [-1, 1], 14, 'black', 6, .009); wall([1, -1], [1, 1], 14, 'black', 6, .009); wall([-1, -1], [1, -1], 8, 'black', 6, .009); wall([-1, 1], [1, 1], 8, 'yellow', 6, .013);
  [-1, 1].forEach(s => {
    bar(V(s * .34, .22, -.62), V(s * .38, .22, .56), .022); bar(V(s * .38, .22, .56), V(s * .46, 1.34, .74), .024); bar(V(s * .34, .22, -.62), V(s * .36, .66, -.2), .02); bar(V(s * .46, 1.34, .74), V(s * .46, 1.38, .88), .024, 'yellow');
  });
  bar(V(-.34, .22, -.62), V(.34, .22, -.62), .02); bar(V(-.38, .22, .56), V(.38, .22, .56), .02);
  g.part = 'frame'; const o = new T.Object3D(), up = V(0, 1, 0);
  Object.entries(sets).forEach(([k, bars]) => {
    const im = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 8), k === 'black' ? black : yellow, bars.length);
    bars.forEach(([a, b, r], i) => { const d = b.clone().sub(a); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(up, d.clone().normalize()); o.scale.set(r, d.length(), r); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = true; im.part = 'frame'; g.add(im);
  });
  // child seat flaps and handle
  [-.2, .2].forEach(x => add(g, new T.BoxGeometry(.34, .3, .02), yellow, x, 1.1, .6, -.18)); add(g, new T.CylinderGeometry(.032, .032, 1, 14), yellow, 0, 1.38, .9, 0, 0, Math.PI / 2);
  const wheels = [];
  [[-.34, -.6], [.34, -.6], [-.38, .54], [.38, .54]].forEach(([x, z]) => {
    wheels.push(add(g, new T.CylinderGeometry(.09, .09, .05, 20), dark, x, .09, z, 0, 0, Math.PI / 2)); add(g, new T.BoxGeometry(.075, .12, .03), gray, x, .17, z);
  });
  // weighing floor
  g.part = 'scale'; add(g, new T.BoxGeometry(.7, .03, 1.08), dark, 0, .665, -.06);
  // scanning cameras on the rim, each looking across the basket
  g.part = 'camera';
  const scan = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 }, on: { value: 1 } },
    vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float y;uniform float t,on;void main(){float s=smoothstep(.06,0.,abs(fract(t)-(1.-y)));gl_FragColor=vec4(1.,.102,.014,(.03+.16*y*y+s*.4)*on);\n#include <colorspace_fragment>\n}'
  });
  [-1, 1].forEach(s => {
    add(g, new T.BoxGeometry(.07, .15, .13), dark, s * .47, 1.4, .42, 0, s * -.5, s * .12); add(g, new T.CylinderGeometry(.03, .034, .05, 18), mat('#8fd3e0', { emissive: '#1d6f80' }), s * .425, 1.4, .39, 0, s * -.5, Math.PI / 2);
    const view = new T.ConeGeometry(.24, .66, 4, 1, true); view.rotateY(Math.PI / 4); view.translate(0, -.33, 0);
    const beam = add(g, view, scan, s * .41, 1.4, .38, 0, s * -.5, s * -1.35); beam.castShadow = false; beam.ghost = true;
  });
  // light bar and speakers
  g.part = 'light';
  const glow = label(256, 32, (c, W, H) => { const l = c.createLinearGradient(0, 0, W, 0); ['#c9a4ff', '#fff', '#ffb3e6', '#a9c8ff', '#fff', '#d6a4ff'].forEach((k, i) => l.addColorStop(i / 5, k)); c.fillStyle = l; c.fillRect(0, 0, W, H); }), led = new T.MeshBasicMaterial({ map: glow });
  add(g, new T.BoxGeometry(.9, .15, .09), dark, 0, 1.33, -.86); [-1, 1].forEach(s => { const p = add(g, new T.PlaneGeometry(.62, .1), led, 0, 1.33, -.86 + s * .047, 0, s < 0 ? Math.PI : 0); p.castShadow = false; });
  [-1, 1].forEach(s => { for (let i = 0; i < 9; i++) add(g, new T.SphereGeometry(.007, 6, 5), gray, s * (.35 + (i % 3) * .026), 1.305 + (i / 3 | 0) * .026, -.812).castShadow = false; });
  // navigation camera on top of the light bar, looking up at markers on the ceiling
  g.part = 'nav'; add(g, new T.CylinderGeometry(.035, .04, .04, 18), dark, 0, 1.42, -.86); add(g, new T.CylinderGeometry(.022, .022, .015, 18), mat('#8fd3e0', { emissive: '#1d6f80' }), 0, 1.446, -.86);
  if (kit) {
    const tag = label(160, 160, (c, W) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, W); c.fillStyle = '#000'; c.fillRect(16, 16, 128, 128); c.fillStyle = '#fff'; [[1, 1], [2, 1], [4, 1], [1, 2], [4, 2], [2, 3], [3, 3], [1, 4], [4, 4], [3, 4]].forEach(([x, y]) => c.fillRect(16 + x * 21.3, 16 + y * 21.3, 21.6, 21.6)); });
    add(g, new T.BoxGeometry(.42, .02, .42), [0, 1, 2, 3, 4, 5].map(k => k === 3 ? new T.MeshBasicMaterial({ map: tag }) : mat('#f1f8f8')), 0, 2.2, -.86);
    const look = new T.ConeGeometry(.24, .74, 4, 1, true); look.rotateY(Math.PI / 4); look.rotateX(Math.PI); const up2 = add(g, look, scan, 0, 1.82, -.86); up2.castShadow = false; up2.ghost = true;
  }
  // tablet on the handle
  const screen = label(360, 230, (c, W, H) => {
    c.fillStyle = '#f1f8f8'; c.fillRect(0, 0, W, H); c.fillStyle = '#0b3a46'; c.font = '800 28px Archivo, Arial'; c.fillText('Shopping cart', 18, 40);
    c.font = '600 22px Archivo, Arial'; ['Rubber duck', 'Milk', 'Cereal'].forEach((t, i) => { c.fillStyle = '#ffc93c'; c.fillRect(18, 62 + i * 40, 24, 24); c.fillStyle = '#0b3a46'; c.fillText(t, 52, 82 + i * 40); c.fillRect(210, 70 + i * 40, 50, 9); }); c.fillStyle = '#2458d8'; c.fillRect(280, 62, 62, 120); c.fillRect(18, 192, 100, 24);
  });
  const tab = new T.Group(); tab.part = 'tablet'; tab.position.set(-.2, 1.55, .9); tab.rotation.set(-.7, .12, 0); g.add(tab);
  add(tab, new T.BoxGeometry(.46, .31, .03), dark); add(tab, new T.PlaneGeometry(.42, .27), new T.MeshBasicMaterial({ map: screen }), 0, 0, .017);
  // groceries: [object, x, z, y, turn]
  const items = [
    [pack(.24, .42, .24, '#f1f8f8', '#2f6d9e', 'milk'), -.04, .02, .68, .25], [pack(.34, .5, .12, '#ff5a1f', '#ffc93c', 'cereal'), .04, -.5, .68, -.2],
    [pack(.17, .36, .17, '#ffc93c', '#ff5a1f', 'juice'), .27, -.2, .68, .5], [duck(1.3), -.04, .03, 1.1, 2.6]
  ].map(([m, x, z, y, r]) => { m.position.set(x, y, z); m.rotation.y = r; m.part = 'items'; g.add(m); return { m, y }; });
  if (kit) {
    const wood = mat('#b98a5a'), blue = mat('#2b2f86', { roughness: .4 });
    g.part = 'pi'; add(g, new T.BoxGeometry(.4, .015, .5), wood, .02, .42, -.02); add(g, new T.BoxGeometry(.24, .014, .17), mat('#0f6b3c'), -.04, .47, .12); add(g, new T.BoxGeometry(.24, .014, .16), blue, -.04, .53, .12);
    add(g, new T.BoxGeometry(.18, .025, .02), dark, -.04, .548, .05); [-.13, -.13, -.13].forEach((x, i) => add(g, new T.BoxGeometry(.025, .035, .035), mat('#f1f8f8'), x, .553, .09 + i * .045)); add(g, new T.BoxGeometry(.07, .02, .05), mat('#1f9a62'), -.06, .556, .13);
    g.part = 'battery'; add(g, new T.BoxGeometry(.26, .13, .16), mat('#2458d8', { roughness: .45 }), .02, .5, -.15);
  }
  g.userData = { wheels, scan, items, led, box: new T.Box3(V(-.58, 0, -1), V(.58, 1.78, 1.05)) };
  return g;
}

// The cart's circuit board on a Raspberry Pi, laid out like the real second version. Units: 1 = 2 cm
export function pcb() {
  const g = new T.Group(), X = mm => (mm - 42.1) / 20, Z = mm => (mm - 28.4) / 20, blue = mat('#26297c', { roughness: .38 }), pin = mat('#d9c06a', { metalness: .7, roughness: .3 }), black = mat('#15191d', { roughness: .5 }), white = mat('#f4f6f5'), green = mat('#5fae4e'), silver = mat('#b9c4c8', { metalness: .7, roughness: .3 }), hot = mat('#d8921f');
  const put = (geo, m, x, z, y = 0, ...r) => add(g, geo, m, X(x), y, Z(z), ...r), T0 = .04;
  g.part = 'board'; const o = poly([[0, 0], [84.2, 0], [84.2, 56.9], [79, 56.9], [79, 51], [42, 51], [42, 56.9], [0, 56.9]].map(([x, y]) => [X(x), -Z(y)])), b = new T.ExtrudeGeometry(o, { depth: .08, bevelEnabled: false }); b.rotateX(-Math.PI / 2); add(g, b, blue, 0, -.04, 0);
  [[3.5, 3.5], [24, 53.8], [3.5, 53.5], [81.5, 53.8]].forEach(([x, z]) => put(new T.CylinderGeometry(.1, .1, .085, 18), pin, x, z, 0));
  const mark = label(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.strokeStyle = c.fillStyle = '#c9c4ff'; c.lineWidth = 9; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(58, 128); c.quadraticCurveTo(74, 176, 128, 174); c.quadraticCurveTo(186, 172, 182, 122); c.quadraticCurveTo(150, 112, 128, 124); c.quadraticCurveTo(90, 140, 58, 128); c.stroke(); c.beginPath(); c.arc(158, 84, 30, 0, 7); c.stroke(); c.beginPath(); c.moveTo(188, 80); c.lineTo(208, 90); c.lineTo(188, 98); c.stroke(); c.beginPath(); c.arc(164, 78, 4, 0, 7); c.fill(); c.font = '700 32px Archivo, Arial'; c.textAlign = 'center'; c.fillText('Ducky Cart', 126, 226); });
  put(new T.PlaneGeometry(.95, .95), new T.MeshBasicMaterial({ map: mark, transparent: true }), 32, 31, .046, -Math.PI / 2).castShadow = false;
  // the copper you can see
  [[[8, 20], [20, 24]], [[8, 33], [20, 28]], [[8, 46], [20, 32]], [[17, 48], [20, 36]], [[37, 30], [44, 7]], [[60, 20], [56, 7]], [[66, 20], [64, 7]], [[50, 36], [48, 7]], [[70, 36], [76, 40]]].forEach(([a, c]) => { const x = X(c[0]) - X(a[0]), z = Z(c[1]) - Z(a[1]), l = Math.hypot(x, z), m = add(g, new T.BoxGeometry(l, .004, .022), mat('#5a62d6'), (X(a[0]) + X(c[0])) / 2, .043, (Z(a[1]) + Z(c[1])) / 2, 0, -Math.atan2(z, x), 0); m.castShadow = false; });
  // 40-pin header
  g.part = 'header'; put(new T.BoxGeometry(2.56, .12, .25), black, 51, 4.6, .1); for (let i = 0; i < 40; i++) put(new T.BoxGeometry(.03, .5, .03), pin, 26.9 + (i >> 1) * 2.54, 3.3 + (i & 1) * 2.54, .26);
  // power: 5 V terminal, resettable fuse, capacitors
  g.part = 'power'; put(new T.BoxGeometry(.4, .42, .46), green, 5.5, 13, .25); [-1, 1].forEach(s => put(new T.CylinderGeometry(.07, .07, .03, 14), silver, 5.5, 13 + s * 2.5, .47)); put(new T.CylinderGeometry(.3, .3, .1, 24), hot, 16, 11, .46, 0, 0, Math.PI / 2); put(new T.CylinderGeometry(.2, .2, .42, 24), silver, 27, 13, .26); [[21, 13], [24, 17]].forEach(([x, z]) => put(new T.BoxGeometry(.12, .16, .05), hot, x, z, .13));
  // four load cell sockets
  g.part = 'cells'; [[4.5, 23], [4.5, 34], [4.5, 45]].forEach(([x, z]) => { put(new T.BoxGeometry(.3, .32, .5), white, x, z, .2); for (let i = 0; i < 4; i++) put(new T.BoxGeometry(.025, .2, .025), silver, x, z - 3.75 + i * 2.5, .32); }); put(new T.BoxGeometry(.3, .32, .5), white, 14, 48, .2);
  // HX711 amplifier on its sockets
  g.part = 'hx'; put(new T.BoxGeometry(.12, .3, .95), black, 14.5, 29, .19); put(new T.BoxGeometry(.12, .3, .5), black, 40, 29, .19); put(new T.BoxGeometry(1.55, .05, 1), mat('#138a5a', { roughness: .4 }), 27, 29, .42); put(new T.BoxGeometry(.2, .06, .46), black, 29, 29, .47); [[22, 25], [22, 33], [34, 26]].forEach(([x, z]) => put(new T.BoxGeometry(.09, .05, .14), hot, x, z, .47));
  // MCP3008 converter
  g.part = 'adc'; put(new T.BoxGeometry(1.02, .16, .36), black, 65, 18, .12); for (let i = 0; i < 16; i++) put(new T.BoxGeometry(.03, .12, .04), silver, 56.1 + (i >> 1) * 2.54, i & 1 ? 21.9 : 14.1, .12); [[77.5, 16], [77.5, 27]].forEach(([x, z]) => { put(new T.CylinderGeometry(.05, .05, .26, 12), mat('#7ec8e0'), x, z, .1, Math.PI / 2); });
  // light driver: resistors, transistors, MOSFETs, strip connector
  g.part = 'driver'; [46, 49.5, 53].forEach(x => { put(new T.CylinderGeometry(.045, .045, .26, 12), mat('#7ec8e0'), x, 41, .1, Math.PI / 2); put(new T.CylinderGeometry(.08, .08, .16, 14, 1, false, 0, Math.PI * 1.2), black, x, 31, .16); });
  [57.5, 63, 68.5].forEach(x => { put(new T.BoxGeometry(.22, .34, .42), black, x, 42, .22); put(new T.BoxGeometry(.05, .62, .44), silver, x + 2.4, 42, .34); }); put(new T.BoxGeometry(.3, .32, .56), white, 78, 43, .2);
  g.part = 'volt'; put(new T.BoxGeometry(.46, .42, .4), green, 31, 51, .25); [-1, 1].forEach(s => put(new T.CylinderGeometry(.07, .07, .03, 14), silver, 31 + s * 2.5, 51, .47));
  // Raspberry Pi 5 underneath
  g.part = 'pi'; const P = -.72, gp = mat('#0f6b3c', { roughness: .45 }); put(new T.BoxGeometry(4.25, .07, 2.8), gp, 42, 28.4, P); put(new T.BoxGeometry(.75, .07, .75), silver, 32, 30, P + .07); put(new T.BoxGeometry(.6, .05, .55), black, 50, 26, P + .06); put(new T.BoxGeometry(2.56, .2, .25), black, 51, 4.6, P + .13);
  [[80, 11], [80, 29]].forEach(([x, z]) => put(new T.BoxGeometry(.86, .4, .66), silver, x, z, P + .23)); put(new T.BoxGeometry(1.02, .36, .78), silver, 78, 46.5, P + .21); [[14, 54], [28, 54], [41, 54]].forEach(([x, z], i) => put(new T.BoxGeometry(i ? .34 : .44, .1, .26), silver, x, z, P + .08));
  g.userData = { box: new T.Box3(new T.Vector3(-2.2, -.8, -1.5), new T.Vector3(2.4, .8, 1.5)) };
  return g;
}
