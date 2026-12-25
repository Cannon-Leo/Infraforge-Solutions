// The home page's machine: a white arm with a steel grab, drawn in code (no photograph, no model file).
// It turns on its base and its grab opens and closes, on one twelve-second loop.
import {
  BackSide, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group,
  LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry,
  Vector2, Vector3, WebGLRenderer,
} from 'three';

const PX = 115;                 // one unit is 115px of the 1292 x 810 panel the scene is composed for
export const LOOP = 12;

const white = new MeshPhysicalMaterial({ color: 0xf3f5fb, roughness: .38, metalness: 0, clearcoat: .5, clearcoatRoughness: .3 });
const dark = new MeshPhysicalMaterial({ color: 0x1b2030, roughness: .42, metalness: .35, clearcoat: .35, clearcoatRoughness: .4 });
const steel = new MeshStandardMaterial({ color: 0x5d6579, roughness: .32, metalness: .85 });
const orange = new MeshPhysicalMaterial({ color: 0xff6f2c, roughness: .4, clearcoat: .5 });
const rubber = new MeshStandardMaterial({ color: 0x10131c, roughness: .6 });

const add = (parent, geo, mat, set) => { const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = true; set?.(m); parent.add(m); return m; };
const group = (parent, x = 0, y = 0, z = 0) => { const g = new Group(); g.position.set(x, y, z); parent.add(g); return g; };

// a turned part along +Y from 0 to len, with rounded rims
function turned(r0, r1, len, b = .08) {
  const p = [new Vector2(.0001, 0)];
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; p.push(new Vector2(r0 - b + Math.sin(a) * b, b - Math.cos(a) * b)); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; p.push(new Vector2(r1 - b + Math.cos(a) * b, len - b + Math.sin(a) * b)); }
  p.push(new Vector2(.0001, len));
  return new LatheGeometry(p, 72);
}
// a plate with rounded corners, w along X, h along Y, d along Z, centred on Z
function plate(w, h, d, r = .06, b = .025) {
  const s = new Shape(), x = -w / 2, y = 0;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 8 }).translate(0, 0, -d / 2);
}
const outline = (pts, d, b = .03) => {
  const s = new Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).map((p) => new Vector2(...p))); s.closePath();
  return new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 32 }).translate(0, 0, -d / 2);
};

const boltGeo = new CylinderGeometry(.024, .024, .02, 14), washerGeo = new CylinderGeometry(.042, .042, .01, 18);
function bolts(parent, r, y, n, from = 0, span = Math.PI * 2) {
  for (let i = 0; i < n; i++) {
    const a = from + (i / n) * span, g = group(parent, Math.cos(a) * r, y, Math.sin(a) * r);
    g.rotation.set(0, -a, 0); const k = group(g); k.rotation.z = -Math.PI / 2;
    add(k, washerGeo, steel); add(k, boltGeo, dark, (m) => { m.position.y = .015; });
  }
}
const seam = (parent, r, y, t = .009) => add(parent, new TorusGeometry(r, t, 8, 96), dark, (m) => { m.position.y = y; m.rotation.x = Math.PI / 2; m.castShadow = false; });
const ring = (parent, r, y, t, mat) => add(parent, new TorusGeometry(r, t, 20, 96), mat, (m) => { m.position.y = y; m.rotation.x = Math.PI / 2; });
// a flush window set into a tube wall
function inset(parent, r, y, a, w, h, light) {
  const g = group(parent, Math.cos(a) * r, y, Math.sin(a) * r); g.rotation.y = -a + Math.PI / 2;
  add(g, plate(w, h, .05, w * .48, .012), dark, (m) => { m.position.y = -h / 2; });
  if (light) add(g, new SphereGeometry(w * .27, 20, 14), orange, (m) => { m.position.z = .035; m.scale.z = .5; });
}

