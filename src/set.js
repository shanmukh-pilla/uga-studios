// The 3D film set: a rooftop in Visakhapatnam drawn in black ink on white, with washes of sky blue.
// Every page looks at the same set from its own camera positions (see SHOTS).
import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
THREE.ColorManagement.enabled = false;

const TONE = { w: [1, 1, 1], s: [0.85, 0.935, 0.985], b: [0.6, 0.82, 0.95], k: [0.07, 0.07, 0.08], g: [0.93, 0.95, 0.965] };
const FOG = '#eaf5fc', PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/* a Kit collects shapes and turns them into one mesh and one ink drawing */
class Kit {
  constructor() { this.p = []; this.c = []; this.l = []; this.m = new THREE.Matrix4(); }
  add(geo, tone = 'w', { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, edges = 24 } = {}) {
    const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));
    if (edges) { const e = new THREE.EdgesGeometry(geo, edges).applyMatrix4(m).attributes.position.array; for (const v of e) this.l.push(v); }
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m), a = g.attributes.position, t = TONE[tone], A = V(), B = V(), C = V();
    for (let i = 0; i < a.count; i += 3) {
      A.fromBufferAttribute(a, i); B.fromBufferAttribute(a, i + 1).sub(A); C.fromBufferAttribute(a, i + 2).sub(A); const n = B.cross(C).normalize();
      const sh = clamp(0.5 + 0.5 * (n.x * 0.35 + n.y * 0.75 + n.z * 0.4)), d = (1 - sh) * 0.42;
      for (let j = 0; j < 3; j++) { this.p.push(a.getX(i + j), a.getY(i + j), a.getZ(i + j)); this.c.push(t[0] * (1 - d * 0.75), t[1] * (1 - d * 0.36), t[2] * (1 - d * 0.1)); }
    }
    return this;
  }
  box(w, h, d, x, y, z, tone, o = {}) { return this.add(new THREE.BoxGeometry(w, h, d), tone, { x, y: y + h / 2, z, ...o }); }
  cyl(r, h, x, y, z, tone, o = {}, r2 = r, n = 20) { return this.add(new THREE.CylinderGeometry(r2, r, h, n), tone, { x, y: y + (o.mid ? 0 : h / 2), z, ...o }); }
  line(...pts) { for (let i = 1; i < pts.length; i++) this.l.push(...pts[i - 1], ...pts[i]); return this; }
  rod(a, b, r = 0.03, tone = 'k') { const A = V(...a), B = V(...b), d = B.clone().sub(A), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), e = new THREE.Euler().setFromQuaternion(q), c = A.add(B).multiplyScalar(0.5); return this.add(new THREE.CylinderGeometry(r, r, d.length(), 6), tone, { x: c.x, y: c.y, z: c.z, rx: e.x, ry: e.y, rz: e.z, edges: 0 }); }
  windows(x, y, z, w, h, nx, ny, face) { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u = -w / 2 + ((i + 0.5) * w) / nx, v = ((j + 0.5) * h) / ny, a = (w / nx) * 0.24, b = (h / ny) * 0.27, P = (s, t) => (face === 'z' ? [x + u + s, y + v + t, z] : [x, y + v + t, z + u + s]); this.line(P(-a, -b), P(a, -b), P(a, b), P(-a, b), P(-a, -b)); } return this; }
  build(ink, side = THREE.FrontSide) {
    const g = new THREE.Group(), geo = new THREE.BufferGeometry();
    if (this.p.length) { geo.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }))); }
    if (this.l.length) { const lg = new LineSegmentsGeometry(); lg.setPositions(this.l); const s = new LineSegments2(lg, ink); s.frustumCulled = false; g.add(s); }
    return g;
  }
}

