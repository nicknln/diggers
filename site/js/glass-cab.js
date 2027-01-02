// The Rippa R15 Eco's glass cab, modelled from photos of the real one: full width, with a curved glass back, a glass door down to the floor and a mesh guard in front.
import * as THREE from 'three';
import { danger, tag, fuel } from './labels.js';

// W: half its width. BACK: where the sides start to curve round to the back. R: how tight that curve is
const W = 0.6, BACK = -0.78, R = 0.26, FRONT = 0.6, TOP = 3.2;
const step = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
const path = (pts, p) => { pts.forEach((q, i) => i ? (q.length === 4 ? p.quadraticCurveTo(...q) : p.lineTo(...q)) : p.moveTo(...q)); p.closePath(); return p; };
// Round the outside from the front right to the front left: x, z, and which way is out
const round = (from = FRONT) => { const out = [], side = Math.max(1, Math.round((from - BACK) / 0.025));
  for (let i = 0; i < side; i++) out.push([from + (BACK - from) * i / side, W, 0, 1]);
  for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; out.push([BACK - R * Math.sin(a), W - R + R * Math.cos(a), -Math.sin(a), Math.cos(a)]); }
  for (let i = 1; i < 24; i++) { const z = (W - R) * (1 - i / 12), q = Math.PI * z / (2 * (W - R)), n = 0.04 * Math.PI / (W - R) * Math.cos(q) * Math.sin(q), m = Math.hypot(1, n); out.push([BACK - R - 0.04 * Math.cos(q) ** 2, z, -1 / m, n / m]); }
  return [...out, ...out.slice(0, side + 15).reverse().map(([x, z, a, b]) => [x, -z, a, -b])]; };

// The body's colours, and where the blue meets the grey along each side
const skirtTop = (x) => 1.05 + 0.23 * (1 - step(-0.78, -0.4, x));
const blueTop = (x, z) => z < 0 ? (x < -0.49 ? 1.58 : 0) : x < -0.45 ? 1.58 : 1.58 - 0.53 * step(-0.55, 0.42, x) ** 1.15;
const SIDE = [[0.6, 1.05], [0.6, 2.84], [0.6, TOP, 0.24, TOP], [-0.8, TOP]];
const RIGHT = [[-0.8, 1.575], [-0.46, 1.57], ...Array.from({ length: 16 }, (_, i) => { const x = -0.42 + i * 0.05; return [x, blueTop(x, 1) - 0.005]; }), ...SIDE];
const LEFT = [[-0.8, 1.575], [-0.58, 1.565], [-0.5, 1.55, -0.495, 1.45], [-0.495, 1.05], ...SIDE];
const WINDOW = [[-0.64, 1.9], [0.4, 1.9], [0.465, 1.9, 0.465, 1.965], [0.465, 2.78], [0.465, 3.09, 0.16, 3.09], [-0.64, 3.09], [-0.7, 3.09, -0.7, 3.03], [-0.7, 1.96], [-0.7, 1.9, -0.64, 1.9]];
const DOOR = [[-0.2, 1.16], [0.4, 1.16], [0.465, 1.16, 0.465, 1.225], [0.465, 2.78], [0.465, 3.09, 0.16, 3.09], [-0.64, 3.09], [-0.7, 3.09, -0.7, 3.03], [-0.7, 1.99], [-0.7, 1.9, -0.6, 1.88], [-0.4, 1.83, -0.32, 1.68], [-0.265, 1.57, -0.265, 1.44], [-0.265, 1.225], [-0.265, 1.16, -0.2, 1.16]];
const square = (w, y0, y1, r = 0.06) => [[-w + r, y0], [w - r, y0], [w, y0, w, y0 + r], [w, y1 - r], [w, y1, w - r, y1], [-w + r, y1], [-w, y1, -w, y1 - r], [-w, y0 + r], [-w, y0, -w + r, y0]];
const SCREEN = square(0.46, 2.17, 2.97, 0.07), LOWER = square(0.46, 1.4, 2.07);

