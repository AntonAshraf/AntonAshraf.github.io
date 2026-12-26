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

// Ducky Cart: wire basket, camera on an arm looking in, tablet on the handle
export function cart(kit) {
  const g = new T.Group(), steel = mat('#5d747b', { metalness: .55, roughness: .35 }), dark = mat('#0c1f25', { roughness: .4 }), hot = mat('#ff5a1f');
  g.part = 'frame';
  const bars = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const bar = (a, b, r = .011) => bars.push([a, b, r]);
  const lo = { x: .36, y: .66, f: -.62, b: .5 }, hi = { x: .5, y: 1.3, f: -.88, b: .62 };
  const at = (k, sx, sz) => V(sx * (lo.x + (hi.x - lo.x) * k), lo.y + (hi.y - lo.y) * k, sz < 0 ? lo.f + (hi.f - lo.f) * k : lo.b + (hi.b - lo.b) * k);
  const mix = (a, b, t) => a.clone().lerp(b, t);
  [0, .2, .4, .6, .8, 1].forEach(k => { const r = k === 1 ? .022 : .009, c = [at(k, -1, -1), at(k, 1, -1), at(k, 1, 1), at(k, -1, 1)]; c.forEach((p, i) => bar(p, c[(i + 1) % 4], r)); });
  const wall = (a, b, n) => { for (let i = 0; i <= n; i++) bar(mix(at(0, ...a), at(0, ...b), i / n), mix(at(1, ...a), at(1, ...b), i / n), i % n ? .008 : .016); };
  wall([-1, -1], [-1, 1], 13); wall([1, -1], [1, 1], 13); wall([-1, -1], [1, -1], 7); wall([-1, 1], [1, 1], 7);
  for (let i = 1; i < 8; i++) bar(mix(at(0, -1, -1), at(0, 1, -1), i / 8), mix(at(0, -1, 1), at(0, 1, 1), i / 8), .007);
  [-1, 1].forEach(s => {
    bar(V(s * .34, .22, -.62), V(s * .38, .22, .56), .02); bar(V(s * .38, .22, .56), V(s * .42, 1.32, .72), .02); bar(V(s * .34, .22, -.62), V(s * .36, .66, -.2), .018); bar(V(s * .42, 1.32, .72), V(s * .42, 1.36, .86), .02);
  });
  bar(V(-.34, .22, -.62), V(.34, .22, -.62), .018); bar(V(-.38, .22, .56), V(.38, .22, .56), .018);
  const im = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 8), steel, bars.length), o = new T.Object3D(), up = V(0, 1, 0);
  bars.forEach(([a, b, r], i) => { const d = b.clone().sub(a); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(up, d.clone().normalize()); o.scale.set(r, d.length(), r); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = true; im.part = 'frame'; g.add(im);
  add(g, new T.CylinderGeometry(.03, .03, .96, 14), hot, 0, 1.36, .88, 0, 0, Math.PI / 2);
  const wheels = [];
  [[-.34, -.6], [.34, -.6], [-.38, .54], [.38, .54]].forEach(([x, z]) => {
    wheels.push(add(g, new T.CylinderGeometry(.09, .09, .05, 20), dark, x, .09, z, 0, 0, Math.PI / 2)); add(g, new T.BoxGeometry(.075, .12, .03), steel, x, .17, z);
  });
  // camera arm
  g.part = 'camera';
  add(g, new T.CylinderGeometry(.018, .018, .95, 10), dark, .47, 1.75, .6); add(g, new T.CylinderGeometry(.018, .018, .74, 10), dark, .235, 2.22, .31, Math.PI / 2, 0, -.69);
  add(g, new T.BoxGeometry(.17, .1, .15), hot, 0, 2.2, .02); add(g, new T.CylinderGeometry(.045, .055, .07, 18), dark, 0, 2.12, .02);
  const view = new T.ConeGeometry(.62, 1.35, 4, 1, true); view.rotateY(Math.PI / 4); view.scale(.95, 1, 1.25);
  const scan = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 }, on: { value: 1 } },
    vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float y;uniform float t,on;void main(){float s=smoothstep(.05,0.,abs(fract(t)-(1.-y)));gl_FragColor=vec4(1.,.102,.014,(.05+.13*y+s*.5)*on);\n#include <colorspace_fragment>\n}'
  });
  const sight = add(g, view, scan, 0, 1.42, .02); sight.castShadow = false; sight.ghost = true;
  // tablet
  const screen = label(320, 220, (c, W, H) => {
    c.fillStyle = '#0b3a46'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffc93c'; c.font = '800 34px Archivo, Arial'; c.fillText('Ducky Cart', 20, 46);
    c.fillStyle = '#f1f8f8'; c.font = '600 25px Archivo, Arial'; ['Rubber duck', 'Milk', 'Cereal'].forEach((t, i) => { c.fillText(t, 20, 96 + i * 38); c.fillRect(230, 80 + i * 38, 66, 13); });
  });
  const tab = new T.Group(); tab.part = 'tablet'; tab.position.set(-.05, 1.5, .8); tab.rotation.x = -.62; g.add(tab);
  add(tab, new T.BoxGeometry(.42, .3, .025), dark); add(tab, new T.PlaneGeometry(.39, .27), new T.MeshBasicMaterial({ map: screen }), 0, 0, .014);
  // groceries: [object, x, z, y, turn]
  const items = [
    [pack(.24, .42, .24, '#f1f8f8', '#2f6d9e', 'milk'), -.04, .02, .67, .25], [pack(.34, .5, .12, '#ff5a1f', '#ffc93c', 'cereal'), .04, -.5, .67, -.2],
    [pack(.17, .36, .17, '#ffc93c', '#ff5a1f', 'juice'), .27, -.2, .67, .5], [duck(1.3), -.04, .03, 1.09, 2.6]
  ].map(([m, x, z, y, r]) => { m.position.set(x, y, z); m.rotation.y = r; m.part = 'items'; g.add(m); return { m, y }; });
  if (kit) {
    g.part = 'edge'; add(g, new T.BoxGeometry(.44, .11, .34), dark, 0, .44, -.05); add(g, new T.BoxGeometry(.36, .02, .26), mat('#0f6b3c'), 0, .505, -.05);
    [[-.09, -.1], [.08, -.06], [-.02, .02]].forEach(([x, z], i) => add(g, new T.BoxGeometry(.09, .03, .06), i ? steel : mat('#ffc93c', { emissive: '#7a5a10' }), x, .53, z));
    g.part = 'sensors'; [[-.27, -.5], [.27, -.5], [-.27, .38], [.27, .38]].forEach(([x, z]) => add(g, new T.CylinderGeometry(.055, .055, .03, 20), mat('#ffc93c', { emissive: '#7a5a10' }), x, .635, z));
  }
  g.userData = { wheels, scan, items, box: new T.Box3(V(-.55, 0, -.95), V(.55, 2.28, .95)) };
  return g;
}