function palm(k, x, y, z, h, s = 1) {
  const top = [x + 0.25 * s, y + h, z]; k.rod([x, y, z], [x + 0.1 * s, y + h * 0.5, z], 0.09 * s, 'w').rod([x + 0.1 * s, y + h * 0.5, z], top, 0.075 * s, 'w');
  k.line([x - 0.09 * s, y, z], [x, y + h * 0.5, z], [top[0] - 0.07 * s, top[1], z]).line([x + 0.09 * s, y, z], [x + 0.19 * s, y + h * 0.5, z], [top[0] + 0.07 * s, top[1], z]);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * PI * 2 + rnd() * 0.3, L = (1.5 + rnd() * 0.4) * s, up = 0.55 * s, P = (u, w) => [top[0] + Math.cos(a) * L * u - Math.sin(a) * w, top[1] + up * Math.sin(u * 2.6) - u * u * 0.7 * s, top[2] + Math.sin(a) * L * u + Math.cos(a) * w];
    const pos = []; for (let j = 0; j < 5; j++) { const u = j / 5, v = (j + 1) / 5, f = (q) => 0.24 * s * Math.sin(Math.min(1, q * 1.1 + 0.08) * PI) ** 0.7 * (q >= 1 ? 0 : 1); pos.push(...P(u, -f(u)), ...P(v, -f(v)), ...P(v, f(v)), ...P(u, -f(u)), ...P(v, f(v)), ...P(u, f(u))); k.line(P(u, -f(u)), P(v, -f(v))).line(P(u, f(u)), P(v, f(v))).line(P(u, 0), P(v, 0)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); k.add(g, i % 3 ? 's' : 'b', { edges: 0 }); const r = pos.slice(); for (let q = 0; q < r.length; q += 9) for (let w = 0; w < 3; w++) [r[q + w], r[q + 3 + w]] = [r[q + 3 + w], r[q + w]]; const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(r, 3)); k.add(g2, 's', { edges: 0 });
  }
}
const tank = (k, x, y, z, s = 1) => { k.cyl(0.62 * s, 1.05 * s, x, y + 0.3 * s, z, 'k', { edges: 0 }); for (const q of [0.35, 0.7, 1.05]) k.cyl(0.645 * s, 0.07 * s, x, y + q * s, z, 'k', { edges: 0 }); k.cyl(0.5 * s, 0.2 * s, x, y + 1.35 * s, z, 'k', { edges: 0 }, 0.24 * s).box(1.3 * s, 0.3 * s, 1.3 * s, x, y, z, 'w'); };
const dish = (k, x, y, z, ry) => { k.rod([x, y, z], [x, y + 0.7, z], 0.035).add(new THREE.SphereGeometry(0.62, 22, 5, 0, PI * 2, 0, 0.8), 'g', { x: x + Math.sin(ry) * -0.35, y: y + 0.6, z: z + Math.cos(ry) * -0.35, rx: 0.95, ry, edges: 30 }).add(new THREE.SphereGeometry(0.61, 22, 5, 0, PI * 2, 0, 0.8).scale(-1, 1, 1), 's', { x: x + Math.sin(ry) * -0.35, y: y + 0.6, z: z + Math.cos(ry) * -0.35, rx: 0.95, ry, edges: 0 }); };
function rail(k, a, b, y) { // the slotted parapet from the rooftop in Kibo
  const [x0, z0] = a, [x1, z1] = b, L = Math.hypot(x1 - x0, z1 - z0), ry = -Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, n = Math.round(L / 0.62);
  k.box(L, 0.22, 0.24, cx, y, cz, 'w', { ry }).box(L, 0.2, 0.28, cx, y + 0.98, cz, 'w', { ry });
  for (let i = 0; i <= n; i++) k.box(0.24, 0.76, 0.2, mix(x0, x1, i / n), y + 0.22, mix(z0, z1, i / n), 'w', { ry });
}
const GY = -9; // street level