// ---- Artwork: the maker's badge and stickers
const mark = (x, c, y, a, colour) => { x.strokeStyle = colour; x.lineWidth = a * 0.19; x.beginPath(); x.arc(c, y, a, 0, 7); x.stroke(); x.beginPath(); x.moveTo(c - a * 0.62, y + a * 0.5); x.lineTo(c - a * 0.02, y - a * 0.68); x.lineTo(c + a * 0.62, y + a * 0.5); x.stroke(); x.beginPath(); x.moveTo(c - a * 0.1, y + a * 0.5); x.lineTo(c + a * 0.2, y - a * 0.05); x.stroke(); };
const badge = (x, w, h) => { x.fillStyle = '#f2f4f6'; x.beginPath(); x.roundRect(h * 0.3, h * 0.12, w - h * 0.34, h * 0.76, h * 0.38); x.fill(); x.beginPath(); x.arc(h * 0.5, h * 0.5, h * 0.49, 0, 7); x.fill(); x.fillStyle = '#1f2f9e'; x.beginPath(); x.roundRect(h * 0.1, h * 0.2, w * 0.6, h * 0.6, h * 0.3); x.fill(); x.beginPath(); x.arc(h * 0.5, h * 0.5, h * 0.42, 0, 7); x.fill(); mark(x, h * 0.5, h * 0.5, h * 0.31, '#fff');
  x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = `800 ${h * 0.52}px Archivo, Arial, sans-serif`; x.fillText('RIPPA', h * 1.02, h * 0.53, w * 0.42); x.fillStyle = '#1b1f3a'; x.font = `800 ${h * 0.34}px Archivo, Arial, sans-serif`; x.fillText('R15 ECO', w * 0.66, h * 0.53, w * 0.29); };
