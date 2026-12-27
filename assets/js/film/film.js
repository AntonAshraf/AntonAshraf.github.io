// The opening film. Scrolling moves one camera through three places:
// over the desert (UAV), under the sea (ROV) and into a store (Ducky Cart).
import * as T from './three.min.js';
import { uav, rov, cart, duck } from './models.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// Camera keys: [progress, camera xyz, look-at xyz, shift of the subject on wide screens (-1..1)]
const SEA = -300, DEPTH = -13;
const PATH = [
  [0, 5.6, 6.6, 11.5, -.4, 8.2, -2, .3],
  [.07, 5.2, 6.7, 11.2, -.3, 8, -2, .3],
  [.17, 10, 11.2, 6.2, 0, 7.8, .2, .34],
  [.23, 11.6, 10.4, -.8, 0, 7.8, .4, .34],
  [.29, 7.2, 9.4, -7.6, 0, 8, .3, .36],
  [.345, 2, 9.6, -28, 0, 7.4, -48, .1],
  [.44, 0, 7, -218, 0, 1, -250, 0],
  [.49, 0, 1.5, SEA + 22, 0, -6, SEA + 6, 0],
  [.55, 4.6, DEPTH + 2.2, SEA - .6, 0, DEPTH, SEA, -.36],
  [.62, 3.9, DEPTH + 1, SEA - 5.1, 0, DEPTH, SEA - .2, -.42],
  [.69, 1.6, DEPTH, SEA - 6.6, 0, DEPTH - .2, SEA - .8, -.3],
  [.745, .62, DEPTH - .42, SEA - 2.1, .62, DEPTH - .42, SEA - 1, 0]
];
const STORE = [
  [.735, .9, 1.7, 6.6, 0, 1.15, 0, .2],
  [.81, 2.5, 1.95, 3.5, 0, 1.12, 0, .42],
  [.9, 3.3, 2.5, 1.7, 0, 1.1, 0, .42],
  [1, 2.7, 1.75, 3.6, 0, 1.12, 0, .42]
];
function along(keys, p, out) {
  let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], z = keys[i - 1] || a, c = keys[i + 2] || b, h = b[0] - a[0], t = clamp((p - a[0]) / h);
  for (let k = 1; k < 8; k++) {
    // monotone tangents: the camera never overshoots a key
    const s = (b[k] - a[k]) / h, s0 = (a[k] - z[k]) / (a[0] - z[0] || 1), s1 = (c[k] - b[k]) / (c[0] - b[0] || 1);
    const tan = (u, v) => u * v <= 0 ? 0 : Math.sign(u) * Math.min(Math.abs(u + v) / 2, 2.5 * Math.abs(u), 2.5 * Math.abs(v));
    const m0 = tan(s0, s) * h, m1 = tan(s, s1) * h, t2 = t * t, t3 = t2 * t;
    out[k - 1] = (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * m1;
  }
  return out;
}

const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;
const GROUND = NOISE + `
uniform float drift;
float ridge(float v){v=fract(v);return v<.68?smoothstep(0.,.68,v):1.-smoothstep(.68,1.,v);}
float height(vec2 p){
  vec2 q=vec2(p.x,p.y-drift);
  float n=noise(q*.013)*2.2+noise(q*.031)*.5;
  float d=7.5*pow(ridge(q.x*.0085+q.y*.0046+n*.42),1.35)*(.45+.8*noise(q*.009+7.));
  d+=1.5*ridge(q.x*.031-q.y*.012+n*.7)+noise(q*.12)*.3;
  d*=mix(.32,1.,smoothstep(6.,60.,abs(p.x)));
  float sea=smoothstep(-205.,-292.,p.y);
  float bed=-19.+noise(p*.07)*3.4+noise(p*.24)*1.1+smoothstep(12.,60.,abs(p.x))*7.;
  return mix(d+.4,bed,sea);
}`;