function city(ink, phone) {
  const k = new Kit(), near = new Kit();
  // our building and the terrace
  near.box(14, 9, 11, 0, GY, 0, 'w').windows(0, GY + 0.4, 5.52, 13, 8, 7, 3, 'z').windows(7.02, GY + 0.4, 0, 10.4, 8, 5, 3, 'x');
  rail(near, [-6.85, -5.35], [6.85, -5.35], 0); rail(near, [-6.85, -5.35], [-6.85, 5.35], 0); rail(near, [6.85, -5.35], [6.85, 5.35], 0);
  near.box(3.4, 2.7, 2.6, -5, 0, -3.8, 'w').box(3.7, 0.18, 2.9, -5, 2.7, -3.8, 'w').box(0.95, 1.95, 0.06, -4.6, 0, -2.48, 'b'); tank(near, -5.4, 2.88, -4, 1.15); dish(near, -3.7, 2.88, -3.3, 0.5); dish(near, 5.9, 0, -4.2, -0.4);
  // the street on the right
  for (let z = 14; z > -90; z -= 3) near.line([11.6, GY + 0.02, z], [11.6, GY + 0.02, z - 1.4]);
  near.line([8.6, GY + 0.02, 40], [8.6, GY + 0.02, -100]).line([14.8, GY + 0.02, 40], [14.8, GY + 0.02, -100]);
  // his mother's house and the school, for Repati Bharatham
  near.box(6, 4, 7.4, 19.4, GY, 2, 'w').box(6.5, 0.25, 7.9, 19.4, GY + 4, 2, 'w').box(0.08, 2.3, 1.35, 16.38, GY, 3.6, 'b').box(0.1, 1.3, 1.9, 16.37, GY + 1.3, 0.8, 's').box(0.6, 0.12, 3, 15.8, GY + 0.62, 0.7, 'w');
  for (const z of [-0.6, 2]) near.box(0.4, 0.62, 0.12, 15.8, GY, z, 'w'); for (let i = 1; i < 7; i++) near.line([16.3, GY + 1.3, -0.15 + i * 0.27], [16.3, GY + 2.6, -0.15 + i * 0.27]); for (let i = 0; i < 9; i++) near.cyl(0.2, 0.5, 16.5, GY + 4.25, -1.4 + i * 0.85, 'w', { edges: 40 }, 0.2, 12); near.box(0.3, 0.12, 7.9, 16.5, GY + 4.75, 2, 'w');
  near.box(8, 6.4, 13, 20.6, GY, -13, 'w').box(8.4, 0.3, 13.4, 20.6, GY + 6.4, -13, 'w').windows(16.58, GY + 0.5, -13, 12.4, 5.6, 6, 2, 'x').box(1.6, 1, 4.4, 17.3, GY + 6.7, -13, 'k');
  // the city down to the sea
  const far = phone ? -46 : -62, taken = (x, z, w) => (x + w > 7.2 && x - w < 16) || (x > 13 && z > -21) || (Math.abs(x) < 9.5 && z > -8.5);
  for (let z = 2; z > far; z -= 4.6) for (let x = -46; x < 46; x += 4.9) {
    const w = 2.8 + rnd() * 1.5, d = 2.7 + rnd() * 1.3, h = 3 + rnd() * rnd() * 7.5 - (z < -40 ? 1.2 : 0), X = x + rnd() * 1.2, Z = z + rnd(); if (taken(X, Z, w / 2 + 0.6) || Math.abs(x) > 16 - z * 0.75) continue;
    k.box(w, h, d, X, GY, Z, rnd() < 0.24 ? 's' : 'w').box(w + 0.16, 0.16, d + 0.16, X, GY + h, Z, 'w');
    if (Z > -36) { k.windows(X, GY + 0.3, Z + d / 2 + 0.02, w * 0.92, h - 0.5, 3, Math.max(2, Math.round(h / 1.5)), 'z'); if (X < 8) k.windows(X + w / 2 + 0.02, GY + 0.3, Z, d * 0.92, h - 0.5, 2, Math.max(2, Math.round(h / 1.5)), 'x'); }
    const r = rnd(); if (r < 0.22) tank(k, X - w * 0.2, GY + h + 0.16, Z, 0.75); else if (r < 0.4) k.box(w * 0.42, 1.1, d * 0.4, X + w * 0.15, GY + h, Z - d * 0.15, 'w'); else if (r < 0.52) palm(k, X + w / 2 + 0.5, GY, Z + d / 2, h + 1.2, 1.1);
  }
  palm(near, -8.8, GY, -3, 11.6, 1.5); palm(near, 8, GY, -9.4, 9.6, 1.3); palm(near, 15.4, GY, -5, 6.4, 1.2); palm(near, 15.6, GY, 9, 6, 1.2);
  // land, sea and the headland
  const land = new THREE.PlaneGeometry(260, 110).rotateX(-PI / 2); k.add(land, 'g', { y: GY - 0.02, z: far + 52, edges: 0 }); k.add(new THREE.PlaneGeometry(320, 140).rotateX(-PI / 2), 'b', { y: GY - 0.06, z: far - 70, edges: 0 });
  for (let i = 0; i < 46; i++) { const x = (rnd() - 0.5) * 130, z = far - 5 - rnd() * 42, w = 1.5 + rnd() * 4; k.line([x, GY, z], [x + w, GY, z]); }
  const hill = new THREE.PlaneGeometry(64, 20, 22, 6).rotateX(-PI / 2), hp = hill.attributes.position; for (let i = 0; i < hp.count; i++) { const u = (hp.getX(i) + 32) / 64, v = Math.abs(hp.getZ(i)) / 10; hp.setY(i, Math.max(0, Math.sin(u * PI) ** 0.6 * 9.5 * (1 - v * v) + (rnd() - 0.5) * 1.6 * (1 - v))); } k.add(hill, 's', { x: 40, y: GY, z: far - 16, edges: 13 });
  k.box(0.9, 4, 0.9, 27, GY + 8.2, far - 16, 'w').box(1.1, 0.8, 1.1, 27, GY + 12.2, far - 16, 'k');
  for (const [x, z] of [[-14, far - 16], [6, far - 26]]) { k.line([x, GY, z], [x + 3, GY, z], [x + 2.5, GY - 0, z]).add(new THREE.ConeGeometry(1.4, 4.4, 3), 'w', { x: x + 1.5, y: GY + 3, z }).box(3.4, 0.5, 0.9, x + 1.5, GY, z, 'k'); }
  const g = new THREE.Group(); g.add(k.build(ink.thin), near.build(ink.main)); return g;
}

