// Every object on the site is a cloud of grains plus a thin outline drawing.
// Grain: [x, y, z, blue 0..1, brightness, motion, w]. The motions are explained in engine.js.
const R = Math.random, PI = Math.PI, TAU = PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const gauss = () => (R() + R() + R() - 1.5) / 1.5;

export const EYE = { x: 0.43, y: 0.3, r: 0.3, pupil: 0.185 };
export const page = (x) => 0.2 * Math.sin(Math.abs(x) * 1.7);   // the curve of an open notebook
export const PEN = { rows: 5, x0: 0.24, x1: 1.5, y0: 0.72, dy: 0.32 };
export const penAt = (u) => { const q = Math.min(u, 0.9999) * PEN.rows, f = q % 1; return [lerp(PEN.x0, PEN.x1, f), PEN.y0 - Math.floor(q) * PEN.dy + Math.sin(f * 60) * 0.045 * Math.sin(f * 17)]; };

class Shape {
  constructor(name) { this.name = name; this.parts = []; this.lines = []; }
  fill(weight, fn) { this.parts.push([weight, fn]); return this; }
  // a polyline becomes an outline and, with weight, a dusting of grains along it
  line(pts, { w = 0, blue = 0, bright = 1, id = 0, k = 0, close = false, op = 1, jit = 0.012 } = {}) {
    pts = pts.map((p) => [p[0], p[1], p[2] || 0]);
    if (close) pts.push(pts[0]);
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(...pts[i].map((v, j) => v - pts[i - 1][j])));
    const total = len[len.length - 1] || 1;
    if (op) this.lines.push({ pts, u: len.map((l) => l / total), blue, op, id, k });
    if (w) this.fill(w, () => {
      const d = R() * total; let i = 1; while (i < pts.length - 1 && len[i] < d) i++;
      const f = (d - len[i - 1]) / (len[i] - len[i - 1] || 1), a = pts[i - 1], b = pts[i];
      return [lerp(a[0], b[0], f) + gauss() * jit, lerp(a[1], b[1], f) + gauss() * jit, lerp(a[2], b[2], f) + gauss() * jit, blue, bright, id, k];
    });
    return this;
  }
  build(n) {
    const pos = new Float32Array(n * 3), info = new Float32Array(n * 4);
    const parts = [...this.parts, [this.dust ?? 0.09, () => [gauss() * 9, gauss() * 5, gauss() * 5 - 1, R() < 0.3 ? 1 : 0, 0.3 + R() * 0.3, 11, R()]]];
    const sum = parts.reduce((s, p) => s + p[0], 0), order = Uint32Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0, t = order[i]; order[i] = order[j]; order[j] = t; }
    let i = 0, acc = 0;
    for (const [w, fn] of parts) {
      acc += w; const end = Math.min(n, Math.round((acc / sum) * n));
      for (; i < end; i++) { const g = fn(), o = order[i]; pos.set(g.slice(0, 3), o * 3); info.set(g.slice(3, 7), o * 4); }
    }
    return { pos, info };
  }
}
const circle = (x, y, r, z = 0, n = 64, a0 = 0, a1 = TAU, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [x + Math.cos(a) * r, y + Math.sin(a) * ry, z]; });
const curve = (f, n = 60) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const box = (x0, y0, x1, y1, z = 0) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };
const inside = (poly, x0, y0, x1, y1, no) => { for (let i = 0; i < 80; i++) { const x = lerp(x0, x1, R()), y = lerp(y0, y1, R()); if (inPoly(poly, x, y) && !(no && no(x, y))) return [x, y]; } return poly[0]; };
const disc = (r0, r1) => { const r = Math.sqrt(lerp(r0 * r0, r1 * r1, R())), a = R() * TAU; return [Math.cos(a) * r, Math.sin(a) * r]; };

