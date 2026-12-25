// Shared parts for the home page's machines: materials, turned and plated shapes, rams, bars, light and camera.
// Everything is drawn in code (no photograph, no model file).
import { BackSide, CanvasTexture, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Scene, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3, WebGLRenderer } from 'three';


export const PX = 115;                 // one unit is 115px of the 1292 x 810 panel the scene is composed for
export const LOOP = 12;         // seconds

export const white = new MeshPhysicalMaterial({ color: 0xf3f5fb, roughness: .38, metalness: 0, clearcoat: .5, clearcoatRoughness: .3 });
export const dark = new MeshPhysicalMaterial({ color: 0x1b2030, roughness: .42, metalness: .35, clearcoat: .35, clearcoatRoughness: .4 });
export const steel = new MeshStandardMaterial({ color: 0x5d6579, roughness: .32, metalness: .85 });
export const orange = new MeshPhysicalMaterial({ color: 0xff6f2c, roughness: .4, clearcoat: .5 });
export const rubber = new MeshStandardMaterial({ color: 0x10131c, roughness: .6 });

export const add = (parent, geo, mat, set) => { const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = true; set?.(m); parent.add(m); return m; };
export const group = (parent, x = 0, y = 0, z = 0) => { const g = new Group(); g.position.set(x, y, z); parent.add(g); return g; };

// a turned part along +Y from 0 to len, with rounded rims
export function turned(r0, r1, len, b = .08) {
  const p = [new Vector2(.0001, 0)];
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; p.push(new Vector2(r0 - b + Math.sin(a) * b, b - Math.cos(a) * b)); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; p.push(new Vector2(r1 - b + Math.cos(a) * b, len - b + Math.sin(a) * b)); }
  p.push(new Vector2(.0001, len));
  return new LatheGeometry(p, 72);
}
// a plate with rounded corners, w along X, h along Y, d along Z, centred on Z
export function plate(w, h, d, r = .06, b = .025) {
  const s = new Shape(), x = -w / 2, y = 0;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 8 }).translate(0, 0, -d / 2);
}
export const outline = (pts, d, b = .03) => {
  const s = new Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).map((p) => new Vector2(...p))); s.closePath();
  return new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 32 }).translate(0, 0, -d / 2);
};

export const boltGeo = new CylinderGeometry(.024, .024, .02, 14), washerGeo = new CylinderGeometry(.042, .042, .01, 18);
export function bolts(parent, r, y, n, from = 0, span = Math.PI * 2) {
  for (let i = 0; i < n; i++) {
    const a = from + (i / n) * span, g = group(parent, Math.cos(a) * r, y, Math.sin(a) * r);
    g.rotation.set(0, -a, 0); const k = group(g); k.rotation.z = -Math.PI / 2;
    add(k, washerGeo, steel); add(k, boltGeo, dark, (m) => { m.position.y = .015; });
  }
}
export const seam = (parent, r, y, t = .009) => add(parent, new TorusGeometry(r, t, 8, 96), dark, (m) => { m.position.y = y; m.rotation.x = Math.PI / 2; m.castShadow = false; });
export const ring = (parent, r, y, t, mat) => add(parent, new TorusGeometry(r, t, 20, 96), mat, (m) => { m.position.y = y; m.rotation.x = Math.PI / 2; });
// a flush window set into a tube wall
export function inset(parent, r, y, a, w, h, light) {
  const g = group(parent, Math.cos(a) * r, y, Math.sin(a) * r); g.rotation.y = -a + Math.PI / 2;
  add(g, plate(w, h, .05, w * .48, .012), dark, (m) => { m.position.y = -h / 2; });
  if (light) add(g, new SphereGeometry(w * .27, 20, 14), orange, (m) => { m.position.z = .035; m.scale.z = .5; });
}

export function sky(renderer) {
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


export const V = (x, y, z = 0) => new Vector3(x, y, z), UP = new Vector3(0, 1, 0), RAD = Math.PI / 180;
export const glass = new MeshPhysicalMaterial({ color: 0x1a2747, roughness: .08, metalness: .2, clearcoat: 1, clearcoatRoughness: .05 });
export const pin = (parent, x, y, r, w, mat = dark, z = 0) => add(parent, new CylinderGeometry(r, r, w, 32), mat, (m) => { m.rotation.x = Math.PI / 2; m.position.set(x, y, z); });
export const joint = (parent, x, y, r, w) => { pin(parent, x, y, r, w, dark); pin(parent, x, y, r * .62, w + .05, orange); pin(parent, x, y, r * .28, w + .08, steel); };
export const box = (parent, w, h, d, x, y, z, mat, r = .05) => add(parent, plate(w, h, d, Math.min(r, w * .4, h * .4), .02), mat, (m) => m.position.set(x, y, z));

// a hydraulic ram that always reaches from one moving point to another
export function ram(root, a, b, barrel, r = .085) {
  const g = group(root);
  add(g, new CylinderGeometry(r, r, barrel, 28), white, (m) => { m.position.y = barrel / 2; });
  add(g, new CylinderGeometry(r * 1.18, r * 1.18, .1, 28), dark, (m) => { m.position.y = barrel; });
  add(g, new CylinderGeometry(r * 1.12, r * 1.12, .1, 28), dark, (m) => { m.position.y = .08; });
  const rod = add(g, new CylinderGeometry(r * .55, r * .55, 1, 24), steel), p = V(0, 0), q = V(0, 0);
  return () => {
    root.worldToLocal(a.getWorldPosition(p)); root.worldToLocal(b.getWorldPosition(q));
    const d = q.clone().sub(p), len = d.length(); g.position.copy(p); g.quaternion.setFromUnitVectors(UP, d.normalize());
    const rl = Math.max(.02, len - barrel); rod.scale.y = rl; rod.position.y = barrel + rl / 2;
  };
}
// many round bars drawn at once
export function bars(parent, list, r, mat) {
  const m = new InstancedMesh(new CylinderGeometry(r, r, 1, 12), mat, list.length), M = new Matrix4(), Q = new Quaternion();
  list.forEach(([a, b], i) => { const d = b.clone().sub(a), l = d.length(); M.compose(a.clone().add(b).multiplyScalar(.5), Q.setFromUnitVectors(UP, d.normalize()), V(1, l, 1)); m.setMatrixAt(i, M); });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m;
}

// draws one machine into a canvas; make(scene) builds it and returns { pose(second), marks }.
// draw(second) hands back where the marks sit on the 1292 x 810 drawing, so the page's pointers can follow them
export function stage(canvas, make) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1.2; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(); scene.environment = sky(renderer); scene.environmentIntensity = .74;
  const key = new DirectionalLight(0xffffff, 2.3); key.position.set(-5, 9, 6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 28 }); key.shadow.radius = 5; key.shadow.normalBias = .04; scene.add(key);
  const cam = new PerspectiveCamera(24, 1292 / 810, 1, 60); cam.position.z = 810 / PX / 2 / Math.tan(12 * RAD);
  const { pose, marks } = make(scene), p = V(0, 0);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 2200 / w)); renderer.setSize(w, h, false); };
  return { size, draw(s) { pose(s % LOOP); renderer.render(scene, cam); return marks.map((m) => { m.getWorldPosition(p).project(cam); return [(p.x + 1) * 646, (1 - p.y) * 405]; }); }, dispose() { renderer.dispose(); } };
}