function gear(ink) { // everything a small crew needs
  const k = new Kit(), at = (x, y, z) => [x, y, z];
  // film camera on a tripod
  const cx = -1.4, cz = 0.2, y = 1.75; for (const [a, b] of [[-0.75, 0.6], [0.85, 0.5], [0, -0.9]]) k.rod(at(cx, y, cz), at(cx + a, 0, cz + b), 0.045); k.cyl(0.16, 0.2, cx, y - 0.1, cz, 'k');
  k.box(1.35, 0.78, 0.5, cx, y + 0.1, cz, 'w').box(0.34, 0.24, 0.24, cx - 0.84, y + 0.42, cz, 'k').box(0.5, 0.5, 0.04, cx - 0.1, y + 0.24, cz + 0.27, 'b');
  k.cyl(0.19, 0.4, cx + 0.87, y + 0.48, cz, 'k', { rz: PI / 2, mid: 1 }).cyl(0.26, 0.18, cx + 1.14, y + 0.48, cz, 'w', { rz: PI / 2, mid: 1 }).box(0.34, 0.66, 0.74, cx + 1.38, y + 0.15, cz, 'k');
  for (const [dx, r] of [[-0.36, 0.42], [0.42, 0.36]]) { k.cyl(r, 0.16, cx + dx, y + 0.9 + r, cz, 'w', { rx: PI / 2, mid: 1 }, r, 28).cyl(r * 0.2, 0.2, cx + dx, y + 0.9 + r, cz, 'k', { rx: PI / 2, mid: 1 }); for (let i = 0; i < 5; i++) { const a = i * PI * 0.4; k.cyl(r * 0.2, 0.17, cx + dx + Math.cos(a) * r * 0.6, y + 0.9 + r + Math.sin(a) * r * 0.6, cz, 'b', { rx: PI / 2, mid: 1 }, r * 0.2, 14); } }
  // softbox
  const lx = 3.9, lz = -2.9; for (const [a, b] of [[-0.6, 0.4], [0.6, 0.4], [0, -0.7]]) k.rod(at(lx, 0.7, lz), at(lx + a, 0, lz + b), 0.035); k.rod(at(lx, 0.4, lz), at(lx, 3.1, lz), 0.04);
  k.add(new THREE.CylinderGeometry(1.05, 0.3, 0.8, 4, 1).rotateY(PI / 4), 'k', { x: lx - 0.3, y: 3.35, z: lz + 0.2, rx: 1.25, ry: -0.6 }).add(new THREE.BoxGeometry(1.5, 0.05, 1.5), 'w', { x: lx - 0.53, y: 3.49, z: lz + 0.54, rx: 1.25, ry: -0.6 });
  // director's chair
  const c = (x0, z0, ry) => { const P = (a, b, d) => at(x0 + a * Math.cos(ry) + d * Math.sin(ry), b, z0 - a * Math.sin(ry) + d * Math.cos(ry)); for (const d of [-0.36, 0.36]) { k.rod(P(-0.42, 0, d), P(0.42, 0.8, d), 0.035).rod(P(0.42, 0, d), P(-0.42, 0.8, d), 0.035); } for (const a of [-0.42, 0.42]) k.rod(P(a, 0.8, -0.36), P(a, 1.75, -0.36), 0.035).rod(P(a, 1.12, -0.4), P(a, 1.12, 0.42), 0.04).rod(P(a, 0.8, 0.36), P(a, 1.12, 0.36), 0.03); const [sx, , sz] = P(0, 0, 0), [bx, , bz] = P(0, 0, -0.36); k.box(0.86, 0.05, 0.74, sx, 0.78, sz, 'b', { ry }).box(0.88, 0.34, 0.05, bx, 1.4, bz, 'k', { ry }); };
  c(-3.6, 2.1, 0.9);
  // cases, a slate and a cable
  k.box(1.1, 0.5, 0.7, -2.1, 0, -4.4, 'k', { ry: 0.2 }).box(0.8, 0.36, 0.55, -2, 0.5, -4.4, 'w', { ry: 0.1 }).box(0.7, 0.45, 0.6, 0.6, 0, -3.2, 'w', { ry: -0.4 }).add(new THREE.BoxGeometry(0.62, 0.42, 0.04), 'w', { x: 0.6, y: 0.68, z: -3.1, rx: -0.2, ry: -0.2 }).add(new THREE.BoxGeometry(0.62, 0.1, 0.05), 'k', { x: 0.58, y: 0.98, z: -3.14, rx: -0.2, ry: -0.2, rz: 0.22 });
  // monitor stand
  k.rod(at(2.3, 0, 1.7), at(2.3, 1.35, 1.7), 0.05).box(1.1, 0.06, 0.8, 2.3, 0, 1.7, 'k', { ry: 0.35 });
  return k.build(ink.main, THREE.DoubleSide);
}
export const EYE = 0.3;
function kite(ink) {
  const k = new Kit(), g = new THREE.Group(), T = [0, 1.62], L = [-1.52, 0.3], B = [0, -1.42], Q = [1.52, 0.3], t = [0, 1.2], l = [-1.272, 0.02], q = [1.272, 0.02];
  const flat = (pts, tone, z = 0) => { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))); k.add(new THREE.ShapeGeometry(s), tone, { z, edges: 0 }); };
  flat([T, Q, q, t, l, L], 'k'); flat([t, q, B, l], 'b'); for (const p of [[T, Q, B, L, T], [l, t, q], [T, B]]) k.line(...p.map(([x, y]) => [x, y, 0.01]));
  k.line(...Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [mix(-1.52, 1.52, u), 0.3 + 0.92 * Math.sin(u * PI), 0.02]; }));
  for (const x of [-0.43, 0.43]) k.add(new THREE.CircleGeometry(EYE, 32), 'w', { x, y: 0.3, z: 0.03, edges: 1 }); flat([[0, -1.3], [0.42, -1.75], [-0.42, -1.75]], 'k', 0.02); g.add(k.build(ink.main, THREE.DoubleSide));
  const eyes = new Kit(); for (const x of [-0.43, 0.43]) eyes.add(new THREE.CircleGeometry(0.18, 28), 'k', { x, y: 0.3, z: 0.05, edges: 0 }); const e = eyes.build(ink.main, THREE.DoubleSide); g.add(e); g.userData.eyes = e; return g;
}
function bus(ink) {
  const k = new Kit(), L = 8.4; k.box(2.5, 2.5, L, 0, 0.55, 0, 'w').box(2.54, 0.5, L + 0.04, 0, 0.95, 0, 'b').box(2.3, 0.12, L - 0.8, 0, 3.05, 0, 'w');
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) k.box(0.04, 0.95, 1, s * 1.27, 1.75, -3.35 + i * 1.24, 's'); for (const z of [-2.7, 2.6]) k.cyl(0.52, 0.3, s * 1.18, 0.52, z, 'k', { rz: PI / 2, mid: 1 }, 0.52, 24).cyl(0.2, 0.34, s * 1.18, 0.52, z, 'w', { rz: PI / 2, mid: 1 }, 0.2, 16); k.line([s * 1.31, 2.05, -3.9], [s * 1.31, 2.05, 3.4]).line([s * 1.31, 2.2, -3.9], [s * 1.31, 2.2, 3.4]); }
  k.box(2.2, 1.15, 0.05, 0, 1.6, L / 2 + 0.02, 's').box(1.7, 0.3, 0.06, 0, 2.78, L / 2 + 0.02, 'k').box(0.42, 0.22, 0.05, -0.85, 0.72, L / 2 + 0.04, 'w').box(0.42, 0.22, 0.05, 0.85, 0.72, L / 2 + 0.04, 'w').line([0, 1.6, L / 2 + 0.06], [0, 2.75, L / 2 + 0.06]);
  return k.build(ink.main);
}
function lights(ink) { // festival lights over the terrace
  const k = new Kit(), posts = [[-6.6, -2.2], [6.6, -5.1], [6.6, 4.6], [-6.6, 4.6]]; for (const [x, z] of posts) k.rod([x, 0, z], [x, 3.7, z], 0.045);
  for (const [a, b] of [[0, 1], [1, 2], [0, 2], [1, 3]]) { const [x0, z0] = posts[a], [x1, z1] = posts[b], P = (u) => [mix(x0, x1, u), 3.7 - Math.sin(u * PI) * 0.85, mix(z0, z1, u)], n = 22; for (let i = 0; i < n; i++) k.line(P(i / n), P((i + 1) / n)); for (let i = 1; i < n; i += 1) { const [x, y, z] = P(i / n); k.line([x, y, z], [x, y - 0.08, z]).add(new THREE.IcosahedronGeometry(0.12, 1), i % 3 ? 'b' : 'k', { x, y: y - 0.18, z, edges: 0 }); } }
  // clay lamps on the floor and along the wall
  const lamp = (x, y, z, q) => k.cyl(0.13 * q, 0.13 * q, x, y, z, 'w', { edges: 40 }, 0.24 * q, 14).add(new THREE.ConeGeometry(0.075 * q, 0.34 * q, 8), 'b', { x, y: y + 0.32 * q, z, edges: 50 });
  for (let i = 0; i < 9; i++) lamp(-5.6 + i * 1.4, 1.18, -5.35, 0.9);
  for (const [r, n] of [[0.55, 6], [1.15, 11], [1.8, 16]]) { for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; lamp(1 + Math.cos(a) * r, 0, -0.6 + Math.sin(a) * r, 1); } const c = Array.from({ length: 49 }, (_, i) => [1 + Math.cos((i / 48) * PI * 2) * (r + 0.3), 0.015, -0.6 + Math.sin((i / 48) * PI * 2) * (r + 0.3)]); k.line(...c); }
  return k.build(ink.main, THREE.DoubleSide);
}
function reel(ink) { // the string the boy is left with
  const k = new Kit(); k.cyl(0.3, 0.7, 0, 0, 0, 'b', { rx: PI / 2, mid: 1 }, 0.3, 24).rod([0, 0, -0.95], [0, 0, 0.95], 0.05); for (const z of [-0.36, 0.36]) k.cyl(0.46, 0.07, 0, 0, z, 'w', { rx: PI / 2, mid: 1 }, 0.46, 28); return k.build(ink.main);
}
class Firework {
  constructor(x, y, z, r, tone, delay) {
    this.at = [x, y, z]; this.r = r; this.delay = delay; this.n = 64; const g = (this.g = new LineSegmentsGeometry()); this.pos = new Float32Array(this.n * 6 * 6); g.setPositions(this.pos);
    this.mat = new LineMaterial({ color: tone, linewidth: 1.7, transparent: true, fog: false }); this.mesh = new LineSegments2(g, this.mat); this.mesh.frustumCulled = false;
    this.dir = Array.from({ length: this.n }, (_, i) => { const c = 1 - (2 * (i + 0.5)) / this.n, a = i * 2.39996, q = Math.sqrt(1 - c * c), v = 0.88 + rnd() * 0.24; return [Math.cos(a) * q * v, c * v, Math.sin(a) * q * v]; });
  }
  tick(t, on) {
    const u = ((t + this.delay) % 5.2) / 3.4; this.mesh.visible = on > 0.02 && u < 1; if (!this.mesh.visible) return; const [x, y, z] = this.at, r = this.r, head = 1 - Math.pow(1 - u, 2.6), tail = clamp((u - 0.18) * 1.25), a = this.g.attributes.instanceStart.data.array; let o = 0;
    for (const [i, j, k] of this.dir) for (let s = 0; s < 6; s++) for (const e of [s, s + 1]) { const q = mix(tail, head, e / 6); a[o++] = x + i * r * q; a[o++] = y + j * r * q - q * q * r * 0.38; a[o++] = z + k * r * q; }
    this.g.attributes.instanceStart.data.needsUpdate = true; this.mat.opacity = on * clamp((1 - u) * 3);
  }
}