const make = {
  sand(s) { s.dust = 0.03; return s.fill(1, () => [(R() - 0.5) * 15, 0.02, (R() - 0.5) * 10, R() < 0.15 ? 1 : 0, 0.35 + R() * 0.5, 1, R()]); },

  // Kibo: two pencil circles on paper
  eyes(s) {
    for (const x of [-1.15, 1.15]) {
      s.line(circle(x, 0, 1), { w: 0.14 }).line(circle(x, 0, 0.62), { w: 0.1 }).line(circle(x + 0.03, 0.02, 0.66, 0, 64, 0.4, 5.9), { w: 0.04, op: 0.5 });
      s.fill(0.3, () => { const [a, b] = disc(0, 0.6); return [x + a, b, 0, 0, 0.32 + R() * 0.5, 0, 0]; });
      s.fill(0.08, () => { const [a, b] = disc(0.66, 0.98); return [x + a, b, 0, 0, 0.3, 0, 0]; });
    }
    return s;
  },

  kite(s) {
    const T = [0, 1.62], L = [-1.52, 0.3], B = [0, -1.42], Q = [1.52, 0.3], t = [0, 1.2], l = [-1.2, 0.02], q = [1.2, 0.02];
    const eye = (x, y) => Math.hypot(Math.abs(x) - EYE.x, y - EYE.y) < EYE.r + 0.012;
    const belly = [t, q, B, l], band = [T, Q, q, t, l, L];
    s.fill(0.36, () => { const [x, y] = inside(belly, -1.2, -1.42, 1.2, 1.2, eye); return [x, y, -0.05 * x * x, 0, 0.35 + R() * 0.4, 0, 0]; });
    s.fill(0.2, () => { const [x, y] = inside(band, -1.52, 0, 1.52, 1.62, eye); return [x, y, -0.05 * x * x, 1, 0.7 + R() * 0.5, 0, 0]; });
    s.fill(0.24, () => { const [a, b] = disc(0, EYE.r); return [(R() < 0.5 ? -EYE.x : EYE.x) + a, EYE.y + b, 0.03, 0, 1.25, 3, 0]; });
    for (const x of [-EYE.x, EYE.x]) s.line(circle(x, EYE.y, EYE.r, 0.03), { w: 0.015 }).line(circle(x, EYE.y, EYE.pupil, 0.04), { id: 9, op: 0.8 });
    s.line([T, Q, B, L], { close: true, w: 0.05 }).line([L, l, B, q, Q], { op: 0.5 }).line([l, t, q], { op: 0.6 });
    s.line([T, B], { w: 0.02, op: 0.8 }).line(curve((u) => [lerp(-1.52, 1.52, u), 0.3 + 0.92 * Math.sin(u * PI), 0.02]), { w: 0.02, op: 0.8 });
    const tail = (d) => curve((u) => [Math.sin(u * 5) * 0.12 * u + d, -1.42 - u * 2.1, 0]);
    s.line(tail(-0.05), { id: 2, k: 1, op: 0.7 }).line(tail(0.05), { id: 2, k: 1, op: 0.7 });
    s.fill(0.05, () => { const u = R(); return [Math.sin(u * 5) * 0.12 * u + (R() - 0.5) * 0.1, -1.42 - u * 2.1, 0, 1, 1, 2, u]; });
    return s.line([[0, -1.3], [-0.42, -1.72], [0.42, -1.72]], { close: true, w: 0.03, blue: 1 });
  },

  // the same kite, high up, on a long string, with the wind around it
  sky(s) {
    const k = 0.42, C = [1.5, 1.35], P = (x, y) => [C[0] + x * k, C[1] + y * k, 0];
    s.line([P(0, 1.62), P(1.52, 0.3), P(0, -1.42), P(-1.52, 0.3)], { close: true, w: 0.05 }).line([P(0, 1.62), P(0, -1.42)], { op: 0.6 }).line([P(-1.2, 0), P(0, 1.2), P(1.2, 0)], { op: 0.7 });
    s.fill(0.09, () => { const [x, y] = inside([[0, 1.62], [1.52, 0.3], [0, -1.42], [-1.52, 0.3]], -1.52, -1.42, 1.52, 1.62); const e = Math.hypot(Math.abs(x) - 0.43, y - 0.3) < 0.3; return [...P(x, y), e ? 0 : y > 0.7 - Math.abs(x) * 0.6 ? 1 : 0, e ? 1.4 : 0.5, 0, 0]; });
    s.line(curve((u) => [C[0] + Math.sin(u * 7) * 0.09, C[1] - 0.6 - u * 1.1, 0]), { w: 0.02, blue: 1 });
    s.line(curve((u) => [lerp(-3.4, C[0], u), lerp(-2.9, C[1], Math.pow(u, 1.5)), 0.6 * (1 - u)]), { w: 0.05, op: 0.7 });
    for (let i = 0; i < 9; i++) { const y = lerp(-1.8, 2.4, R()), z = -1.5 - R() * 2, x = gauss() * 3, h = 0.05 + R() * 0.15; s.fill(0.075, () => { const u = R(); return [x + (u - 0.5) * 4, y + Math.sin(u * PI) * h + gauss() * 0.22 * Math.sin(u * PI), z + gauss() * 0.2, R() < 0.35 ? 1 : 0, 0.28 + R() * 0.25, 7, 0]; }); }
    return s;
  },

  // the kite goes and the reel is left behind
  reel(s) {
    const D = (x, z, r) => curve((u) => [x, Math.sin(u * TAU) * r, z + Math.cos(u * TAU) * r]);
    for (const x of [-0.62, 0.62]) { s.line(D(x, 0, 0.95), { w: 0.1 }).line(D(x, 0, 0.42), { w: 0.03, op: 0.6 }); s.fill(0.12, () => { const [a, b] = disc(0.42, 0.95); return [x, a, b, x > 0 ? 0 : 1, 0.45, 0, 0]; }); }
    for (let i = 0; i < 16; i++) s.line(D(-0.55 + i * 0.073, 0, 0.44 + 0.02 * (i % 2)), { op: 0.35 });
    s.fill(0.34, () => { const a = R() * TAU; return [lerp(-0.6, 0.6, R()), Math.sin(a) * 0.46, Math.cos(a) * 0.46, 0, 0.5 + R() * 0.5, 0, 0]; });
    for (const a of [0.4, 2.2, 3.6, 5.2]) s.line([[-1.35, Math.sin(a) * 0.09, Math.cos(a) * 0.09], [1.6, Math.sin(a) * 0.09, Math.cos(a) * 0.09]], { w: 0.02, op: 0.7 });
    return s.line(curve((u) => [0.1 + u * 1.9 + Math.sin(u * 9) * 0.22, 0.44 - 1.35 * Math.min(1, u * 1.6) + Math.sin(u * 13) * 0.05, 0.45 + Math.cos(u * 8) * 0.4 * u]), { w: 0.06, blue: 1 });
  },

  // Repati Bharatham: his mother's door
  door(s) {
    const g = (p, o) => s.line(p, { w: 0.03, ...o });
    g([[-2.7, -1.5], [2.7, -1.5]], { w: 0.05 }); g([[-2.5, -1.5], [-2.5, 1.3], [2.5, 1.3], [2.5, -1.5]], { w: 0.09 }); g([[-2.75, 1.3], [-2.6, 1.55], [2.6, 1.55], [2.75, 1.3]], { close: true, w: 0.05 });
    for (let i = 0; i < 13; i++) { const x = -2.4 + i * 0.4; g(circle(x, 1.83, 0.16, 0, 20, 0, TAU, 0.24), { w: 0.006, op: 0.6 }); } g([[-2.6, 2.1], [2.6, 2.1]], { w: 0.03 });
    g(box(-1.5, -1.5, -0.4, 0.75), { close: true, w: 0.05 });
    for (let i = 0; i < 8; i++) s.line(curve((u) => [-1.43 + i * 0.14 + Math.sin(u * 5 + i) * 0.03, 0.7 - u * 2.15, 0.02]), { op: 0.35, id: 0 });
    s.fill(0.3, () => { const x = R(), y = R(); return [-1.48 + x * 1.06, 0.74 - y * 2.2, Math.sin(x * 30) * 0.05, 1, 0.5 + 0.5 * Math.abs(Math.sin(x * 25)), 0, 0]; });
    g(box(0.4, -0.35, 1.9, 0.75), { close: true, w: 0.05 }); for (let i = 1; i < 9; i++) g([[0.4 + i * 0.167, -0.35], [0.4 + i * 0.167, 0.75]], { w: 0.008, op: 0.6 }); for (let i = 1; i < 5; i++) g([[0.4, -0.35 + i * 0.22], [1.9, -0.35 + i * 0.22]], { w: 0.008, op: 0.4 });
    g(box(0.1, -0.85, 2.2, -0.75, 0.35), { close: true, w: 0.05 }); for (const x of [0.25, 2.05]) g([[x, -0.85, 0.35], [x, -1.5, 0.35]]);
    return s.fill(0.16, () => [lerp(-2.5, 2.5, R()), lerp(-1.5, 1.3, R()), -0.05, 0, 0.22, 0, 0]);
  },

  // the bus window with the city going past
  bus(s) {
    s.line(box(-2.5, -1.35, 2.5, 1.45), { close: true, w: 0.06 }).line(box(-2.65, -1.5, 2.65, 1.6), { close: true, w: 0.04, op: 0.6 }).line([[0.9, -1.35], [0.9, 1.45]], { w: 0.02 }).line([[0.98, -1.35], [0.98, 1.45]], { op: 0.5 });
    for (const y of [-0.55, -0.45, 0.02, 0.1]) s.line([[-2.5, y, 0.12], [2.5, y, 0.12]], { w: 0.018 });
    const S = (p, w, o) => s.line(p.map(([x, y]) => [x, y, -0.35]), { w, op: 0, id: 7, bright: 0.85, jit: 0.02, ...o });
    const ground = -1.2; S([[-3.2, ground], [3.2, ground]], 0.05);
    for (const [x, h, w] of [[-2.9, 1.2, 0.55], [-1.1, 1.7, 0.5], [0.9, 1.0, 0.7], [2.3, 1.5, 0.45]]) { S(box(x, ground, x + w, ground + h), 0.035, { close: true }); s.fill(0.03, () => [x + 0.07 + ((R() * 4) | 0) * w * 0.24, ground + 0.15 + ((R() * 6) | 0) * h * 0.15, -0.35, 1, 1.2, 7, 0]); }
    for (const x of [-1.8, 0.35, 1.9]) { S(curve((u) => [x + Math.sin(u * 2) * 0.06, ground + u * 1.75]), 0.02); for (let i = 0; i < 7; i++) { const a = (i / 6) * PI * 1.2 - 0.3; S(curve((u) => [x + 0.055 + Math.cos(a) * u * 0.5, ground + 1.75 + Math.sin(a) * u * 0.4 - u * u * 0.3], 12), 0.008); } }
    S([[-0.45, ground], [-0.45, 0.75], [-0.55, 0.75], [-0.32, 1.15], [-0.09, 0.75], [-0.19, 0.75], [-0.19, ground]], 0.04); S(circle(-0.32, 0.45, 0.1), 0.02, { blue: 1 });
    return s.fill(0.09, () => [lerp(-3.2, 3.2, R()), lerp(-1.2, 1.4, R()), -0.6, R() < 0.5 ? 1 : 0, 0.3, 7, 0]);
  },

  notebook(s) {
    const edge = (x0, x1, y) => curve((u) => { const x = lerp(x0, x1, u); return [x, y, page(x)]; }, 30);
    for (const d of [-1, 1]) {
      s.line([...edge(0, d * 1.75, 1.15), ...edge(d * 1.75, 0, -1.15)], { close: true, w: 0.05 });
      for (let i = 1; i < 5; i++) s.line([...edge(0, d * 1.75, 1.15), ...edge(d * 1.75, 0, -1.15)].map(([x, y, z]) => [x * (1 + i * 0.006), y, z - i * 0.03]), { op: 0.25 });
      for (let i = 0; i < 6; i++) s.line(edge(d * 0.14, d * 1.62, 0.66 - i * 0.32), { op: 0.22 });
    }
    s.line([[0, 1.15], [0, -1.15]], { w: 0.02 });
    s.fill(0.3, () => { const x = lerp(-1.75, 1.75, R()); return [x, lerp(-1.15, 1.15, R()), page(x), 0, 0.4 + R() * 0.25, 0, 0]; });
    for (let r = 0; r < 6; r++) s.fill(0.03, () => { const f = R(), x = -1.6 + f * lerp(1.1, 1.4, Math.sin(r * 9) * 0.5 + 0.5); return [x, 0.72 - r * PEN.dy + Math.sin(f * 60 + r) * 0.045 * Math.sin(f * 17 + r), page(x) + 0.01, 1, 1, 0, 0]; });
    s.fill(0.2, () => { const u = R(), [x, y] = penAt(u); return [x, y, page(x) + 0.01, 1, 1.4, 8, u]; });
    const d = [0.36, 0.42, 0.95], n = Math.hypot(...d), at = (h, a, r) => [(d[0] / n) * h + Math.cos(a) * r, (d[1] / n) * h + Math.sin(a) * r * 0.9, (d[2] / n) * h - Math.cos(a) * r * 0.38];
    const rad = (h) => (h < 0.22 ? h * 0.3 + 0.004 : 0.075);
    s.fill(0.2, () => { const h = R() * 1.75; return [...at(h, R() * TAU, rad(h)), h < 0.2 ? 0 : 1, 1.3, 4, 0]; });
    for (const a of [0.6, 2.7, 4.6]) s.line([at(0, a, 0), at(0.22, a, 0.07), at(1.75, a, 0.075)], { id: 4, blue: 1 });
    return s.line(curve((u) => at(1.75, u * TAU, 0.075), 20), { id: 4, blue: 1 });
  },

  // The Day Before Diwali: a hand sparkler, a burst, an arc of light
  sparkler(s) {
    s.line([[0, 0], [-0.55, -2.5]], { w: 0.05 });
    s.fill(0.7, () => { const a = R() * TAU, c = R() * 2 - 1, r = 0.5 + Math.pow(R(), 2) * 1.6, q = Math.sqrt(1 - c * c); return [Math.cos(a) * q * r, Math.sin(a) * q * r, c * r, R() < 0.3 ? 1 : 0, 1.5, 5, R()]; });
    return s.fill(0.12, () => [gauss() * 0.09, gauss() * 0.12, gauss() * 0.09, 0, 1.5, 0, 0]);
  },
  burst(s) {
    s.dust = 0.06;
    for (const [x, y, z, r, n, b] of [[0, 0.35, 0, 2.3, 90, 0.2], [-2.3, 1.2, -1.5, 1.3, 46, 1], [2.2, -0.9, -1, 1.2, 40, 0.6]]) for (let i = 0; i < n; i++) {
      const c = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, q = Math.sqrt(1 - c * c), rr = r * (0.9 + R() * 0.2), blue = R() < b ? 1 : 0;
      const P = (u) => { const e = 1 - Math.pow(1 - u, 2); return [x + Math.cos(a) * q * rr * e, y + Math.sin(a) * q * rr * e - u * u * r * 0.32, z + c * rr * e]; };
      s.fill(1 / 176, () => { const u = Math.pow(R(), 0.6), p = P(u); return [p[0] + gauss() * 0.02, p[1] + gauss() * 0.02, p[2], blue, 0.25 + Math.pow(u, 3) * 1.6, 10, u]; });
    }
    return s;
  },
  ring(s) {
    const spin = { id: 6 };
    s.line(circle(0, 0, 1.75), { w: 0.2, ...spin }).line(circle(0, 0, 1.66), { op: 0.5, ...spin }).line(circle(0, 0, 0.2), { w: 0.04, ...spin });
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; s.line([[Math.cos(a) * 0.2, Math.sin(a) * 0.2], [Math.cos(a + 0.12) * 1.66, Math.sin(a + 0.12) * 1.66]], { w: 0.008, op: 0.4, ...spin }); }
    s.fill(0.3, () => { const a = R() * TAU, r = 1.72 + Math.abs(gauss()) * 0.12; return [Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.05, R() < 0.4 ? 1 : 0, 1.4, 6, 0]; });
    return s.fill(0.25, () => { const a = R() * TAU, u = R(), r = 1.75 + u * 0.9; return [Math.cos(a + u * 0.7) * r, Math.sin(a + u * 0.7) * r, gauss() * 0.1, 1, 1.1 * (1 - u), 6, 0]; });
  },

  // the studio: a film camera with turning reels
  camera(s) {
    const cube = (x0, y0, z0, x1, y1, z1, w) => { for (const z of [z0, z1]) s.line(box(x0, y0, x1, y1, z), { close: true, w }); for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) s.line([[x, y, z0], [x, y, z1]], { w: w / 2 }); };
    cube(-1.15, -0.75, -0.4, 0.75, 0.5, 0.4, 0.05); cube(-1.5, -0.15, -0.2, -1.15, 0.25, 0.2, 0.015); cube(-0.2, -0.95, -0.25, 0.3, -0.75, 0.25, 0.015);
    s.fill(0.16, () => [lerp(-1.15, 0.75, R()), lerp(-0.75, 0.5, R()), 0.4, 0, 0.3, 0, 0]);
    const lens = (x, r) => curve((u) => [x, -0.12 + Math.sin(u * TAU) * r, Math.cos(u * TAU) * r]);
    for (const [x, r] of [[0.75, 0.32], [1.15, 0.32], [1.2, 0.42], [1.55, 0.46]]) s.line(lens(x, r), { w: 0.03 });
    for (let i = 0; i < 8; i++) { const c = Math.cos((i / 8) * TAU), n = Math.sin((i / 8) * TAU); s.line([[0.75, -0.12 + n * 0.32, c * 0.32], [1.15, -0.12 + n * 0.32, c * 0.32], [1.2, -0.12 + n * 0.42, c * 0.42], [1.55, -0.12 + n * 0.46, c * 0.46]], { w: 0.008, op: 0.6 }); }
    s.fill(0.06, () => { const a = R() * TAU, r = Math.sqrt(R()) * 0.42; return [1.52, -0.12 + Math.sin(a) * r, Math.cos(a) * r, 1, 1.4, 0, 0]; });
    s.fill(0.13, () => { const u = R(), a = R() * TAU, r = Math.sqrt(R()) * (0.42 + u * 0.85); return [1.6 + u * 2.6, -0.12 + Math.sin(a) * r, Math.cos(a) * r, 1, 0.75 * (1 - u), 0, 0]; });
    for (const [cx, cy, r, id] of [[-0.72, 1.12, 0.62, 12], [0.42, 1.02, 0.52, 13]]) {
      s.line(circle(cx, cy, r), { w: 0.07, id }).line(circle(cx, cy, r * 0.92), { op: 0.4, id }).line(circle(cx, cy, 0.09), { w: 0.01, id });
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; s.line(circle(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.21), { w: 0.02, op: 0.8, id }); }
      s.fill(0.08, () => { for (;;) { const [a, b] = disc(0.09, r); let hit = false; for (let i = 0; i < 5; i++) hit ||= Math.hypot(a - Math.cos((i / 5) * TAU) * r * 0.55, b - Math.sin((i / 5) * TAU) * r * 0.55) < r * 0.21; if (!hit) return [cx + a, cy + b, 0, 0, 0.45, id, 0]; } });
    }
    for (const [x, z] of [[-0.95, 0.7], [0.1, -0.8], [1, 0.65]]) s.line([[0.05, -0.95, 0], [x, -2.6, z]], { w: 0.03 });
    return s;
  },
};

