// Small building blocks. Everything drawn with them ends up as one shape for each kind of surface, which keeps older computers smooth.
import * as T from './lib/three.module.min.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
export const PI = Math.PI; let l = null, m = new T.Matrix4; const q = new T.Quaternion, e = new T.Euler, one = new T.Vector3(1, 1, 1), col = new T.Color;
let seed = 11; export const rnd = (a = 0, b = 1) => { seed = seed * 16807 % 2147483647; return a + (b - a) * seed / 2147483647; };
const M = (x, y, z, rx = 0, ry = 0, rz = 0, s = one) => new T.Matrix4().compose(new T.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s);
export const add = (g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s) => {
  g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(m.clone().multiply(M(x, y, z, rx, ry, rz, s ? new T.Vector3(...s) : one))); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const n = g.attributes.position.count, a = new Float32Array(n * 3); col.set(c); for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); l.push(g);
};
export const box = (w, h, d, c, x, y, z, ...r) => add(new T.BoxGeometry(w, h, d), c, x, y, z, ...r);
export const cyl = (a, b, h, c, x, y, z, n = 8, ...r) => add(new T.CylinderGeometry(a, b, h, n), c, x, y, z, ...r);
export const ball = (r, c, x, y, z, s, n = 7) => add(new T.SphereGeometry(r, n, Math.max(4, n - 2)), c, x, y, z, 0, 0, 0, s);
export const cone = (r, h, c, x, y, z, n = 7, ...t) => add(new T.ConeGeometry(r, h, n), c, x, y, z, ...t);
export const ring = (r, t, c, x, y, z, rx = 0, ry = 0, n = 16) => add(new T.TorusGeometry(r, t, 6, n), c, x, y, z, rx, ry);
export const at = (x, y, z, ry, fn, s = 1) => { const was = m; m = m.clone().multiply(M(x, y, z, 0, ry, 0, new T.Vector3(s, s, s))); fn(); m = was; };
export const build = (mat, fn) => { const wl = l, wm = m; l = []; m = new T.Matrix4; fn(); const g = new T.Mesh(mergeGeometries(l), mat); l = wl; m = wm; g.castShadow = g.receiveShadow = true; return g; };
export const solid = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), glow = new T.MeshBasicMaterial({ vertexColors: true }), glass = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .2, depthWrite: false });