/* camera positions: eye, target, how far the picture is pushed down the frame, and what is on stage */
const K0 = [3.4, 7.2, -9], BUS = 1.5;
export const SHOTS = {
  home: { eye: [9.8, 7.2, 19], at: [0.4, 0.6, -5], drop: 0.29, kite: [10.6, 8.6, -9], phone: { eye: [10, 9.6, 25], at: [1.8, 0.2, -5], drop: 0.2 } },
  monitor: { monitor: true, kite: [4.6, 7.4, -9] },
  kibo: { eye: [2.6, 4, 9.4], at: [-1, 4.7, -6], side: 0.2, kite: [-0.6, 5.6, -2.4], ks: 1.35, phone: { eye: [1, 4.4, 15], at: [-0.6, 4.6, -6], drop: 0.12 } },
  made: { eye: [2.4, 2.1, 7.4], at: [1.2, 1.5, 0], side: -0.18, kite: [1.2, 1.75, 0.4], ks: 0.95, lie: 0.16, phone: { drop: 0.14, eye: [1.8, 2.2, 11] } },
  flight: { eye: [5.6, 13, 16], at: [2.4, 5.5, -14], side: 0.2, kite: [4.4, 10.4, -4], ks: 1.2, phone: { drop: 0.12, eye: [5, 13, 21] } },
  gone: { eye: [3.4, 1.9, 4.6], at: [2.4, 1.9, -9], side: -0.17, kite: [8, 8.6, -34], ks: 1, cut: true, phone: { drop: 0.12 } },
  bus: { eye: [8.9, -5.9, 14.6], at: [13, -6.7, -4], side: 0.15, kite: [6, 11, -30], phone: { drop: 0.12, eye: [8.8, -5.2, 21] } },
  school: { eye: [9.4, -5.4, -0.4], at: [17.6, -5.4, -13], side: -0.17, kite: [6, 11, -30], phone: { eye: [8.4, -5, 4], drop: 0.12 } },
  door: { eye: [7.6, -6.9, 7.2], at: [16.4, -6.6, 1.6], side: 0.19, kite: [6, 11, -30], bus: -40, phone: { eye: [7.3, -6.6, 12], drop: 0.12 } },
  ride: { eye: [8.2, 1.4, 21], at: [12.6, -8, -2], side: -0.17, kite: [6, 11, -30], bus: 1, phone: { eye: [8.2, 3, 29], drop: 0.12 } },
  terrace: { eye: [5.4, 3.6, 13.4], at: [0.6, 3.3, -6], side: 0.15, kite: [40, 40, -60], lights: true, fire: 0.75, phone: { drop: 0.08, eye: [3, 4, 19] } },
  under: { eye: [2.4, 1.5, 5.6], at: [0.9, 1.7, -5], side: -0.16, kite: [40, 40, -60], lights: true, fire: 0.35, phone: { drop: 0.12, eye: [2, 1.9, 8] } },
  sky: { eye: [2, 8, 18], at: [1, 9.6, -20], side: 0.14, kite: [40, 40, -60], lights: true, fire: 1, phone: { drop: 0.12 } },
  after: { eye: [9, 10, 19], at: [-1, 0.4, -8], side: -0.12, kite: [40, 40, -60], lights: true, fire: 0, phone: { drop: 0.12 } },
  crew: { eye: [2.6, 2.6, 7.6], at: [-0.6, 1.9, -1], side: 0.17, kite: [5, 9, -20], phone: { eye: [2, 2.8, 10.5], drop: 0.12 } },
  slate: { eye: [3.4, 3.2, 5], at: [1.2, 1.4, -4], side: 0.18, kite: [5, 8, -16], phone: { drop: 0.12, eye: [3, 3.6, 8] } },
  high: { eye: [-9, 15, 20], at: [3.5, -3, -9], side: 0.12, kite: [3, 9, -6], phone: { drop: 0.12, eye: [-10, 18, 28] } },
};