function claw(parent, angle) {
  const root = group(parent); root.rotation.y = angle;
  const hinge = group(root, .4, .1, 0);
  // hinge bracket, first link, its hydraulic ram and the curved tine
  add(hinge, plate(.2, .3, .3, .06), dark, (m) => { m.position.y = -.12; });
  add(hinge, new CylinderGeometry(.075, .075, .46, 28), orange, (m) => { m.rotation.x = Math.PI / 2; m.position.y = .1; });
  add(hinge, new CylinderGeometry(.045, .045, .5, 24), steel, (m) => { m.rotation.x = Math.PI / 2; m.position.y = .1; });
  const link = group(hinge, 0, .1, 0);
  add(link, plate(.26, .72, .24, .08), dark);
  add(link, plate(.07, .5, .27, .03), orange, (m) => { m.position.set(.13, .12, 0); });
  add(link, plate(.13, .5, .25, .05), white, (m) => { m.position.set(.215, .12, 0); });
  for (const y of [.24, .5]) add(link, new CylinderGeometry(.034, .034, .03, 16), steel, (m) => { m.rotation.x = Math.PI / 2; m.position.set(.215, y, .165); });
  add(link, new CylinderGeometry(.03, .03, .62, 16), steel, (m) => { m.position.set(-.17, .42, 0); m.rotation.z = -.08; });
  add(link, new CylinderGeometry(.06, .06, .34, 20), rubber, (m) => { m.position.set(-.18, .2, 0); m.rotation.z = -.08; });
  const knuckle = group(link, 0, .76, 0);
  add(knuckle, new CylinderGeometry(.115, .115, .32, 32), dark, (m) => { m.rotation.x = Math.PI / 2; });
  add(knuckle, new CylinderGeometry(.062, .062, .36, 24), orange, (m) => { m.rotation.x = Math.PI / 2; });
  add(knuckle, outline([[-.11, 0], [-.13, .32], [-.06, .62], [.08, .66], [.14, .5], [.1, .28], [.12, 0]], .2), dark);
  const tip = group(knuckle, 0, .6, 0);
  add(tip, new CylinderGeometry(.09, .09, .27, 28), dark, (m) => { m.rotation.x = Math.PI / 2; });
  add(tip, new CylinderGeometry(.045, .045, .3, 20), orange, (m) => { m.rotation.x = Math.PI / 2; });
  add(tip, outline([[-.1, 0], [-.17, .24], [-.31, .5], [-.55, .72], [-.24, .66], [0, .42], [.11, .16], [.09, 0]], .17, .045), white);
  return { hinge, knuckle, tip };
}

function sky(renderer) {
  // the light the machine sits in: white from above and the left, slate blue from below
  const s = new Scene(), c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  [[0, '#ffffff'], [.27, '#c6d5f8'], [.44, '#647cbd'], [.58, '#26376f'], [1, '#101838']].forEach((v) => g.addColorStop(...v));
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
  s.add(new Mesh(new SphereGeometry(20, 32, 24), new MeshBasicMaterial({ map: t, side: BackSide })));
  const box = (w, h, p, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: 0xffffff })); m.material.color.multiplyScalar(k); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  box(9, 11, [-11, 9, 6], 4.6); box(3, 12, [13, 3, -3], 3); box(14, 4, [0, 13, 2], 3.4);
  const p = new PMREMGenerator(renderer), rt = p.fromScene(s, .03); p.dispose(); return rt.texture;
}