// ---- People. Each joint turns by itself, so they can walk, sit, type and drink coffee.
const J = (p, x, y, z) => { const g = new T.Group; g.position.set(x, y, z); p.add(g); return g; }, put = (g, fn) => g.add(build(solid, fn));
export function person(o) {
  const r = new T.Group, hips = J(r, 0, .86, 0), S = o.skin, body = J(hips, 0, .06, 0), head = J(body, 0, .56, 0), j = { r, hips, body, head };
  put(hips, () => box(.32, .18, .21, o.legs, 0, 0, 0));
  put(body, () => { add(new T.CylinderGeometry(.235, .18, .5, 6), o.top, 0, .25, 0, 0, PI / 6, 0, [1, 1, .68]); if (o.shirt) { add(new T.CylinderGeometry(.1, .05, .34, 4), o.shirt, 0, .33, .115, 0, PI / 4, 0, [.9, 1, .5]); box(.035, .26, .02, o.tie || o.shirt, 0, .32, .158); } if (o.apron) { box(.27, .34, .03, o.apron, 0, .16, .135); for (const s of [-1, 1]) box(.04, .3, .03, o.apron, s * .1, .37, .15); } if (o.badge) box(.055, .075, .015, '#fff', .11, .3, .155); if (o.hood) add(new T.TorusGeometry(.13, .055, 5, 9), o.top, 0, .49, -.02, PI / 2 - .25); cyl(.055, .06, .1, S, 0, .53, 0, 6); });
  put(head, () => {
    add(new T.SphereGeometry(.155, 8, 6), S, 0, .15, 0, 0, PI / 8, 0, [.92, 1.12, .98]); box(.035, .045, .05, S, 0, .135, .15); for (const s of [-1, 1]) { box(.034, .042, .02, '#20130e', s * .058, .168, .138); box(.052, .013, .02, o.brow || o.hair, s * .058, .212, .14); box(.03, .055, .04, S, s * .146, .15, .01); } box(.06, .013, .02, '#8a3b30', 0, .078, .135);
    const H = o.hair; if (o.cut !== 'bald') { add(new T.SphereGeometry(.168, 8, 5, 0, PI * 2, 0, PI * .52), H, 0, .175, -.014, -.16, PI / 8, 0, [.97, 1.1, 1.04]); }
    if (o.cut === 'long') { box(.29, .3, .09, H, 0, .06, -.11); for (const s of [-1, 1]) box(.06, .27, .13, H, s * .142, .08, -.04); } if (o.cut === 'bun') ball(.085, H, 0, .33, -.1); if (o.cut === 'tail') { ball(.05, H, 0, .22, -.18); box(.075, .27, .06, H, 0, .07, -.2, .22); } if (o.cut === 'wild') for (let i = 0; i < 9; i++) cone(.055, .16, H, Math.cos(i * .8) * .1, .32 - i % 3 * .02, Math.sin(i * .8) * .1 - .02, 5, Math.sin(i * .8) * .7, 0, -Math.cos(i * .8) * .7); if (o.cut === 'curly') for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; ball(.075, H, Math.cos(a) * .14, .22 + i % 2 * .08 - (Math.sin(a) > 0 ? -.05 : .06), Math.sin(a) * .13 - .03, null, 6); }
    if (o.cap) { add(new T.SphereGeometry(.176, 8, 4, 0, PI * 2, 0, PI / 2), o.cap, 0, .185, -.01, 0, PI / 8, 0, [.98, .95, 1.03]); box(.2, .02, .13, o.cap, 0, .205, .19); }
    if (o.glasses) for (const s of [-1, 1]) add(new T.TorusGeometry(.043, .01, 4, 8), o.glasses, s * .058, .167, .155); if (o.beard) { ball(.09, o.beard, 0, .045, .09, [1.1, .9, .7]); }
    if (o.phones) { add(new T.TorusGeometry(.18, .017, 5, 10, PI), o.phones, 0, .17, -.01); for (const s of [-1, 1]) cyl(.05, .05, .045, o.phones, s * .168, .15, 0, 8, 0, 0, PI / 2); } if (o.mic) box(.014, .014, .12, o.phones, .15, .1, .09, 0, -.5);
    if (o.crown) { cyl(.135, .125, .06, '#ffc933', 0, .34, -.01, 8); for (let i = 0; i < 8; i++) cone(.034, .09, '#ffc933', Math.cos(i * PI / 4) * .118, .405, Math.sin(i * PI / 4) * .118 - .01, 4); }
  });
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const a = j['arm' + k] = J(body, s * .255, .45, 0), f = j['fore' + k] = J(a, 0, -.27, 0); put(a, () => { ball(.075, o.top, 0, -.01, 0, null, 6); cyl(.062, .052, .27, o.top, 0, -.14, 0, 6); }); put(f, () => { cyl(.05, .042, .2, o.sleeve || o.top, 0, -.1, 0, 6); box(.07, .1, .06, S, 0, -.245, 0); });
    const t = j['leg' + k] = J(hips, s * .09, -.05, 0), n = j['shin' + k] = J(t, 0, -.39, 0); put(t, () => cyl(.083, .065, .4, o.legs, 0, -.19, 0, 6)); put(n, () => { cyl(.062, .05, .36, o.legs, 0, -.18, 0, 6); box(.1, .08, .23, o.shoes || '#2a1711', 0, -.38, .045); });
  }
  j.mug = build(solid, () => { cyl(.042, .036, .09, '#fff4ec', 0, -.29, .06, 8); }); j.foreR.add(j.mug); j.mug.visible = false; return j;
}
// Angles: hips up and down, then body, head (tilt, turn), arm L, fore L, arm R, fore R (each forward), arms out, leg L, shin L, leg R, shin R.
export const POSE = {
  stand: t => [.86, 0, Math.sin(t * .9) * .05, Math.sin(t * .35) * .5, .05, .15, .05, .15, .1, 0, 0, 0, 0], walk: t => { const s = Math.sin(t * 7.4), c = Math.cos(t * 7.4); return [.86 + Math.abs(c) * .025, .06, 0, 0, -s * .55, .35, s * .55, .35, .07, s * .55, Math.max(0, -c) * .9, -s * .55, Math.max(0, c) * .9]; },
  type: t => [.5, .12, .16 + Math.sin(t * .7) * .05, Math.sin(t * .5) * .16, .78 + Math.sin(t * 13) * .035, .82 + Math.sin(t * 17) * .05, .78 + Math.sin(t * 15 + 1) * .035, .82 + Math.sin(t * 19 + 2) * .05, .03, 1.5, 1.5, 1.5, 1.5],
  sit: t => [.5, -.08, Math.sin(t * .6) * .07, Math.sin(t * .31) * .6, .45, .6, .45, .6, .06, 1.45, 1.35, 1.5, 1.45], sofa: t => [.42, -.2, .05, Math.sin(t * .4) * .5, .4, .5, .9 + .35 * Math.max(0, Math.sin(t * .5)), 1.1 + .6 * Math.max(0, Math.sin(t * .5)), .14, 1.5, 1.2, 1.55, 1.3],
  work: t => [.86, .1, .22, Math.sin(t * .5) * .2, .7 + Math.sin(t * 12) * .04, .85 + Math.sin(t * 16) * .05, .7 + Math.sin(t * 14 + 1) * .04, .85 + Math.sin(t * 18) * .05, .03, .05, 0, -.05, 0], drink: t => { const k = Math.max(0, Math.sin(t * .6)); return [.86, 0, -.1 * k, Math.sin(t * .3) * .5, .05, .2, .5 + .6 * k, 1.25 + .75 * k, .05, 0, 0, .1, .1]; },
  play: t => { const k = Math.sin(t * 2.6); return [.84, .15, .1, k * .3, .5, 1, .8 + k * .5, .9, .16, .15 + k * .1, .15, -.05, .15]; }, film: t => [.86, .16, .1, Math.sin(t * .4) * .1, 1.15, .75, 1.15, .75, .02, .1, .1, -.1, 0], jump: t => { const k = Math.abs(Math.sin(t * 7)); return [.86 + k * .3, 0, -.1, 0, 2.7, .2, 2.7, .2, .3, .1, .3 * k, .1, .3 * k]; },
};
export function pose(j, v, k) { const p = j.now ||= v.slice(); for (let i = 0; i < 13; i++) p[i] += (v[i] - p[i]) * k; j.hips.position.y = p[0]; j.body.rotation.x = p[1]; j.head.rotation.set(p[2], p[3], 0); j.armL.rotation.set(-p[4], 0, p[8]); j.foreL.rotation.x = -p[5]; j.armR.rotation.set(-p[6], 0, -p[8]); j.foreR.rotation.x = -p[7]; j.legL.rotation.x = -p[9]; j.shinL.rotation.x = p[10]; j.legR.rotation.x = -p[11]; j.shinR.rotation.x = p[12]; }
