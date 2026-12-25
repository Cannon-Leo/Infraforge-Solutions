// A white tracked excavator: its body slews while the boom, stick and bucket dig, each driven by its rams.
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, InstancedMesh, Matrix4, PlaneGeometry, ShadowMaterial, Shape, TubeGeometry, Vector2 } from 'three';
import { add, box, dark, glass, group, joint, LOOP, orange, outline, pin, plate, RAD, ram, ring, rubber, stage, steel, UP, V, white } from './kit.js';

function excavator(scene, o) {
  const root = group(scene, o.x, o.y, 0); root.scale.setScalar(o.s); root.rotation.x = o.tilt;
  const ground = add(root, new PlaneGeometry(40, 40), new ShadowMaterial({ color: 0x22356f, opacity: o.shadow }), (m) => { m.rotation.x = -Math.PI / 2; m.castShadow = false; });
  const car = group(root); car.rotation.y = o.yaw * RAD;
  // tracks: a rounded belt with cleats, rollers and a drive wheel
  for (const z of [-.92, .92]) {
    const t = group(car, 0, 0, z), L = 1.35, R = .4;
    const s = new Shape(); s.absarc(L, R, R, -Math.PI / 2, Math.PI / 2, false); s.absarc(-L, R, R, Math.PI / 2, Math.PI * 1.5, false); s.closePath();
    add(t, new ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, curveSegments: 24 }).translate(0, 0, -.25), rubber);
    const per = 4 * L + 2 * Math.PI * R, n = 46, cleats = new InstancedMesh(new BoxGeometry(.1, .05, .56), dark, n), M = new Matrix4();
    for (let i = 0; i < n; i++) {
      let d = i / n * per, x, y, a;
      if (d < 2 * L) { x = -L + d; y = 2 * R; a = 0; } else if ((d -= 2 * L) < Math.PI * R) { a = -d / R; x = L + Math.sin(-a) * R; y = R + Math.cos(a) * R; } else if ((d -= Math.PI * R) < 2 * L) { x = L - d; y = 0; a = Math.PI; } else { d -= 2 * L; a = Math.PI - d / R; x = -L - Math.sin(d / R) * R; y = R - Math.cos(d / R) * R; }
      cleats.setMatrixAt(i, M.makeRotationZ(a).setPosition(x, y, 0));
    }
    cleats.castShadow = cleats.receiveShadow = true; t.add(cleats);
    const f = Math.sign(z) * .27;
    box(t, 1.8, .3, .06, 0, .27, f, white, .12);
    for (const x of [-L, L]) { pin(t, x, R, .29, .1, dark, f); pin(t, x, R, .2, .14, x > 0 ? orange : white, f); pin(t, x, R, .08, .18, steel, f); }
    for (let i = 0; i < 6; i++) pin(t, -.95 + i * .38, .17, .1, .12, steel, f);
  }
  box(car, 1.7, .34, 1.5, 0, .4, 0, dark, .1);
  const house = group(car, 0, .78, 0);
  add(house, new CylinderGeometry(.72, .76, .16, 64), steel, (m) => { m.position.y = .04; }); ring(house, .74, .1, .03, orange);
  box(house, 3.1, .2, 2.1, -.25, .12, 0, dark, .06);
  // counterweight, engine cover, cab
  box(house, .95, .95, 2.14, -1.42, .3, 0, white, .3); box(house, .97, .09, 2.16, -1.42, .72, 0, orange, .02);
  box(house, 1.15, .82, 2.0, -.45, .32, 0, white, .1); box(house, .9, .1, 1.4, -.55, 1.14, -.1, dark, .04);
  for (let i = 0; i < 6; i++) box(house, .07, .4, .04, -.78 + i * .13, .55, 1.02, dark, .03);
  add(house, new CylinderGeometry(.07, .07, .42, 24), dark, (m) => m.position.set(-.95, 1.35, -.6));
  const cab = group(house, .62, .32, .68);
  const prof = (k) => { const s = new Shape(); [[-.5, 0], [.5, 0], [.56, .5], [.36, 1.22], [-.42, 1.22], [-.5, 1.1]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x * k, .61 + (y - .61) * k)); s.closePath(); return s; };
  const slab = (s, d, b) => new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4 }).translate(0, 0, -d / 2);
  add(cab, slab(prof(.96), .72, .04), glass);
  for (const z of [-.38, .38]) { const s = prof(1), h = prof(.84); s.holes.push(h); add(cab, slab(s, .05, .02), white, (m) => { m.position.z = z; }); box(cab, .05, 1.1, .06, -.1, .06, z, white, .02); }
  box(cab, .98, .09, .88, -.02, 1.22, 0, white, .04); box(cab, 1.06, .16, .86, 0, -.04, 0, white, .05);
  box(cab, .06, .1, .2, .44, 1.24, .22, orange, .02); box(cab, .06, .1, .2, .44, 1.24, -.22, orange, .02);
  // boom, stick, bucket
  const boom = group(house, .55, .52, -.12), BL = 3.35, SL = 1.95;
  add(boom, outline([[0, -.17], [.95, .26], [1.65, .46], [2.5, .28], [3.32, -.16], [3.5, .02], [3.36, .17], [2.55, .8], [1.65, 1.08], [.8, .8], [-.12, .13]], .4, .04), white);
  add(boom, outline([[.55, .3], [1.6, .72], [2.7, .42], [2.62, .54], [1.6, .88], [.6, .46]], .47, .012), dark);
  for (const z of [-.13, .13]) add(boom, new TubeGeometry(new CatmullRomCurve3([V(.1, .36, z), V(.85, .95, z), V(1.65, 1.2, z), V(2.4, .98, z), V(3.0, .68, z)]), 60, .028, 10), rubber);
  joint(boom, 0, 0, .19, .58); joint(boom, 1.62, .66, .13, .62);
  const stick = group(boom, BL, 0, 0);
  add(stick, outline([[0, -.2], [1.0, -.15], [SL, -.13], [SL + .1, 0], [SL, .12], [.9, .26], [.15, .36], [-.45, .4], [-.62, .26], [-.5, .06]], .32, .035), white);
  box(stick, 1.0, .1, .39, .85, -.02, 0, dark, .04);
  joint(stick, 0, 0, .19, .56); joint(stick, -.46, .24, .11, .48);
  const bucket = group(stick, SL, 0, 0), W = .92;
  const back = new CatmullRomCurve3([V(-.16, .2), V(.22, .16), V(.52, -.14), V(.6, -.55), V(.36, -.95), V(-.08, -1.1), V(-.66, -1.04)]).getPoints(40);
  const inner = back.map((p, i) => { const t = back[Math.min(i + 1, 40)].clone().sub(back[Math.max(i - 1, 0)]).normalize(); return new Vector2(p.x + t.y * .07, p.y - t.x * .07); });
  const sh = new Shape([...back.map((p) => new Vector2(p.x, p.y)), ...inner.reverse()]);
  add(bucket, new ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }).translate(0, 0, -W / 2), dark);
  const side = new Shape([...back.map((p) => new Vector2(p.x, p.y)), new Vector2(-.4, -.5), new Vector2(-.2, -.02)]);
  for (const z of [-W / 2, W / 2]) add(bucket, new ExtrudeGeometry(side, { depth: .05, bevelEnabled: true, bevelSize: .015, bevelThickness: .015 }).translate(0, 0, -.025), white, (m) => { m.position.z = z; });
  box(bucket, .14, .09, W + .08, -.64, -1.1, 0, orange, .03);
  for (let i = 0; i < 5; i++) add(bucket, plate(.11, .26, .06, .03, .012), steel, (m) => { m.position.set(-.68, -1.06, -W / 2 + .07 + i * (W - .14) / 4); m.rotation.z = Math.PI / 2 + .1; });
  joint(bucket, 0, 0, .13, .5); joint(bucket, .3, .1, .1, .5);
  const at = (p, x, y, z = 0) => group(p, x, y, z), move = [];
  for (const z of [-.33, .33]) move.push(ram(house, at(house, 1.12, .28, z - .12), at(boom, 1.62, .66, z), 1.0, .1));
  move.push(ram(house, at(boom, 1.35, 1.2), at(stick, -.46, .24), 1.25, .1));
  // bucket ram works through a rocker on the stick
  const rock = group(stick, SL - .42, .05, 0), tipA = at(rock, 0, .5);
  for (const z of [-.2, .2]) box(rock, .11, .56, .06, 0, 0, z, dark, .05); joint(rock, 0, .5, .09, .5); joint(rock, 0, 0, .08, .44);
  move.push(ram(house, at(stick, .12, .5), tipA, .78, .08)); box(stick, .24, .3, .3, .12, .28, 0, dark, .06);
  const link = group(house), linkBar = add(link, new BoxGeometry(.12, 1, .34), white), p = V(0, 0), q = V(0, 0), eye = at(bucket, .3, .1);
  const chain = () => { house.worldToLocal(tipA.getWorldPosition(p)); house.worldToLocal(eye.getWorldPosition(q)); const d = q.clone().sub(p), l = d.length(); link.position.copy(p); link.quaternion.setFromUnitVectors(UP, d.normalize()); linkBar.scale.y = l; linkBar.position.y = l / 2; };
  const S = Math.sin, T = Math.PI * 2 / LOOP;
  // where the page's two pointers hold on: the counterweight and the bucket ram's mount
  const marks = [at(house, -1.3, 1.26, .45), at(stick, .2, .46, .17)];
  return { marks, pose(t) {
    const dig = .5 - .5 * Math.cos(t * T), curl = .5 - .5 * Math.cos(t * T - .9);
    house.rotation.y = (o.turn + S(t * T) * o.swing) * RAD;
    boom.rotation.z = (o.boom - dig * 10) * RAD;
    stick.rotation.z = (o.stick - dig * 20) * RAD;
    bucket.rotation.z = (o.bucket + curl * 46) * RAD; rock.rotation.z = (-34 + curl * 34) * RAD;
    root.updateMatrixWorld(true); move.forEach((f) => f()); chain();
  } };
}

export const mount = (canvas) => stage(canvas, (scene) => excavator(scene, { x: -.62, y: -3.2, s: .97, tilt: .16, yaw: -36, turn: 0, swing: 9, boom: 66, stick: -118, bucket: -26, shadow: .28 }));