const maker = (x, w, h) => { mark(x, h * 0.5, h * 0.5, h * 0.4, '#f2f4f6'); x.fillStyle = '#f2f4f6'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = `800 ${h * 0.84}px Archivo, Arial, sans-serif`; x.fillText('RIPPA', h * 1.12, h * 0.54, w - h * 1.15); };
const noise = (x, w, h) => { x.fillStyle = '#eceeef'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b1f24'; x.fillRect(w * 0.1, h * 0.08, w * 0.24, h * 0.26); x.fillRect(w * 0.42, h * 0.16, w * 0.46, h * 0.05); x.fillRect(w * 0.42, h * 0.27, w * 0.34, h * 0.05); x.font = `800 ${h * 0.56}px Archivo, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('93', w * 0.5, h * 0.69); };
export function glassCab({ upper, B, K, T, S, LAMP, AMBER, SEAT, SILVER, DARK, RED, V, mat, add, ext, plan, box, cyl, tube, poly, onSide, print, boot }) {
  const SHELL = mat('#353c44', 0.4, { clearcoat: 0.6, clearcoatRoughness: 0.14 }), SKIRT = mat('#2c3238', 0.5, { clearcoat: 0.4, clearcoatRoughness: 0.3 }), RIM = mat('#0c0e10', 0.25, { clean: true, clearcoat: 1, clearcoatRoughness: 0.05 }), PLASTIC = mat('#15181b', 0.6), SATIN = mat('#23282e', 0.85), FIN = mat('#0d4792', 0.45, { clearcoat: 0.5 });
  const PANE = mat('#6f8791', 0.04, { clean: true, transparent: true, opacity: 0.22, depthWrite: false, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.DoubleSide });
  const clear = (q) => { q.castShadow = false; q.renderOrder = 3; return q; };
  // Keeps a pressed panel's face dead flat, so reflections run across it in one piece
  const level = (o) => { const p = o.geometry.attributes.position, n = o.geometry.attributes.normal; o.geometry.computeBoundingBox(); const { min, max } = o.geometry.boundingBox; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > max.z - 1e-4) n.setXYZ(i, 0, 0, 1); else if (z < min.z + 1e-4) n.setXYZ(i, 0, 0, -1); } return o; };
  const rounded = (x0, x1, y0, y1, q) => [[x0 + q, y0], [x1 - q, y0], [x1, y0, x1, y0 + q], [x1, y1 - q], [x1, y1, x1 - q, y1], [x0 + q, y1], [x0, y1, x0, y1 - q], [x0, y0 + q], [x0, y0, x0 + q, y0]];
  // Something flat on a side of the machine, standing out by `out`. A frame is the same shape with its middle cut away
  const stuck = (pts, out, m, s, b = 0.002, inner = null) => { const shape = path(pts, new THREE.Shape()); if (inner) shape.holes.push(path(inner, new THREE.Path())); return level(ext(shape, 0.02, m, upper, s * (W - 0.01 + out), b)); };
  // A finned vent pressed into the blue panels. q: its corners, top back, top front, bottom front, bottom back
  const vent = (q, s, fins) => { const c = q.reduce((a, [x, y]) => [a[0] + x / 4, a[1] + y / 4], [0, 0]), grow = (d) => q.map(([x, y]) => { const u = x - c[0], v = y - c[1], k = 1 + d / Math.hypot(u, v); return [c[0] + u * k, c[1] + v * k]; }), soft = (l) => l.flatMap((p, i) => { const a = l[(i + 3) % 4], b = l[(i + 1) % 4], to = (e) => { const k = 0.014 / Math.hypot(e[0] - p[0], e[1] - p[1]); return [p[0] + (e[0] - p[0]) * k, p[1] + (e[1] - p[1]) * k]; }; return [to(a), [...p, ...to(b)]]; });
    const S0 = -0.008, edge = soft(grow(0)); stuck(edge, S0 + 0.001, DARK, s, 0); stuck(soft(grow(0.02)), S0 + 0.007, B, s, 0.004, edge); const [a, b, d, e] = q, mix = (p, r, k) => [p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k];
    for (let i = 1; i < fins; i++) { const k = i / fins, l = mix(a, e, k), g = mix(b, d, k), len = Math.hypot(g[0] - l[0], g[1] - l[1]) - 0.004, o = box(len, 0.0075, 0.012, FIN, upper, (l[0] + g[0]) / 2, (l[1] + g[1]) / 2, s * (W - 0.007), 0.002); o.rotation.z = Math.atan2(g[1] - l[1], g[0] - l[0]); } };
  // A wall that follows the outline, with softened edges. lo and hi: its bottom and top at each point
  const wall = (line, lo, hi, m, { off = 0, b = 0.014, thick = 0.04 } = {}) => { const P = [], N = [], U = [], I = [], rows = 6; let far = 0;
    line.forEach(([x, z, a, c], i) => { if (i) far += Math.hypot(x - line[i - 1][0], z - line[i - 1][1]); const y0 = typeof lo === 'number' ? lo : lo(x, z), y1 = Math.max(y0 + 0.001, typeof hi === 'number' ? hi : hi(x, z)), e = Math.min(b, (y1 - y0) / 2);
      for (const [d, y, n] of [[thick, y0, -1], [e, y0, -0.8], [0, y0 + e, 0], [0, y1 - e, 0], [e, y1, 0.8], [thick, y1, 1]]) { const k = Math.sqrt(1 - n * n); P.push(x - a * (d + off), y, z - c * (d + off)); N.push(a * k, n, c * k); U.push(far, y); } });
    for (let i = 0; i < line.length - 1; i++) for (let j = 0; j < rows - 1; j++) { const q = i * rows + j; I.push(q, q + 1, q + rows, q + 1, q + rows + 1, q + rows); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const o = add(g.toNonIndexed(), m, upper); m.side = THREE.DoubleSide; return o; };
  const all = round(), rear = all.filter(([x]) => x <= BACK + 0.001), flat = (pts) => poly(pts.map(([x, z]) => [x, -z]));

  // ---- Lower body: grey skirt, blue engine covers, grey band under the back window
  plan(flat([[FRONT + 0.05, 0.5], [FRONT + 0.05, -0.5], [FRONT - 0.05, -W + 0.02], [BACK, -W + 0.03], [BACK - R + 0.03, -0.3], [BACK - R + 0.03, 0.3], [BACK, W - 0.03], [FRONT - 0.05, W - 0.02]]), 0.29, SKIRT, upper, 0.7, 0.02);
  wall(all, 0.69, skirtTop, SKIRT, { b: 0.022 }); wall(all.filter(([x, z]) => z > 0 || x < -0.49), (x) => skirtTop(x) - 0.02, blueTop, B, { off: 0.008 });
  wall(rear, 1.585, 1.905, SHELL, { b: 0.018 }); wall(rear, 3.07, TOP, SHELL, { b: 0.03, thick: 0.06 });
  for (const s of [-1, 1]) { const q = ext(poly([[0.44, 0.7], [0.66, 0.7], [0.66, 1.0], [0.62, 1.05], [0.44, 1.05]]), 0.1, SKIRT, upper, s * 0.545, 0.02); q.position.z = s * 0.545; }
  box(0.05, 0.34, 1.02, SATIN, upper, 0.634, 0.87, 0, 0.012);
  // the curved glass back, black round its edges
  clear(wall(rear, 1.9, 3.08, PANE, { off: 0.022, b: 0, thick: 0.01 })); for (const [a, b] of [[1.895, 1.955], [3.0, 3.085]]) wall(rear, a, b, RIM, { off: 0.014, b: 0.004, thick: 0.012 });
  for (const s of [-1, 1]) wall(rear.filter(([, z]) => s * z > W - 0.1), 1.9, 3.08, RIM, { off: 0.014, b: 0.002, thick: 0.012 });
  // raised ribs, lock, slots and lamps across the back
  for (const y of [1.37, 1.42, 1.47]) tube(rear.filter(([, z]) => Math.abs(z) < 0.33).filter((_, i) => i % 2 === 0).map(([x, z]) => V(x + 0.004, y - 0.035 * Math.cos(z * 9.5), z)), 0.008, B, upper);
  { const q = cyl(0.022, 0.02, K, upper, BACK - R - 0.005, 1.5, -0.3); q.rotation.set(0, 0, Math.PI / 2); } for (let i = 0; i < 4; i++) { const a = 1.25 - i * 0.14, q = box(0.006, 0.09, 0.016, DARK, upper, BACK - (R - 0.008) * Math.sin(a), 1.47, W - R + (R - 0.008) * Math.cos(a), 0.001); q.rotation.y = -Math.PI / 2 - a; }
  const behind = (w, h, draw, y, z, x = BACK - R - 0.045) => { const q = print(w, h, draw, upper); q.position.set(x, y, z); q.rotation.y = -Math.PI / 2; return q; };
  behind(0.42, 0.09, maker, 1.14, 0); behind(0.075, 0.1, danger, 1.0, -0.31, BACK - R - 0.012); behind(0.075, 0.055, tag, 1.4, -0.33, BACK - R - 0.006);
  for (const s of [-1, 1]) { const q = cyl(0.03, 0.012, K, upper, BACK - R - 0.008, 1.1, s * 0.34); q.rotation.set(0, 0, Math.PI / 2); const r = cyl(0.022, 0.016, SILVER, upper, BACK - R - 0.01, 1.1, s * 0.34); r.rotation.set(0, 0, Math.PI / 2); }

  // ---- The two sides: a pressed steel frame, black-edged glass
  const glazed = (pts, put, m = 0.03) => { const xs = pts.flatMap((p) => p.length === 4 ? [p[0], p[2]] : [p[0]]), ys = pts.flatMap((p) => p.length === 4 ? [p[1], p[3]] : [p[1]]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, kx = 1 - 2 * m / (Math.max(...xs) - Math.min(...xs)), ky = 1 - 2 * m / (Math.max(...ys) - Math.min(...ys));
    const ring = path(pts, new THREE.Shape()); ring.holes.push(path(pts.map((p) => p.map((v, i) => i % 2 ? cy + (v - cy) * ky : cx + (v - cx) * kx)), new THREE.Path())); put(ext(ring, 0.022, RIM, upper, 0, 0.004)); put(clear(ext(path(pts, new THREE.Shape()), 0.008, PANE, upper, 0, 0))); };
  for (const [s, outline, hole] of [[1, RIGHT, WINDOW], [-1, LEFT, DOOR]]) { const shape = path(outline, new THREE.Shape()); shape.holes.push(path(hole, new THREE.Path())); level(ext(shape, 0.085, SHELL, upper, s * (W - 0.0425), 0.026)); glazed(hole, (q) => { q.position.z = s * (W - 0.026); }); }
  // the front: windscreen above, glass behind a mesh guard below
  const ahead = (q, x) => { q.rotation.y = Math.PI / 2; q.position.set(x, 0, 0); return q; };
  { const shape = path([[-0.54, 1.04], [0.54, 1.04], [0.54, 3.06], [-0.54, 3.06]], new THREE.Shape()); for (const h of [SCREEN, LOWER]) { shape.holes.push(path(h, new THREE.Path())); glazed(h, (q) => ahead(q, 0.566)); } ahead(level(ext(shape, 0.06, SHELL, upper, 0, 0.012)), 0.56); }
  { const X = 0.618, lo = 1.385, hi = 2.085, w = 0.475; tube([[lo + 0.03, -w], [hi - 0.03, -w], [hi, -w + 0.03], [hi, w - 0.03], [hi - 0.03, w], [lo + 0.03, w], [lo, w - 0.03], [lo, -w + 0.03], [lo + 0.03, -w]].flatMap(([y, z], i, l) => { const n = l[i + 1]; return n ? [V(X, y, z), V(X, (y * 2 + n[0]) / 3, (z * 2 + n[1]) / 3), V(X, (y + n[0] * 2) / 3, (z + n[1] * 2) / 3)] : [V(X, y, z)]; }), 0.011, PLASTIC, upper);
    for (let i = 1; i < 11; i++) cyl(0.0052, hi - lo, PLASTIC, upper, X, (lo + hi) / 2, -w + i * 2 * w / 11, 8).rotation.x = 0; for (let i = 1; i < 8; i++) cyl(0.0052, 2 * w, PLASTIC, upper, X + 0.006, lo + i * (hi - lo) / 8, 0, 8);
    for (const s of [-1, 1]) for (const y of [lo + 0.07, hi - 0.07]) { const q = cyl(0.017, 0.045, S, upper, X - 0.006, y, s * (w + 0.022), 6); q.rotation.set(0, 0, Math.PI / 2); } }
  { const q = print(0.3, 0.07, badge, upper); q.position.set(0.592, 1.25, 0.34); q.rotation.y = Math.PI / 2; const r = cyl(0.016, 0.02, S, upper, 0.595, 1.2, -0.4, 6); r.rotation.set(0, 0, Math.PI / 2); }

  // ---- Roof, with a peak over the windscreen that carries the lamps
  plan(flat([[0.3, W - 0.03], ...rear.map(([x, z, a, c]) => [x - a * 0.025, z - c * 0.025]), [0.3, -W + 0.03]]), 0.05, SATIN, upper, TOP - 0.035, 0.018);
  ext(poly([[0.1, TOP - 0.03], [0.1, TOP + 0.012], [0.655, TOP + 0.03], [0.69, TOP + 0.005], [0.59, 2.99], [0.545, 2.985], [0.52, TOP - 0.05]]), 2 * W - 0.11, SATIN, upper, 0, 0.008);
  for (const s of [-1, 1]) { const z = s * 0.45, lamp = (r, d, m, x) => { const q = cyl(r, d, m, upper, x, 3.1, z, 40); q.rotation.set(0, 0, Math.PI / 2 - 0.12); q.scale.set(0.74, 1, 1.12); return q; }; lamp(0.08, 0.07, K, 0.672); lamp(0.076, 0.012, S, 0.707); lamp(0.064, 0.014, LAMP, 0.71); for (const k of [-0.5, 0, 0.5]) box(0.004, 0.07, 0.005, S, upper, 0.719, 3.1, z + k * 0.07, 0.001);
    ext(poly([[0.2, TOP], [0.655, TOP + 0.022], [0.665, TOP + 0.075], [0.6, TOP + 0.08]]), 0.2, SATIN, upper, s * 0.445, 0.008); box(0.05, 0.02, 0.07, K, upper, 0.64, TOP + 0.085, z, 0.004);
    const e = add(new THREE.TorusGeometry(0.026, 0.008, 10, 24), S, upper, -0.12, TOP + 0.05, s * 0.5); e.rotation.y = 0.5; cyl(0.014, 0.03, S, upper, -0.12, TOP + 0.02, s * 0.5, 12).rotation.x = 0; }
  box(0.14, 0.02, 0.06, K, upper, -1.06, 3.15, 0.4, 0.004); cyl(0.052, 0.035, K, upper, -1.13, 3.175, 0.4).rotation.x = 0; cyl(0.046, 0.1, AMBER, upper, -1.13, 3.24, 0.4).rotation.x = 0; cyl(0.047, 0.014, AMBER, upper, -1.13, 3.297, 0.4).rotation.x = 0;

  // ---- Right side: louvre, tool hatch, hinged window, filler cap and labels
  box(0.25, 0.25, 0.012, K, upper, -0.55, 1.735, W + 0.001, 0.003); for (let i = 0; i < 8; i++) { const q = box(0.19, 0.016, 0.022, PLASTIC, upper, -0.55, 1.64 + i * 0.027, W + 0.008, 0.005); q.rotation.x = 0.5; } for (const x of [-0.66, -0.44]) for (const y of [1.63, 1.84]) cyl(0.007, 0.018, S, upper, x, y, W + 0.002, 10);
  { // tool hatch: a door of its own in a narrow gap, with two hinges and a turn latch
    stuck(rounded(-0.035, 0.375, 1.455, 1.795, 0.034), 0.0012, DARK, 1, 0); stuck(rounded(-0.029, 0.369, 1.461, 1.789, 0.03), 0.0075, SHELL, 1, 0.005);
    for (const y of [1.535, 1.715]) { box(0.05, 0.036, 0.012, SHELL, upper, 0.385, y, W + 0.008, 0.004); cyl(0.0085, 0.05, PLASTIC, upper, 0.373, y, W + 0.014, 20).rotation.x = 0; cyl(0.006, 0.005, S, upper, 0.397, y, W + 0.015, 6); }
    cyl(0.03, 0.008, PLASTIC, upper, 0.025, 1.625, W + 0.01, 48); cyl(0.023, 0.014, SILVER, upper, 0.025, 1.625, W + 0.01, 48); box(0.034, 0.009, 0.01, PLASTIC, upper, 0.025, 1.625, W + 0.018, 0.003).rotation.z = 0.5; }
  vent([[-0.765, 1.462], [-0.475, 1.4], [-0.44, 1.35], [-0.7, 1.365]], 1, 8); vent([[-0.695, 1.325], [-0.435, 1.308], [-0.43, 1.215], [-0.63, 1.225]], 1, 8); for (let i = 0; i < 5; i++) { const x = -0.745 + i * 0.05; stuck([[x, 1.56], [x + 0.02, 1.56], [x + 0.045, 1.5], [x + 0.025, 1.5]], -0.0065, DARK, 1, 0); }
  cyl(0.034, 0.02, SILVER, upper, -0.34, 1.39, W - 0.004); cyl(0.025, 0.028, K, upper, -0.34, 1.39, W - 0.003); onSide(print(0.095, 0.095, fuel, upper), -0.255, 1.28, W - 0.006, 1); onSide(print(0.095, 0.095, tag, upper), -0.145, 1.25, W - 0.006, 1);
  // ---- Left side: the door, its handle, grab rail and hinges
  vent([[-0.765, 1.45], [-0.56, 1.5], [-0.545, 1.405], [-0.73, 1.365]], -1, 8); vent([[-0.725, 1.325], [-0.545, 1.36], [-0.55, 1.235], [-0.66, 1.22]], -1, 9);
  tube([[0.535, 2.8], [0.535, 2.4], [0.535, 2.0], [0.535, 1.6], [0.535, 1.25], [0.533, 1.16], [0.525, 1.118], [0.507, 1.1], [0.46, 1.095], [0.36, 1.095], [0.1, 1.095], [-0.22, 1.095]].map(([x, y]) => V(x, y, -W)), 0.0035, DARK, upper).castShadow = false;
  box(0.045, 0.2, 0.03, PLASTIC, upper, 0.405, 1.5, -W + 0.014, 0.008); for (const y of [1.43, 1.57]) cyl(0.02, 0.016, S, upper, 0.405, y, -W - 0.006, 20); cyl(0.014, 0.05, K, upper, 0.405, 1.5, -W - 0.022); cyl(0.026, 0.018, K, upper, 0.405, 1.5, -W - 0.05);
  tube([V(0.57, 1.3, -W + 0.01), V(0.58, 1.33, -W - 0.045), V(0.58, 1.8, -W - 0.05), V(0.58, 2.3, -W - 0.045), V(0.57, 2.33, -W + 0.01)], 0.012, PLASTIC, upper);
  const hinge = (x, y, s, long) => { box(long, 0.055, 0.03, PLASTIC, upper, x, y, s * (W + 0.012), 0.01); cyl(0.018, 0.085, PLASTIC, upper, x + (s > 0 ? long / 2 : -long / 2), y, s * (W + 0.016), 20).rotation.x = 0; cyl(0.011, 0.012, S, upper, x - long * 0.2 * s, y, s * (W + 0.03), 6); };
  for (const y of [2.05, 2.8]) { hinge(0.455, y, 1, 0.19); hinge(-0.7, y, -1, 0.15); }
  for (const s of [-1, 1]) { onSide(print(0.4, 0.07, badge, upper), 0.32, 0.87, W + 0.002, s); stuck(rounded(-0.62, 0.0, 0.742, 0.802, 0.029), 0.0005, SATIN, s, 0); stuck(rounded(-0.632, 0.012, 0.73, 0.814, 0.04), 0.0045, SKIRT, s, 0.003, rounded(-0.62, 0.0, 0.742, 0.802, 0.029)); onSide(print(0.07, 0.085, s > 0 ? noise : danger, upper), 0.06, 0.875, W + 0.002, s); cyl(0.012, 0.012, S, upper, 0.55, 0.77, s * W, 6); }

  // ---- Mirrors, and a wiper on the windscreen
  for (const s of [-1, 1]) { const z = s * 0.72; tube([V(0.58, 2.62, s * 0.585), V(0.64, 2.62, s * 0.63), V(0.665, 2.72, s * 0.65), V(0.67, 2.93, s * 0.655), V(0.675, 2.985, s * 0.68), V(0.675, 2.97, s * 0.72), V(0.675, 2.8, s * 0.725)], 0.011, PLASTIC, upper); box(0.05, 0.11, 0.05, PLASTIC, upper, 0.585, 2.62, s * 0.59, 0.008);
    const q = ext(poly(square(0.115, -0.17, 0.17, 0.05)), 0.06, PLASTIC, upper, 0, 0.022); q.rotation.y = Math.PI / 2 - s * 0.16; q.position.set(0.655, 2.73, z + s * 0.03); const g = ext(poly(square(0.098, -0.15, 0.15, 0.04)), 0.004, SILVER, upper, 0, 0); g.rotation.y = q.rotation.y; g.position.set(0.624, 2.73, z + s * 0.03); cyl(0.022, 0.03, PLASTIC, upper, 0.69, 2.8, z + s * 0.022).rotation.set(0, 0, Math.PI / 2); }
  { const q = cyl(0.022, 0.05, K, upper, 0.6, 2.125, 0.06); q.rotation.set(0, 0, Math.PI / 2); tube([V(0.622, 2.125, 0.06), V(0.628, 2.26, 0.0), V(0.606, 2.42, -0.075)], 0.007, PLASTIC, upper); const b = box(0.012, 0.46, 0.014, PLASTIC, upper, 0.594, 2.44, -0.085, 0.003); b.rotation.x = -0.44; }

  // ---- Inside: floor mat, blue engine box behind the seat, travel levers and pedals, a small fan
  box(0.84, 0.03, 1.02, T, upper, 0.12, 1.0, 0, 0.008); plan(flat([[-0.2, 0.5], [-0.2, -0.5], [-0.8, -0.5], [-0.97, -0.3], [-0.97, 0.3], [-0.8, 0.5]]), 0.49, B, upper, 1.0, 0.04);
  for (const s of [-1, 1]) { const z = s * 0.075; boot(upper, 0.36, 1.02, z, 0.045, 0.1); tube([V(0.36, 1.1, z), V(0.37, 1.45, z), V(0.33, 1.78, z)], 0.014, S, upper); add(new THREE.CapsuleGeometry(0.026, 0.1, 6, 16), SEAT, upper, 0.325, 1.83, z); box(0.15, 0.014, 0.1, PLASTIC, upper, 0.4, 1.09, s * 0.25, 0.005).rotation.z = 0.4; }
  { const x = -0.66, y = 2.78, z = 0.36; for (const r of [0.115, 0.085, 0.055, 0.025]) add(new THREE.TorusGeometry(r, 0.004, 8, 36), PLASTIC, upper, x + 0.03 * (1 - r / 0.115), y, z).rotation.y = Math.PI / 2; for (let i = 0; i < 12; i++) { const q = cyl(0.003, 0.23, PLASTIC, upper, x + 0.012, y, z, 6); q.rotation.set(i * Math.PI / 12, 0, 0); } cyl(0.035, 0.06, PLASTIC, upper, x - 0.03, y, z).rotation.set(0, 0, Math.PI / 2); const q = cyl(0.02, 0.006, RED, upper, x + 0.034, y, z); q.rotation.set(0, 0, Math.PI / 2); tube([V(x - 0.04, y, z), V(x - 0.06, y + 0.14, z + 0.02), V(x - 0.05, TOP - 0.05, z + 0.03)], 0.01, PLASTIC, upper); }
}