export async function start(canvas, { stage, shots, root, still }) {
  const phone = innerWidth < 760, calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(FOG, 34, 104); const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 260);
  const ink = { main: new LineMaterial({ color: '#0b0c0e', linewidth: phone ? 1.05 : 1.35, fog: true }), thin: new LineMaterial({ color: '#15181c', linewidth: phone ? 0.75 : 0.95, fog: true }) };
  const K = kite(ink), B = bus(ink), F = lights(ink), G = gear(ink), S = reel(ink), story = ['kibo', 'bus', 'terrace'].includes(shots[0]); G.visible = !story; S.visible = shots[0] === 'kibo'; S.position.set(2, 0.47, -2.2); S.rotation.y = 0.5; scene.add(city(ink, phone), G, S, K, B, F);
  const fire = [new Firework(-3, 13, -22, 6, '#0b0c0e', 0), new Firework(7, 16, -30, 7.5, '#4db1ea', 1.7), new Firework(-13, 15, -34, 7, '#4db1ea', 3.4), new Firework(14, 11.5, -26, 5, '#0b0c0e', 2.6), new Firework(1, 19, -40, 8, '#0b0c0e', 4.3)]; for (const f of fire) scene.add(f.mesh);
  // the monitor, where the first film starts
  const MW = 2.9, MH = MW / 2.353, mon = new THREE.Group(), mk = new Kit(); mk.box(MW + 0.16, MH + 0.16, 0.12, 0, -(MH + 0.16) / 2, -0.075, 'k'); mon.add(mk.build(ink.main)); mon.position.set(2.3, 2.02, 1.7); mon.rotation.y = 0.35;
  const tex = new THREE.TextureLoader().load(root + 'img/k-rest.webp', () => still && frame()); tex.anisotropy = 4; mon.add(new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshBasicMaterial({ map: tex, fog: false }))); scene.add(mon);
  const sg = new LineSegmentsGeometry(), SN = 24, sp = new Float32Array(SN * 6); sg.setPositions(sp); const string = new LineSegments2(sg, ink.main); string.frustumCulled = false; scene.add(string);

  let W, H, vis = true; const list = shots.map((n) => SHOTS[n]), look = new THREE.Vector2(), aim = new THREE.Vector2();
  const pick = (s, k) => (W < 760 && s.phone?.[k] !== undefined ? s.phone[k] : s[k]);
  function view(s) {
    if (s.monitor) { const t = Math.tan((cam.fov * PI) / 360), d = Math.min(MW / (2 * t * cam.aspect), MH / (2 * t)) * 0.97, n = V(0, 0, 1).applyEuler(mon.rotation); return { eye: mon.position.clone().addScaledVector(n, d), at: mon.position.clone(), x: 0, y: 0 }; }
    return { eye: V(...pick(s, 'eye')), at: V(...pick(s, 'at')), x: W < 760 ? 0 : s.side || 0, y: pick(s, 'drop') || 0 };
  }
  function size() { const r = canvas.parentElement.getBoundingClientRect(); W = r.width; H = r.height; gl.setPixelRatio(Math.min(devicePixelRatio, phone ? 2 : 1.75)); gl.setSize(W, H, false); cam.aspect = W / H; for (const m of [ink.main, ink.thin, ...fire.map((f) => f.mat)]) m.resolution.set(W, H); }
  addEventListener('pointermove', (e) => aim.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), { passive: true });
  let t0 = performance.now(), frozen = null; const box = V();
  function frame() {
    const t = frozen ?? (performance.now() - t0) / 1000, r = stage.getBoundingClientRect(), run = r.height - H, p = run > 0 ? clamp(-r.top / run) * (list.length - 1) : 0;
    const i = Math.min(Math.floor(p), list.length - 1), j = Math.min(i + 1, list.length - 1), hold = list[j].monitor ? [0, 0.86] : [0.2, 0.86], f = ease(clamp((p - i - hold[0]) / (hold[1] - hold[0]))), A = list[i], C = list[j], a = view(A), b = view(C);
    look.lerp(calm ? box.set(0, 0, 0) : aim, 0.05); const e = a.eye.lerp(b.eye, f), g = a.at.lerp(b.at, f), sway = C.monitor ? 1 - f : 1;
    if (f > 0 && f < 1 && !C.monitor) e.y += Math.sin(f * PI) * Math.min(3, a.eye.distanceTo(b.eye) * 0.12);
    cam.position.set(e.x + look.x * 0.5 * sway, e.y + look.y * 0.25 * sway, e.z); cam.lookAt(g); cam.setViewOffset(W, H, -mix(a.x, b.x, f) * W, -mix(a.y, b.y, f) * H, W, H); cam.updateProjectionMatrix();
    // kite
    const kp = V(...A.kite).lerp(V(...C.kite), f), ks = mix(A.ks || 1.25, C.ks || 1.25, f), lie = mix(A.lie ? 1 : 0, C.lie ? 1 : 0, f), air = (1 - lie) * (calm ? 0 : 1); K.scale.setScalar(ks);
    K.position.set(kp.x + Math.sin(t * 0.7) * 0.35 * air, kp.y + Math.sin(t * 1.1) * 0.22 * air, kp.z); K.rotation.set(-0.12 * (1 - lie) - 0.2 * lie, Math.atan2(cam.position.x - K.position.x, cam.position.z - K.position.z) * 0.8, Math.sin(t * 0.8) * 0.12 * air + 0.05);
    K.userData.eyes.position.set(clamp(look.x * 0.09, -0.09, 0.09), clamp(look.y * 0.09, -0.09, 0.09), 0);
    const cut = mix(A.cut ? 1 : 0, C.cut ? 1 : 0, f), s0 = [2, 0.5, -2.2]; string.visible = lie < 0.9 && kp.x < 30; const arr = sg.attributes.instanceStart.data.array; let o = 0; const end = K.localToWorld(V(0, 0.2, 0)); for (let q = 0; q < SN; q++) for (const u0 of [q, q + 1]) { const u = (u0 / SN) * (1 - cut * 0.82); arr[o++] = mix(s0[0], end.x, u) + Math.sin(u * 14) * cut * 0.3; arr[o++] = Math.max(0.04, mix(s0[1], end.y, Math.pow(u, 1.35)) - cut * u * 14); arr[o++] = mix(s0[2], end.z, u); } sg.attributes.instanceStart.data.needsUpdate = true;
    // bus
    const auto = ((t * 3.2 + 40) % 90) - 75, bz = (s) => (s.bus !== undefined ? s.bus : null); const bA = bz(A) ?? (shots[0] === 'bus' ? BUS : auto), bC = bz(C) ?? (shots[0] === 'bus' ? BUS : auto); B.position.set(shots[0] === 'bus' ? 13.1 : 10.2, GY + (calm ? 0 : Math.sin(t * 9) * 0.012), mix(bA, bC, f)); 
    const li = mix(A.lights ? 1 : 0, C.lights ? 1 : 0, f); F.visible = li > 0.5; const on = mix(A.fire || 0, C.fire || 0, f); for (const q of fire) q.tick(calm && !still ? 1.4 : t, on); mon.visible = !story;
    gl.render(scene, cam);
    stage.dispatchEvent(new CustomEvent('shot', { detail: { p, f: p - i, i } }));
  }
  size(); addEventListener('resize', () => { size(); if (!running) frame(); });
  let running = false; const loop = () => { if (!running) return; frame(); requestAnimationFrame(loop); };
  const awake = () => { const on = vis && !document.hidden && !still; if (on && !running) { running = true; loop(); } else if (!on) running = false; };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; awake(); }).observe(stage); document.addEventListener('visibilitychange', awake); frame(); awake();
  return { frame: (t) => { frozen = t; size(); frame(); }, stage, n: list.length };
}