function build(scene) {
  const base = group(scene, .3, -1.62, 0); base.scale.setScalar(.95);
  // the column and the elbow that turns it into the shoulder
  const bend = new CatmullRomCurve3([new Vector3(.34, -4, 0), new Vector3(.32, -2.4, 0), new Vector3(.26, -1.1, 0), new Vector3(.02, -.2, 0), new Vector3(-.42, 0, 0), new Vector3(-.75, 0, 0)]);
  add(base, new TubeGeometry(bend, 90, .66, 56), white);
  const drum = group(base, -.7, 0, 0); drum.rotation.z = Math.PI / 2;
  add(drum, turned(.68, .7, 1.45, .05), white);
  seam(drum, .7, .2); seam(drum, .7, .74); bolts(drum, .705, .11, 20); bolts(drum, .705, .64, 20); bolts(drum, .705, .84, 20);
  inset(drum, .69, 1.13, -.5, .16, .36); inset(drum, .69, 1.13, 1.45, .16, .36); inset(drum, .69, 1.13, 3.4, .16, .36);
  ring(drum, .64, 1.45, .05, orange);
  add(drum, turned(.62, .6, .12, .05), dark, (m) => { m.position.y = 1.38; });
  // the company's ring mark, embossed on the cap
  ring(drum, .25, 1.5, .055, steel); ring(drum, .5, 1.5, .012, steel);

  const arm = group(base, -1.62, .98, 0);
  add(arm, new CapsuleGeometry(.62, .5, 24, 64), white, (m) => { m.position.y = .28; });
  const body = group(arm, 0, .4, 0);
  add(body, turned(.62, .68, 1.75, .05), white);
  seam(body, .645, .5); seam(body, .664, 1.16); bolts(body, .645, .4, 20); bolts(body, .652, .6, 20);
  for (let i = 0; i < 5; i++) inset(body, .672, 1.44, i * 1.257 + .5, .17, .38, i % 2 === 0);
  add(body, turned(.7, .7, .26, .06), dark, (m) => { m.position.y = 1.74; });
  add(body, turned(.66, .62, .14, .04), white, (m) => { m.position.y = 1.98; });
  const wrist = group(body, 0, 2.08, 0);
  add(wrist, turned(.62, .46, .34, .08), dark);
  add(wrist, new SphereGeometry(.45, 48, 32), dark, (m) => { m.position.y = .36; m.scale.y = .8; });
  ring(wrist, .5, .32, .022, orange);
  // hoses from the arm to the grab
  for (const [a, k] of [[2.5, .46], [2.8, .56], [3.1, .42]]) {
    const at = (r, y) => new Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    add(body, new TubeGeometry(new CatmullRomCurve3([at(.6, 1.3), at(.6 + k * .7, 1.42), at(.64 + k, 1.78), at(.6 + k * .7, 2.14), at(.45, 2.22)]), 48, .042, 14), rubber);
  }
  const grab = group(wrist, 0, .5, 0), claws = [0, 1, 2, 3].map((i) => claw(grab, i * Math.PI / 2 + .5));
  return { base, arm, grab, claws };
}

const ease = (v) => v * v * (3 - 2 * v);
const swing = (t, a, b, c, d) => (t < a ? 0 : t < b ? ease((t - a) / (b - a)) : t < c ? 1 : t < d ? 1 - ease((t - c) / (d - c)) : 0);
const RAD = Math.PI / 180;

export function mount(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(); scene.environment = sky(renderer); scene.environmentIntensity = .74;
  const key = new DirectionalLight(0xffffff, 2.3); key.position.set(-5, 9, 4.5); key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 25 }); key.shadow.radius = 9; key.shadow.normalBias = .06;
  scene.add(key);
  const cam = new PerspectiveCamera(24, 1292 / 810, 1, 60); cam.position.z = 810 / PX / 2 / Math.tan(12 * RAD);
  const m = build(scene);
  const pose = (s) => {
    const t = s % LOOP, turn = swing(t, 1.6, 5, 7.4, 11), lift = Math.sin(turn * Math.PI);
    const close = Math.min(1, swing(t, .4, 1.5, 3.2, 5.2) + swing(t, 6, 7, 9, 11.4));
    m.base.rotation.y = (37 + turn * 92) * RAD;
    m.arm.rotation.z = (-57 + lift * 26 + turn * -4 + Math.sin(t / LOOP * Math.PI * 2) * 1.5) * RAD;
    m.grab.rotation.y = turn * 1.2;
    m.claws.forEach((c, i) => {
      const k = Math.min(1, Math.max(0, close * 1.15 - i * .05));
      c.hinge.rotation.z = (-50 + k * 34) * RAD; c.knuckle.rotation.z = (18 + k * 34) * RAD; c.tip.rotation.z = (16 + k * 30) * RAD;
    });
  };
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 2200 / w)); renderer.setSize(w, h, false); };
  return { size, draw(s) { pose(s); renderer.render(scene, cam); }, dispose() { renderer.dispose(); } };
}