// Grains that rebuild a real frame of a film: more grains where the frame is brighter.
async function fromPhoto(s, src, { width = 5.6, depth = 0.5, power = 1.6, floor = 0.06, bright = 1, skip }) {
  const im = new Image(); im.src = src; await im.decode();
  const c = document.createElement('canvas'), w = (c.width = 300), h = (c.height = Math.round((300 * im.height) / im.width)), x = c.getContext('2d');
  x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, L = (i, j) => d[(j * w + i) * 4] / 255;
  s.dust = 0.05;
  return s.fill(1, () => { let i, j, l; do { i = (R() * w) | 0; j = (R() * h) | 0; l = Math.max(0, L(i, j) - floor); } while (R() > Math.pow(l, power) || skip?.(i / w, j / h)); return [((i + R()) / w - 0.5) * width, (0.5 - (j + R()) / h) * width * (h / w), (l - 0.5) * depth, 0, bright * (0.45 + l * 0.8), 0, 0]; });
}
const photos = { board: ['r-board.webp', { width: 5.4, depth: 0.1, power: 2, floor: 0.24, bright: 1.1, skip: (u, v) => (u > 0.705 && v < 0.27) || (u > 0.56 && v < 0.08) || (u > 0.695 && v < 0.12) }], face: ['d-wheel.webp', { width: 6, depth: 0.7 }] };

export async function shape(name, root) {
  const s = new Shape(name), p = photos[name];
  if (!p) return make[name](s);
  try { return await fromPhoto(s, root + 'img/' + p[0], p[1]); } catch { return make.sparkler(new Shape(name)); }
}
