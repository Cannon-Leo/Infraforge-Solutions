// A white tower crane: its jib slews while the trolley and hook carry a steel beam.
import { SphereGeometry, TorusGeometry } from 'three';
import { add, bars, bolts, box, dark, glass, group, LOOP, orange, pin, RAD, ring, stage, steel, turned, V, white } from './kit.js';

function crane(scene, o) {
  const root = group(scene, o.x, o.y, 0); root.scale.setScalar(o.s); root.rotation.x = o.tilt; root.rotation.y = o.yaw * RAD;
  // a square lattice mast, with collars where its sections meet
  const w = .5, H = 6.2, n = 9, st = H / n, legs = [], web = [], c4 = [[-w, -w], [w, -w], [w, w], [-w, w]];
  for (const [x, z] of c4) legs.push([V(x, -H, z), V(x, 0, z)]);
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = c4[k], b = c4[(k + 1) % 4], y = -H + i * st; web.push([V(a[0], y, a[1]), V(b[0], y, b[1])]); web.push(i % 2 ? [V(a[0], y, a[1]), V(b[0], y + st, b[1])] : [V(b[0], y, b[1]), V(a[0], y + st, a[1])]); }
  bars(root, legs, .085, white); bars(root, web, .042, white);
  for (let i = 1; i < n; i += 2) for (const [x, z] of c4) { box(root, .22, .2, .22, x, -H + i * st - .1, z, dark, .03); pin(root, x, -H + i * st, .035, .3, orange, z); }
  add(root, turned(.62, .7, .26, .05), dark); ring(root, .7, .27, .04, orange); bolts(root, .7, .14, 24);
  const top = group(root, 0, .28, 0);
  add(top, turned(.6, .56, .2, .04), white); box(top, 1.05, .2, 1.05, 0, .16, 0, dark, .06);
  // operator's cab
  const cab = group(top, .58, -.55, .72); box(cab, .78, .86, .62, 0, 0, 0, white, .12); box(cab, .5, .58, .64, .12, .2, 0, glass, .08); box(cab, .06, .52, .5, .38, .22, 0, glass, .02); box(cab, .84, .07, .68, 0, .86, 0, orange, .02);
  // jib: two lower chords and one upper
  const JL = o.jib, CL = 2.1, y0 = .42, h = .56, d = .3, jn = Math.round(JL / .46), js = JL / jn, ch = [], jw = [];
  for (const z of [-d, d]) ch.push([V(-CL, y0, z), V(JL, y0, z)]); ch.push([V(.2, y0 + h, 0), V(JL - js / 2, y0 + h, 0)]);
  for (let i = 0; i < jn; i++) { const x = i * js, m = x + js / 2; for (const z of [-d, d]) { jw.push([V(x, y0, z), V(m, y0 + h, 0)]); jw.push([V(m, y0 + h, 0), V(x + js, y0, z)]); } jw.push([V(x, y0, -d), V(x, y0, d)]); }
  for (let i = 1; i < 5; i++) { jw.push([V(-i * CL / 5, y0, -d), V(-i * CL / 5, y0, d)]); }
  bars(top, ch, .06, white); bars(top, jw, .032, white); box(top, .12, .3, .74, JL, y0 - .12, 0, orange, .03);
  // counter-jib deck, winch and ballast
  box(top, CL - .3, .05, .6, -CL / 2 - .2, y0 + .05, 0, dark, .02); pin(top, -.95, y0 + .26, .15, .44, steel); for (const z of [-.22, .22]) pin(top, -.95, y0 + .26, .2, .04, dark, z);
  for (let i = 0; i < 3; i++) box(top, .25, .95, .78, -CL + .02 + i * .28, y0 - .72, 0, i == 1 ? dark : white, .05);
  // the head and its tie bars
  const A = V(-.05, 1.95, 0), head = []; for (const [x, z] of [[-.36, -.3], [-.36, .3], [.36, -.3], [.36, .3]]) head.push([V(x, .4, z), A.clone().add(V(Math.sign(x) * .07, 0, z * .3))]);
  bars(top, head, .07, white); bars(top, [[V(-.24, .95, -.21), V(-.24, .95, .21)], [V(.24, .95, -.21), V(.24, .95, .21)], [V(-.24, .95, .21), V(.24, .95, .21)], [V(-.16, 1.4, .15), V(.16, 1.4, .15)]], .035, white);
  box(top, .32, .22, .3, -.05, 1.88, 0, dark, .06); pin(top, -.05, 2.0, .1, .4, orange); add(top, new SphereGeometry(.05, 20, 14), orange, (m) => m.position.set(-.05, 2.2, 0));
  bars(top, [[A, V(JL * .42, y0 + h, 0)], [A, V(JL * .82, y0 + h, 0)], [A, V(-CL + .2, y0, d)], [A, V(-CL + .2, y0, -d)]], .022, dark);
  // trolley, ropes, hook block and a steel beam in slings
  const tr = group(top, 0, y0 - .12, 0); box(tr, .5, .13, .72, 0, 0, 0, dark, .04); for (const x of [-.17, .17]) for (const z of [-.33, .33]) pin(tr, x, .08, .07, .07, orange, z);
  const ropes = group(tr); bars(ropes, [[V(-.12, 0, .06), V(-.12, -1, .06)], [V(.12, 0, .06), V(.12, -1, .06)], [V(-.12, 0, -.06), V(-.12, -1, -.06)], [V(.12, 0, -.06), V(.12, -1, -.06)]], .013, dark);
  const hook = group(tr); box(hook, .36, .34, .2, 0, -.3, 0, orange, .08); pin(hook, 0, -.13, .12, .26, dark); add(hook, new TorusGeometry(.11, .032, 14, 40, Math.PI * 1.45), steel, (m) => { m.position.y = -.46; m.rotation.z = Math.PI * .8; });
  const load = group(hook, 0, -1.2, 0); bars(load, [[V(0, .66, 0), V(-.52, .2, 0)], [V(0, .66, 0), V(.52, .2, 0)]], .016, dark);
  box(load, 1.5, .06, .36, 0, .14, 0, orange, .02); box(load, 1.5, .06, .36, 0, -.2, 0, orange, .02); box(load, 1.5, .3, .06, 0, -.16, 0, orange, .02); for (const x of [-.52, .52]) box(load, .08, .48, .42, x, -.24, 0, dark, .02);
  const T = Math.PI * 2 / LOOP;
  // where the page's two pointers hold on: a mast collar and the steel beam
  const marks = [group(root, -w, -H + 7 * st, -w), group(load, -.3, 0, .1)];
  return { marks, pose(t) {
    const k = .5 - .5 * Math.cos(t * T); top.rotation.y = (o.turn + Math.sin(t * T) * o.swing) * RAD;
    tr.position.x = JL * (.7 - k * .14); const drop = o.drop - k * .55; ropes.scale.y = drop; hook.position.y = -drop; hook.rotation.z = Math.sin(t * T * 2) * .02; load.rotation.y = Math.sin(t * T) * .35;
  } };
}

export const mount = (canvas) => stage(canvas, (scene) => crane(scene, { x: -.33, y: .62, s: .92, tilt: -.16, yaw: 24, turn: -50, swing: 13, jib: 4.0, drop: 1.3 }));