export function start(root) {
  const stageEl = root.querySelector('.film-stage'), canvas = root.querySelector('canvas');
  const sky = root.querySelector('.film-sky'), sun = root.querySelector('.film-sun'), white = root.querySelector('.film-white'), shade = root.querySelector('.film-shade');
  const title = root.querySelector('.film-title'), acts = [...root.querySelectorAll('.act')];
  const box = root.querySelector('.film-box'), tag = box.querySelector('b'), bar = root.querySelector('.film-bar');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;

  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const cam = new T.PerspectiveCamera(42, 1, .1, 900);
  const U = {
    time: { value: 0 }, drift: { value: 0 }, under: { value: 0 }, eye: { value: V(0, 0, 0) }, plane: { value: V(0, 8, 0) },
    sunDir: { value: V(-.62, .2, -.76).normalize() }, lit: { value: new T.Color('#f58a45') }, hot: { value: new T.Color('#ffc48c') }, shade: { value: new T.Color('#0d3b47') },
    haze: { value: new T.Color('#f29a62') }, deep: { value: new T.Color('#063441') }, teal: { value: new T.Color('#1f7f8c') }
  };

  /* ---------- world one: desert and sea ---------- */
  const world = new T.Scene();
  const hemi = new T.HemisphereLight('#9ad0dc', '#c4673a', 1.5), key = new T.DirectionalLight('#ffd0a0', 3.4);
  key.position.set(-9, 13, -4); world.add(hemi, key, key.target);

  const land = new T.PlaneGeometry(420, 640, 260, 400); land.rotateX(-Math.PI / 2); land.translate(0, 0, -190);
  const ground = new T.Mesh(land, new T.ShaderMaterial({
    uniforms: U,
    vertexShader: GROUND + `varying vec3 w,n;void main(){vec3 p=position;p.y=height(p.xz);float e=.7;
      n=normalize(vec3(height(p.xz-vec2(e,0))-height(p.xz+vec2(e,0)),2.*e,height(p.xz-vec2(0,e))-height(p.xz+vec2(0,e))));w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: NOISE + `uniform float time,drift,under;uniform vec3 eye,plane,sunDir,lit,hot,shade,haze,deep,teal;varying vec3 w,n;
      void main(){
        vec2 q=vec2(w.x,w.z-drift);float dist=distance(w,eye);
        float rip=sin(q.x*2.1+q.y*5.2+noise(q*.35)*7.)*.13*smoothstep(80.,10.,dist);
        vec3 N=normalize(n+vec3(rip*.4,0.,rip));
        float d=dot(N,normalize(sunDir+vec3(0.,.12,0.)));
        vec3 c=mix(shade,lit,smoothstep(-.12,.5,d));c=mix(c,hot,smoothstep(.45,.95,d)*.85);
        c*=.93+.14*noise(q*3.);
        vec2 s=(w.xz-plane.xz-vec2(3.2,3.8))/vec2(3.4,2.3);c=mix(c,shade,.5*smoothstep(1.,.35,length(s))*step(-60.,w.z));
        c=mix(c,haze,1.-exp(-pow(dist*.0062,1.7)));
        float a=1.-smoothstep(150.,205.,dist);
        float ca=pow(1.-abs(sin(w.x*.55+sin(w.z*.42+time*.7)*1.5+time*.4)),6.)+pow(1.-abs(sin(w.z*.6+sin(w.x*.5-time*.6)*1.4)),6.);
        vec3 b=mix(deep*.7,teal,clamp(N.y*.75-.1+ca*.3,0.,1.));
        b=mix(b,deep,1.-exp(-pow(dist*.036,1.5)));
        gl_FragColor=vec4(mix(c,b,under),mix(a,1.,under));
        #include <colorspace_fragment>
      }`, transparent: true
  }));
  ground.frustumCulled = false; world.add(ground);

  const water = new T.PlaneGeometry(420, 400, 1, 1); water.rotateX(-Math.PI / 2);
  const sea = new T.Mesh(water, new T.ShaderMaterial({
    uniforms: U, side: T.DoubleSide, transparent: true,
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: NOISE + `uniform float time,under;uniform vec3 eye,sunDir,haze,deep,teal,hot;varying vec3 w;
      void main(){
        float dist=distance(w,eye),k=smoothstep(170.,8.,dist);vec2 p=w.xz;
        float e=.35;vec2 a=p*.42+time*.35,b=p*1.15-time*.5;
        vec3 N=normalize(vec3((noise(a+vec2(e,0))-noise(a))*.9+(noise(b+vec2(e,0))-noise(b))*.5,1.,(noise(a+vec2(0,e))-noise(a))*.9+(noise(b+vec2(0,e))-noise(b))*.5)*vec3(k,1.,k)*vec3(.9,1.,.9));
        vec3 I=normalize(w-eye),R=reflect(I,N);
        float f=pow(1.-clamp(-I.y,0.,1.),3.);
        vec3 c=mix(deep,teal,.35+.3*N.x);c=mix(c,haze,f*.55);c+=hot*pow(max(dot(R,sunDir),0.),70.)*1.6;
        c=mix(c,haze,1.-exp(-pow(dist*.0062,1.7)));
        float l=smoothstep(.28,.0,length(I.xz-vec2(-.12,-.2)))*.9+pow(noise(p*.8+time*.6),3.)*.7;
        vec3 u=mix(teal*1.1,vec3(.75,.95,.9),clamp(l,0.,1.));u=mix(u,deep,1.-exp(-pow(dist*.03,1.5)));
        gl_FragColor=vec4(mix(c,u,under),mix(1.-smoothstep(150.,205.,dist),1.,under));
        #include <colorspace_fragment>
      }`
  }));
  sea.position.set(0, 0, -325); world.add(sea);

  const fill = new T.DirectionalLight('#cfe6ea', 1.5); fill.position.set(5, 5, 12); world.add(fill);
  const plane = uav(); world.add(plane);
  const bot = rov(); bot.position.set(0, DEPTH, SEA); world.add(bot);
  const glow = new T.PointLight('#ffe2b0', 9, 18, 1.4); glow.position.set(0, .4, -3.4); bot.add(glow);

  // light shafts under water
  const shaftMat = new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: 'varying vec2 v;varying float o;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);o=p.x;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: 'uniform float time,under;varying vec2 v;varying float o;void main(){float s=sin(v.x*3.1416);gl_FragColor=vec4(vec3(.35,.75,.75)*s*s*pow(v.y,1.6)*(.1+.05*sin(time*.5+o))*under,1.);}'
  });
  const shafts = new T.Group(); world.add(shafts);
  for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.PlaneGeometry(3 + i % 3 * 1.6, 30), shaftMat); m.position.set(-22 + i * 5.4, -9, SEA - 9 - (i * 7) % 12); m.rotation.z = -.32; shafts.add(m); }

  // rocks on the seabed
  const rockMat = new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w,n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'uniform vec3 eye,deep,teal;varying vec3 w,n;void main(){vec3 c=mix(deep*.45,teal*.7,clamp(n.y*.6+.2,0.,1.));c=mix(c,deep,1.-exp(-pow(distance(w,eye)*.036,1.5)));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' });
  for (let i = 0; i < 16; i++) {
    const r = new T.Mesh(new T.SphereGeometry(1 + (i * 37 % 10) / 7, 7, 5), rockMat), a = i * 2.4, d = 8 + (i * 53 % 17);
    r.position.set(Math.cos(a) * d, DEPTH - 4.6, SEA + Math.sin(a) * d); r.scale.y = .7; r.rotation.y = i; world.add(r);
  }

  // specks: blown sand above water, particles below it
  const N = 1400, seed = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) seed[i] = Math.random();
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(seed, 3));
  const specks = new T.Points(pg, new T.ShaderMaterial({
    uniforms: { ...U, px: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: `uniform float time,under,px;uniform vec3 eye;varying float a;void main(){
      vec3 size=mix(vec3(46.,15.,46.),vec3(26.,18.,26.),under),vel=mix(vec3(-5.,.4,21.),vec3(.25,.3,.12),under);
      vec3 p=mod(position*size+vel*time-eye,size)-size*.5;vec4 m=viewMatrix*vec4(p+eye,1.);
      a=smoothstep(.5,.3,max(abs(p.x)/size.x,abs(p.z)/size.z))*(.25+.75*position.x);gl_PointSize=px*mix(26.,34.,under)*(.35+position.y)/max(-m.z,.8);gl_Position=projectionMatrix*m;}`,
    fragmentShader: 'uniform float under;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.,.8,.6),vec3(.8,1.,.98),under),smoothstep(.5,.1,r)*a*mix(.42,.6,under));}'
  }));
  specks.frustumCulled = false; world.add(specks);

  /* ---------- world two: the store ---------- */
  const store = new T.Scene(), air = dark ? '#071a20' : '#ffffff';
  store.fog = new T.Fog(air, 6.5, 17);
  store.add(new T.HemisphereLight(dark ? '#a9d5de' : '#ffffff', dark ? '#0b2a33' : '#c9d6d8', dark ? 1.5 : 2.5));
  const lamp = new T.DirectionalLight('#fff4e4', dark ? 2.2 : 2.3); lamp.position.set(2.6, 6, 3.2); lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024); Object.assign(lamp.shadow.camera, { left: -2.4, right: 2.4, top: 2.8, bottom: -2.4, near: 1, far: 12 }); lamp.shadow.radius = 5; lamp.shadow.bias = -.0008; store.add(lamp);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ color: dark ? '#0b2a33' : '#ffffff', roughness: .9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; store.add(floor);
  const trolley = cart(); store.add(trolley);
  const shelfM = new T.MeshStandardMaterial({ color: dark ? '#123d49' : '#e3eaeb', roughness: .8 });
  const goods = [], tones = ['#0b3a46', '#2f6d9e', '#ff5a1f', '#ffc93c', '#8fc7cc', '#14596a', '#f4f0e6'];
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  [-3.1, 5.6].forEach(x => {
    for (let l = 0; l < 5; l++) {
      const s = new T.Mesh(new T.BoxGeometry(.75, .045, 26), shelfM); s.position.set(x, .22 + l * .56, -6); store.add(s);
      for (let z = -18.5; z < 6.5;) { const w = .16 + rnd() * .16, h = .2 + rnd() * .22, n = 2 + (rnd() * 4 | 0), t = tones[rnd() * tones.length | 0]; for (let k = 0; k < n; k++, z += w + .015) goods.push([x, .245 + l * .56 + h / 2, z + w / 2, w, h, t]); z += .05; }
    }
    const back = new T.Mesh(new T.BoxGeometry(.06, 2.95, 26), shelfM); back.position.set(x + (x < 0 ? -.4 : .4), 1.48, -6); store.add(back);
  });
  const gm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness: .6 }), goods.length), dummy = new T.Object3D(), col = new T.Color();
  goods.forEach(([x, y, z, w, h, t], i) => { dummy.position.set(x, y, z); dummy.scale.set(.42, h, w); dummy.updateMatrix(); gm.setMatrixAt(i, dummy.matrix); gm.setColorAt(i, col.set(t)); });
  store.add(gm);

  /* ---------- framing ---------- */
  let W = 0, H = 0, wide = true, quality = Math.min(devicePixelRatio || 1, 1.75), slow = 0;
  const fit = () => {
    W = stageEl.clientWidth; H = stageEl.clientHeight; wide = W / H > 1;
    gl.setPixelRatio(quality); gl.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = wide ? 42 : 58;
    specks.material.uniforms.px.value = H * quality / 900;
  };
  new ResizeObserver(() => { fit(); draw(0); }).observe(stageEl);

  // points on each model, so the detection box hugs its real outline
  const outline = obj => {
    obj.updateMatrixWorld(true); const inv = obj.matrixWorld.clone().invert(), out = [], b = obj.userData.box;
    obj.traverse(m => {
      const a = m.geometry && m.geometry.attributes.position; if (!a) return;
      for (let i = 0, s = Math.max(1, a.count / 40 | 0); i < a.count; i += s) { const v = V(a.getX(i), a.getY(i), a.getZ(i)).applyMatrix4(m.matrixWorld).applyMatrix4(inv); if (b.containsPoint(v)) out.push(v); }
    });
    if (obj === trolley) for (let i = 0; i < 8; i++) out.push(V(i & 1 ? .42 : -.42, i & 2 ? 1.32 : 0, i & 4 ? .9 : -.88));
    return out;
  };
  const corner = V(0, 0, 0), dir = V(0, 0, 0), rect = [0, 0, 0, 0]; let locked = false, tagged = '';
  function frame(obj, name, on, dt) {
    if (on) {
      let x0 = 9, y0 = 9, x1 = -9, y1 = -9; for (const v of obj.userData.pts ||= outline(obj)) {
        corner.copy(v).applyMatrix4(obj.matrixWorld).project(cam);
        x0 = Math.min(x0, corner.x); x1 = Math.max(x1, corner.x); y0 = Math.min(y0, corner.y); y1 = Math.max(y1, corner.y);
      }
      const m = 12, t = [clamp((x0 + 1) / 2 * W - m, 10, W - 10), clamp((1 - y1) / 2 * H - m, 112, H - 10), clamp((x1 + 1) / 2 * W + m, 10, W - 10), clamp((1 - y0) / 2 * H + m, 10, H - 10)];
      if (!locked) { const cx = (t[0] + t[2]) / 2, cy = (t[1] + t[3]) / 2; rect[0] = cx - W * .4; rect[2] = cx + W * .4; rect[1] = cy - H * .5; rect[3] = cy + H * .5; }
      const k = dt ? 1 - Math.exp(-dt * 7) : 1; t.forEach((v, i) => rect[i] += (v - rect[i]) * k);
      box.style.transform = `translate(${rect[0]}px,${rect[1]}px)`; box.style.width = rect[2] - rect[0] + 'px'; box.style.height = rect[3] - rect[1] + 'px';
      if (tagged !== name) { tag.textContent = tagged = name; if (!calm) tag.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 500, delay: 250, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)' }); }
    } else tagged = '';
    locked = on; box.style.opacity = on ? 1 : 0;
  }

  const key7 = new Array(7); let p = 0, time = 0, drift = 0, intro = calm ? 1 : 0, px = 0, py = 0, mx = 0, my = 0, spin = 0;
  if (matchMedia('(hover: hover)').matches && !calm) stageEl.addEventListener('pointermove', e => { mx = e.clientX / W - .5; my = e.clientY / H - .5; });

  function draw(dt) {
    if (!W) return;
    const inStore = p >= .742, k = along(inStore ? STORE : PATH, p, key7), far = wide ? 1 : inStore ? 1.25 : mix(1.28, 1.6, ramp(.07, .16, p)) * mix(1, .95, ramp(.3, .5, p));
    px += (mx - px) * Math.min(1, dt * 3); py += (my - py) * Math.min(1, dt * 3);
    const e = 1 - Math.pow(1 - intro, 4);
    cam.position.set(mix(k[3], k[0], far), mix(k[4], k[1], far), mix(k[5], k[2], far));
    if (!inStore && p < .3) { cam.position.z += (1 - e) * 26; cam.position.y += (1 - e) * 7; cam.position.x += (1 - e) * -9; }
    const loose = inStore ? .35 : 1.3; cam.position.x += px * loose; cam.position.y -= py * loose * .5;
    cam.lookAt(k[3], k[4], k[5]);
    const sx = wide ? k[6] * W / 2 : 0, sy = wide ? 0 : mix(.045, .17, ramp(.07, .16, p)) * H;
    cam.setViewOffset(W, H, -sx, sy, W, H); cam.updateMatrixWorld();

    if (!inStore) {
      const wet = ramp(.3, -.5, cam.position.y); U.under.value = wet; U.time.value = time; U.drift.value = drift; U.eye.value.copy(cam.position);
      // aircraft: hovers in frame, leads the way to the coast, then climbs out
      const go = ramp(.29, .43, p), up = ramp(.36, .46, p), sway = calm ? 0 : 1;
      plane.position.set(Math.sin(time * .5) * .35 * sway + up * 26, 8 + Math.sin(time * .9) * .22 * sway + up * 34 + (1 - e) * 3, -go * 105 + (1 - e) * 20);
      plane.rotation.set(up * .5 + Math.sin(time * .7) * .03 * sway, -up * .5, Math.sin(time * .5 + 1) * .12 * sway - up * .7 + (1 - e) * .8);
      plane.userData.prop.rotation.z = spin; plane.visible = wet < .5; U.plane.value.copy(plane.position);
      bot.position.y = DEPTH + Math.sin(time * .8) * .1 * sway; bot.rotation.set(Math.sin(time * .6) * .03, Math.sin(time * .35) * .07, Math.sin(time * .5) * .03);
      bot.userData.props.forEach((o, i) => o.rotation.z = spin * (i % 2 ? .35 : -.35)); bot.visible = wet > .01;
      hemi.intensity = mix(1.5, 1.15, wet); key.intensity = mix(3.4, 1.1, wet); hemi.color.set(wet > .5 ? '#7fd0d8' : '#9ad0dc'); key.color.set(wet > .5 ? '#a6e6e4' : '#ffd0a0');
      specks.visible = !calm; shafts.visible = wet > .02;
      gl.setClearColor(U.deep.value, wet);
      // keep the painted sky and sun lined up with the 3D horizon
      cam.getWorldDirection(dir); dir.y = 0; dir.normalize(); corner.copy(cam.position).addScaledVector(dir, 800).project(cam);
      sky.style.transform = `translateY(${(1 - corner.y) / 2 * H}px)`;
      corner.copy(cam.position).addScaledVector(U.sunDir.value, 800).project(cam);
      sun.style.transform = `translate(${(corner.x + 1) / 2 * W}px,${(1 - corner.y) / 2 * H}px)`; sun.style.opacity = corner.z < 1 ? 1 : 0;
      gl.render(world, cam);
    } else {
      const u = trolley.userData; trolley.rotation.y = mix(-.5, .25, ramp(.74, 1, p)); trolley.position.z = mix(-2.2, 0, ramp(.735, .81, p));
      u.wheels.forEach(w => w.rotation.x = trolley.position.z * 11); u.scan.uniforms.t.value = calm ? .3 : time * .35;
      u.items.forEach((it, i) => { const d = ramp(.785 + i * .024, .83 + i * .024, p); it.m.position.y = it.y + Math.pow(1 - d, 2) * 2.4; it.m.visible = d > 0; });
      gl.setClearColor(air, 1); gl.render(store, cam);
    }
    white.style.opacity = Math.max(ramp(.7, .74, p) * (1 - ramp(.744, .79, p)), 0);

    // words
    const out = ramp(.06, .14, p); title.style.setProperty('--out', out); title.style.visibility = out > .98 ? 'hidden' : '';
    const act = p > .165 && p < .325 ? 0 : p > .53 && p < .69 ? 1 : p > .79 ? 2 : -1;
    acts.forEach((a, i) => a.classList.toggle('on', i === act));
    document.documentElement.classList.toggle('film-store', p > .725); shade.style.opacity = 1 - ramp(.33, .42, p); stageEl.classList.toggle('away', p > .075);
    const seen = p < .325 && intro > .55 ? [plane, 'fixed-wing UAV'] : p > .525 && p < .7 ? [bot, 'underwater robot'] : p > .85 ? [trolley.userData.items[3].m, 'rubber duck'] : p > .785 ? [trolley, 'smart cart'] : null;
    frame(...(seen || [null, '']), !!seen, dt);
    if (bar) bar.style.transform = `scaleX(${p})`;
  }
  trolley.userData.items[3].m.userData.box = new T.Box3(V(-.4, -.1, -.5), V(.4, .7, .5));

  let raf = 0, last = 0, visible = false;
  // each third of the way down is one scene: start, aircraft, robot, cart
  const SCENE = [0, .245, .61, 1];
  const goal = () => { const b = root.getBoundingClientRect(), f = clamp(-b.top / (b.height - innerHeight)) * 3, i = Math.min(2, Math.floor(f)); return mix(SCENE[i], SCENE[i + 1], f - i); };
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const gap = (now - last) / 1000; last = now; const dt = Math.min(gap, .05);
    if (gap > .034 && gap < .5) { if (++slow > 40 && quality > .7) { quality = Math.max(.7, quality * .75); slow = 0; fit(); } } else slow = Math.max(0, slow - .5);
    time += dt; spin += dt * 34; intro = Math.min(1, intro + dt / 2.6);
    p += (goal() - p) * (1 - Math.exp(-dt * 6.5)); drift += dt * 13 * (1 - ramp(.3, .4, p));
    draw(dt);
  }
  const run = on => { if (on && !raf && !calm) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
  const begin = () => {
    fit(); p = calm ? 0 : goal(); if (p > .02) intro = 1; draw(0);
    root.classList.add('live');
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(visible && !document.hidden); }).observe(root);
    document.addEventListener('visibilitychange', () => run(visible && !document.hidden));
    canvas.addEventListener('webglcontextlost', () => { run(false); root.classList.remove('live'); });
  };
  // the graphics card prepares both scenes in the background, so the page never freezes for them
  Promise.race([Promise.all([gl.compileAsync(world, cam), gl.compileAsync(store, cam)]), new Promise(r => setTimeout(r, 3000))]).then(begin, begin);
  // for making still images of the film: film.at(progress)
  root.film = { at(v, t = 4) { run(false); p = v; time = t; intro = 1; drift = 30; spin = 1; locked = false; draw(0); draw(0); } };
}
