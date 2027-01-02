// Live 3D Titan CPCD 35, a 3.5 ton off-road forklift, modelled from the yard photos. 1 unit = 1 metre.
// x is forward, y is up. It steers by swinging its front half, with the mast and front wheels, against the half with the cab.
// At work it drives up to a pallet of blocks, lifts it, raises it to full height, and sets it down where it was, so the loop never jumps.
import * as THREE from 'three';
import { createStage } from './machine-kit.js';
import { real } from './real.js';
import { outdoors } from './sky.js';
import { details, danger, engrave } from './labels.js';

const TOP = 3.95; // how far the forks climb, so they stand 4 m up

export function createRoughForklift(canvas, worked = false) {
const { scene, sun, render, mat, V, G, S, SEAT, LAMP, AMBER, add, poly, ext, plan, box, cyl, tube, ram, aim, at, rad, ease, hash, patch, beacon } = createStage(canvas);
const { onSide, print, hose } = details({ mat, add, tube });
sun.position.set(3, 7.5, 5.5); sun.shadow.normalBias = 0.012;
const P = mat('#d3060f', 0.3, { clearcoat: 0.8, clearcoatRoughness: 0.12 }), STEEL = mat('#3b3f46', 0.55, { specularIntensity: 0.6 }), K = mat('#15181b', 0.5), RIM = mat('#0c0e10', 0.25, { clean: true, clearcoat: 1, clearcoatRoughness: 0.05 }), DARK = mat('#090b0d', 0.9), SATIN = mat('#20242a', 0.85),
  RUB = mat('#24272b', 0.93), WHEEL = mat('#b9bec3', 0.34, { metalness: 0.55, clearcoat: 0.3 }), CHROME = mat('#dfe3e6', 0.13, { metalness: 1 }), PALE = mat('#a6a7b6', 0.55), TRIM = mat('#5b6068', 0.7), YEL = mat('#f2bd00', 0.5), ORANGE = mat('#e08a12', 0.5), BLUE = mat('#1b55b8', 0.4, { clearcoat: 0.4 }),
  REDL = mat('#a30d14', 0.15, { clean: true, clearcoat: 1, emissive: '#ff1a10', emissiveIntensity: 0.12 }), WHITEL = mat('#eef1f3', 0.1, { clean: true, clearcoat: 1 }), WOOD = mat('#c39a63', 0.85), WOOD2 = mat('#ad8450', 0.88), BLOCK = mat('#a3a5a4', 0.95);
const PANE = mat('#5f757d', 0.04, { clean: true, transparent: true, opacity: 0.24, depthWrite: false, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.DoubleSide });

const shoot = worked ? outdoors({ render, scene, size: 5.4, mid: [0, 2, 0] }) : render;
const ground = new THREE.Group(); scene.add(ground); ground.rotation.y = rad(-33);
const root = new THREE.Group(); ground.add(root);
const PX = -0.13, front = new THREE.Group(); front.position.x = PX; root.add(front); // everything ahead of the pivot
const f = (x) => x - PX;

// ---- Shapes
const level = (o) => { const p = o.geometry.attributes.position, n = o.geometry.attributes.normal; o.geometry.computeBoundingBox(); const { min, max } = o.geometry.boundingBox; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > max.z - 1e-4) n.setXYZ(i, 0, 0, 1); else if (z < min.z + 1e-4) n.setXYZ(i, 0, 0, -1); } return o; }; // pressed panels stay dead flat
const path = (pts, p) => { pts.forEach((q, i) => i ? (q.length === 4 ? p.quadraticCurveTo(...q) : p.lineTo(...q)) : p.moveTo(...q)); p.closePath(); return p; };
const holed = (pts, holes) => { const s = path(pts, new THREE.Shape()); for (const h of holes) s.holes.push(path(h, new THREE.Path())); return s; };
const round = (x0, x1, y0, y1, r) => [[x0 + r, y0], [x1 - r, y0], [x1, y0, x1, y0 + r], [x1, y1 - r], [x1, y1, x1 - r, y1], [x0 + r, y1], [x0, y1, x0, y1 - r], [x0, y0 + r], [x0, y0, x0 + r, y0]];
// Rounds every corner of a plain outline
const soft = (l, r = 0.04) => l.flatMap((p, i) => { const a = l[(i + l.length - 1) % l.length], b = l[(i + 1) % l.length], to = (e) => { const d = Math.hypot(e[0] - p[0], e[1] - p[1]), k = Math.min(0.48, (p[2] ?? r) / d); return [p[0] + (e[0] - p[0]) * k, p[1] + (e[1] - p[1]) * k]; }; return [to(a), [p[0], p[1], ...to(b)]]; });
const inset = (l, d) => l.map((p, i) => { const a = l[(i + l.length - 1) % l.length], b = l[(i + 1) % l.length], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], m = Math.hypot(...u), n = Math.hypot(...v), A = [-u[1] / m, u[0] / m], B = [-v[1] / n, v[0] / n], k = d / (1 + A[0] * B[0] + A[1] * B[1]); return [p[0] + (A[0] + B[0]) * k, p[1] + (A[1] + B[1]) * k, Math.max(0.01, (p[2] ?? 0.04) - d)]; }); // corners run anticlockwise
const clear = (q) => { q.castShadow = false; q.renderOrder = 3; return q; };
// Black-edged glass, in its own plane
const glazed = (l, p, z, m = 0.028) => { const ring = ext(holed(soft(l), [soft(inset(l, m))]), 0.022, RIM, p, z, 0.004), glass = clear(ext(path(soft(l), new THREE.Shape()), 0.008, PANE, p, z, 0)); return [ring, glass]; };
const bolt = (p, x, y, z, r = 0.014, d = 0.014) => cyl(r, d, S, p, x, y, z, 6);

// ---- Wheels: wide tyres with chevron lugs, on silver rims
const lathe = (pts, m, p) => { const o = add(new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), 72), m, p); o.rotation.x = Math.PI / 2; m.side = THREE.DoubleSide; return o; };
const R = 0.56;
// The tread: angled bars, each one piece, running from the middle of the tyre round onto its shoulder
const lugs = (() => { const P = [], I = [], n = 18, m = 9, base = R - 0.075, top = [[0, R], [0.55, R], [0.8, R - 0.012], [0.93, R - 0.045], [1, R - 0.085]], lie = (u) => { for (let i = 1; i < top.length; i++) if (u <= top[i][0]) { const [a, p] = top[i - 1], [b, q] = top[i]; return p + (q - p) * (u - a) / (b - a); } };
  for (let i = 0; i < n; i++) for (const k of [-1, 1]) { const a0 = (i + (k > 0 ? 0.5 : 0)) * 2 * Math.PI / n, at = P.length / 3; for (let j = 0; j <= m; j++) { const u = j / m, z = k * (0.006 + 0.207 * u), a = a0 - 0.36 * u ** 0.85, w = 0.056 + 0.012 * u, r = lie(u); for (const [q, d] of [[w + 0.016, base], [w, r - 0.006], [w - 0.008, r], [-w + 0.008, r], [-w, r - 0.006], [-w - 0.016, base]]) { const t = a + q / 2 / R * 1.25; P.push(d * Math.cos(t), d * Math.sin(t), z); } }
    const face = (x, y, z, w) => I.push(...(k > 0 ? [x, y, z, x, z, w] : [x, z, y, x, w, z])); for (let j = 0; j < m; j++) for (let q = 0; q < 5; q++) { const o = at + j * 6 + q; face(o, o + 6, o + 7, o + 1); } const e = at + m * 6; for (let q = 1; q < 5; q++) { I.push(...(k > 0 ? [at, at + q, at + q + 1] : [at, at + q + 1, at + q])); I.push(...(k > 0 ? [e, e + q + 1, e + q] : [e, e + q, e + q + 1])); } }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); const c = g.attributes.position, uv = new Float32Array(c.count * 2); for (let i = 0; i < c.count; i++) { uv[2 * i] = Math.atan2(c.getY(i), c.getX(i)) * R; uv[2 * i + 1] = c.getZ(i); } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; })();
const wheel = (p, x, z, s) => { const g = new THREE.Group(); g.position.set(x, R, z); p.add(g); const h = 0.21, r = 0.3, T = R - 0.05;
  lathe([[r - 0.01, -h * 0.72], [r + 0.02, -h * 0.9], [r + 0.1, -h], [T - 0.06, -h * 0.98], [T - 0.015, -h * 0.86], [T, -h * 0.6], [T + 0.006, 0], [T, h * 0.6], [T - 0.015, h * 0.86], [T - 0.06, h * 0.98], [r + 0.1, h], [r + 0.02, h * 0.9], [r - 0.01, h * 0.72]], RUB, g);
  add(lugs, RUB, g);
  for (const k of [-1, 1]) for (const q of [0.345, 0.45]) { const o = add(new THREE.TorusGeometry(q, 0.0035, 8, 72), RUB, g, 0, 0, k * (h - 0.002)); o.castShadow = false; }
  lathe([[r + 0.018, s * h * 0.82], [r + 0.012, s * h * 0.9], [r - 0.008, s * h * 0.84], [r - 0.03, s * h * 0.5], [r - 0.045, s * h * 0.1], [r * 0.66, -s * h * 0.02], [r * 0.5, s * h * 0.06], [0.001, s * h * 0.06]], WHEEL, g);
  cyl(0.115, 0.1, K, g, 0, 0, s * h * 0.2, 40); cyl(0.07, 0.05, K, g, 0, 0, s * h * 0.5, 30); cyl(0.03, 0.02, G, g, 0, 0, s * h * 0.64, 20); for (let i = 0; i < 10; i++) bolt(g, 0.15 * Math.cos(i * 0.628), 0.15 * Math.sin(i * 0.628), s * h * 0.14, 0.012, 0.03); for (let i = 0; i < 8; i++) bolt(g, 0.092 * Math.cos(i * 0.785), 0.092 * Math.sin(i * 0.785), s * h * 0.45, 0.008, 0.012);
  { const o = cyl(0.008, 0.05, K, g, 0.262, 0, s * h * 0.55, 10); o.rotation.x = 1.2; }
  return g; };
const FX = 0.74, RX = -1.16, Z = 0.72, wheels = [-1, 1].flatMap((s) => [wheel(front, f(FX), s * Z, s), wheel(root, RX, s * Z, s)]);
for (const s of [-1, 1]) { patch(front, f(FX), 0.004, s * Z, 0.95, 0.62, 0.6, 0.2); patch(root, RX, 0.004, s * Z, 0.95, 0.62, 0.6, 0.2); } patch(root, -0.3, 0.003, 0, 3.4, 2, 0.42, 0.4);

// ---- Under it: two frames that meet at the pivot, axles, gearbox and propshaft
box(1.35, 0.3, 0.62, STEEL, root, -0.95, 0.86, 0, 0.012); for (const y of [0.55, 0.92]) { box(0.26, 0.05, 0.3, STEEL, root, -0.22, y, 0, 0.01); box(0.3, 0.05, 0.26, STEEL, front, 0.08, y + (y > 0.7 ? 0.055 : -0.055), 0, 0.01); } cyl(0.055, 0.62, G, root, PX, 0.73).rotation.x = 0;
for (const [p, x] of [[root, RX], [front, f(FX)]]) { cyl(0.085, 1.2, K, p, x, R); const o = add(new THREE.SphereGeometry(0.19, 32, 20), K, p, x, R); o.scale.set(1, 0.95, 0.85); cyl(0.11, 0.1, K, p, x + 0.17, R).rotation.set(0, 0, Math.PI / 2); for (const s of [-1, 1]) cyl(0.14, 0.05, K, p, x, R, s * 0.45, 30); }
box(0.5, 0.34, 0.4, ORANGE, root, -0.55, 0.62, 0, 0.04); cyl(0.15, 0.12, ORANGE, root, -0.27, 0.62).rotation.set(0, 0, Math.PI / 2); cyl(0.032, 1.0, G, root, -0.8, 0.56).rotation.set(0, 0, Math.PI / 2);
for (const s of [-1, 1]) { ext(poly([[f(0.02), 0.5], [f(0.02), 1.0], [f(0.3), 1.08], [f(0.95), 1.02], [f(1.16), 0.86], [f(1.2), 0.42], [f(1.05), 0.34], [f(0.3), 0.36]]), 0.045, STEEL, front, s * 0.4, 0.008); const o = ram(0.032); aim(o, at(root, -0.5, 0.66, s * 0.26), at(front, 0.22, 0.66, s * 0.3), 0.36); o.user = s; (front.turns ??= []).push(o); }
for (const x of [0.2, 0.95]) box(0.06, 0.3, 0.8, STEEL, front, f(x), 0.72, 0, 0.01); box(0.72, 0.02, 0.78, SATIN, front, f(0.5), 1.05, 0, 0.006);
for (const z of [-0.14, -0.06, 0.04, 0.12]) hose([V(f(-0.25), 1.0, z), V(f(0.1), 1.14, z * 1.2), V(f(0.55), 1.13, z * 1.6), V(f(0.98), 1.0, z * 1.8), V(f(1.1), 0.75, z * 1.8)], 0.013, front);
for (const s of [-1, 1]) { const o = add(new THREE.TorusGeometry(0.045, 0.015, 12, 28), STEEL, front, f(0.9), 1.06, s * 0.3); o.rotation.y = 0.3; }

// ---- Front lamps in their steel housings, over the wheels
for (const s of [-1, 1]) { const z = s * 0.765, g = new THREE.Group(); g.position.set(f(0.6), 1.235, z); front.add(g);
  ext(poly([[-0.34, -0.03], [-0.34, 0.085], [0.06, 0.085], [0.1, 0.06], [0.1, -0.1], [0.06, -0.115], [-0.1, -0.115]]), 0.38, STEEL, g, 0, 0.014); ext(poly([[-0.52, -0.12], [-0.52, -0.095], [-0.3, -0.06], [-0.1, -0.1], [-0.1, -0.13], [-0.3, -0.09]]), 0.4, STEEL, g, 0, 0.004);
  const face = (r, d, m, x, dz, n = 40) => { const o = cyl(r, d, m, g, x, -0.01, dz, n); o.rotation.set(0, 0, Math.PI / 2); return o; };
  face(0.082, 0.02, K, 0.1, -s * 0.085); face(0.072, 0.02, CHROME, 0.104, -s * 0.085); face(0.064, 0.02, LAMP, 0.108, -s * 0.085); box(0.02, 0.115, 0.15, K, g, 0.1, -0.01, s * 0.1, 0.006); box(0.02, 0.092, 0.126, AMBER, g, 0.104, -0.01, s * 0.1, 0.006);
  for (const k of [-0.04, 0, 0.04]) { const w = Math.sqrt(0.08 ** 2 - k * k); cyl(0.0032, 2 * w, K, g, 0.126, -0.01 + k, -s * 0.085, 8); cyl(0.0032, 2 * w, K, g, 0.126, -0.01, -s * 0.085 + k, 8).rotation.x = 0; cyl(0.0032, 0.145, K, g, 0.12, -0.01 + k * 0.85, s * 0.1, 8); cyl(0.0032, 0.11, K, g, 0.12, -0.01, s * 0.1 + k * 1.2, 8).rotation.x = 0; }
  for (const k of [-0.18, 0.18]) bolt(g, -0.25, 0.088, k, 0.012, 0.012).rotation.x = 0; }

// ---- Fuel and oil tanks between the wheels, with steps up to the doors
for (const s of [-1, 1]) { ext(poly([[-0.5, 0.56], [-0.5, 1.06], [0.0, 1.06], [0.0, 0.68], [-0.08, 0.56]]), 0.36, STEEL, root, s * 0.72, 0.014); box(0.56, 0.018, 0.4, STEEL, root, -0.25, 1.075, s * 0.72, 0.005);
  cyl(0.045, 0.05, K, root, -0.12, 1.105, s * 0.8).rotation.x = 0; cyl(0.036, 0.03, CHROME, root, -0.12, 1.135, s * 0.8).rotation.x = 0; onSide(print(0.1, 0.13, danger, root), -0.1, 0.94, 0.902, s);
  for (const y of [0.84, 0.6]) { box(0.3, 0.05, 0.012, STEEL, root, -0.3, y, s * 1.03, 0.003); for (const x of [-0.445, -0.155]) box(0.012, 0.05, 0.13, STEEL, root, x, y, s * 0.965, 0.003); for (let i = 0; i < 3; i++) box(0.28, 0.01, 0.012, STEEL, root, -0.3, y + 0.016, s * (0.925 + i * 0.036), 0.002); } box(0.014, 0.3, 0.03, STEEL, root, -0.155, 0.72, s * 0.99, 0.003); }

// Everything above the frame sits in its own group, so it clears the lamps when the front half swings
const body = new THREE.Group(); body.position.y = 0.18; root.add(body); box(1.1, 0.24, 0.84, K, root, -0.16, 1.2, 0, 0.01);
// ---- Cab: red frame, glass all round
const CZ = 0.62, SIDE = [[-0.74, 1.13, 0.02], [0.52, 1.13, 0.02], [0.56, 1.26, 0.03], [0.4, 2.5, 0.14], [-0.66, 2.5, 0.16], [-0.74, 2.3, 0.1]];
const DOOR = [[-0.2, 1.68, 0.05], [0.0, 1.62, 0.16], [0.1, 1.4, 0.14], [0.475, 1.38, 0.05], [0.35, 2.42, 0.09], [-0.2, 2.42, 0.03]], QUARTER = [[-0.67, 1.86, 0.1], [-0.5, 1.68, 0.16], [-0.27, 1.64, 0.03], [-0.27, 2.42, 0.03], [-0.6, 2.42, 0.15], [-0.67, 2.25, 0.1]];
for (const s of [-1, 1]) { level(ext(holed(soft(SIDE), [soft(DOOR), soft(QUARTER)]), 0.07, P, body, s * (CZ - 0.035), 0.02)); for (const l of [DOOR, QUARTER]) glazed(l, body, s * (CZ - 0.022));
  const line = (pts) => { tube(pts.map(([x, y]) => V(x, y, s * CZ)), 0.0035, DARK, body).castShadow = false; }; line([[-0.235, 1.2], [-0.235, 1.6], [-0.235, 2.0], [-0.235, 2.47]]); line([[-0.235, 1.2], [0.1, 1.2], [0.5, 1.2]]); line([[-0.72, 1.2], [-0.5, 1.2], [-0.25, 1.2]]);
  box(0.05, 0.17, 0.03, K, body, -0.16, 1.57, s * (CZ + 0.008), 0.01); box(0.022, 0.1, 0.022, CHROME, body, -0.16, 1.57, s * (CZ + 0.028), 0.006); for (const y of [1.34, 2.3]) { box(0.05, 0.07, 0.02, P, body, -0.235, y, s * (CZ + 0.006), 0.006); cyl(0.012, 0.075, K, body, -0.235, y, s * (CZ + 0.02), 14).rotation.x = 0; }
  { const o = cyl(0.05, 0.012, K, body, 0.02, 1.86, s * (CZ - 0.01), 30); o.castShadow = false; cyl(0.034, 0.02, TRIM, body, 0.02, 1.86, s * (CZ - 0.01), 30); }
  tube([V(0.52, 1.5, s * (CZ - 0.01)), V(0.56, 1.52, s * (CZ + 0.05)), V(0.53, 1.8, s * (CZ + 0.055)), V(0.47, 2.18, s * (CZ + 0.05)), V(0.44, 2.2, s * (CZ - 0.01))], 0.014, P, body); }
plan(path(soft([[0.5, 0.6], [0.5, -0.6], [-0.74, -0.6], [-0.74, 0.6]].map(([x, y]) => [x, y, 0.03]).reverse()), new THREE.Shape()), 0.06, K, body, 1.1, 0.01);
{ // windscreen leans back with the front posts
  const g = new THREE.Group(); g.position.set(0.572, 1.2, 0); g.rotation.z = Math.atan2(0.16, 1.24); body.add(g); const face = (o, x) => { o.rotation.y = Math.PI / 2; o.position.set(x, 0, 0); return o; };
  const GL = [[-0.56, 0.36, 0.06], [-0.3, 0.2, 0.2], [0.3, 0.2, 0.2], [0.56, 0.36, 0.06], [0.56, 1.22, 0.04], [-0.56, 1.22, 0.04]];
  face(level(ext(holed(soft([[-0.6, -0.06], [0.6, -0.06], [0.6, 1.3], [-0.6, 1.3]], 0.02), [soft(GL)]), 0.04, P, g, 0, 0.01)), -0.016); for (const o of glazed(GL, g, 0)) face(o, 0.002);
  // the pressed nose under the glass
  for (const s of [-1, 1]) face(ext(poly(soft([[s > 0 ? 0.05 : -0.52, 0.02], [s > 0 ? 0.52 : -0.05, 0.02], [s > 0 ? 0.54 : -0.05, s > 0 ? 0.26 : 0.14], [s > 0 ? 0.3 : -0.3, s > 0 ? 0.15 : 0.15], [s > 0 ? 0.05 : -0.54, s > 0 ? 0.14 : 0.26]], 0.03)), 0.02, P, g, 0, 0.008), 0.01);
  cyl(0.02, 0.05, K, g, 0.02, 0.24, 0.05).rotation.set(0, 0, Math.PI / 2); for (const [a, b] of [[0.05, -0.12], [0.07, -0.08]]) tube([V(0.03, 0.24, a), V(0.045, 0.45, (a + b) / 2), V(0.026, 0.7, b)], 0.007, K, g); { const o = box(0.012, 0.62, 0.014, K, g, 0.018, 0.68, -0.1, 0.003); o.rotation.x = -0.28; } }
// roof, its guard bars, lamps and beacon
plan(path(soft([[0.44, 0.58], [0.44, -0.58], [-0.68, -0.58], [-0.68, 0.58]].map(([x, y]) => [x, y, 0.07]).reverse()), new THREE.Shape()), 0.05, SATIN, body, 2.475, 0.015); box(0.1, 0.07, 1.16, K, body, 0.42, 2.485, 0, 0.012);
for (const s of [-1, 1]) { ext(poly([[0.3, 2.53], [0.62, 2.5], [0.64, 2.47], [0.6, 2.46], [0.3, 2.5]]), 0.03, K, body, s * 0.5, 0.004); box(0.06, 0.03, 0.07, K, body, 0.45, 2.545, s * 0.5, 0.005); box(0.07, 0.1, 0.13, K, body, 0.47, 2.61, s * 0.5, 0.012); box(0.014, 0.078, 0.108, CHROME, body, 0.504, 2.61, s * 0.5, 0.004); box(0.014, 0.07, 0.1, LAMP, body, 0.508, 2.61, s * 0.5, 0.004); for (const k of [-0.025, 0, 0.025]) box(0.003, 0.07, 0.003, K, body, 0.5165, 2.61, s * 0.5 + k, 0); }
for (let i = 0; i < 5; i++) cyl(0.009, 1.0, K, body, 0.36 + i * 0.062, 2.522 - i * 0.008, 0, 12);
const flash = beacon(body, 0.28, 2.54, 0.34, 1.15);
// back of the cab
box(0.04, 0.66, 1.16, TRIM, body, -0.735, 1.44, 0, 0.01); { const g = new THREE.Group(); g.position.set(-0.745, 0, 0); g.rotation.y = -Math.PI / 2; body.add(g); const l = [[-0.52, 1.8, 0.05], [0.52, 1.8, 0.05], [0.52, 2.42, 0.06], [-0.52, 2.42, 0.06]]; level(ext(holed(soft([[-0.58, 1.74], [0.58, 1.74], [0.58, 2.49], [-0.58, 2.49]], 0.05), [soft(l)]), 0.03, K, g, 0, 0.008)); glazed(l, g, 0.01); }
// mirrors on bent arms
for (const s of [-1, 1]) { tube([V(0.45, 2.28, s * 0.62), V(0.5, 2.36, s * 0.72), V(0.56, 2.38, s * 0.84), V(0.58, 2.32, s * 0.9), V(0.58, 2.1, s * 0.9)], 0.012, K, body); tube([V(0.47, 2.14, s * 0.62), V(0.52, 2.17, s * 0.74), V(0.57, 2.16, s * 0.86)], 0.01, K, body); const g = new THREE.Group(); g.position.set(0.55, 2.1, s * 0.9); g.rotation.y = Math.PI / 2 - s * 0.14; body.add(g); ext(poly(round(-0.1, 0.1, -0.18, 0.18, 0.05)), 0.07, K, g, 0, 0.024); ext(poly(round(-0.085, 0.085, -0.162, 0.162, 0.04)), 0.006, CHROME, g, -0.036, 0); }

// ---- Inside: column, wheel, seat, levers, fan and toolbox
box(1.1, 0.016, 1.06, SATIN, body, -0.1, 1.165, 0, 0.004); ext(poly(soft([[0.2, 1.17], [0.4, 1.17], [0.42, 1.5], [0.36, 1.76], [0.14, 1.72], [0.2, 1.5]], 0.05)), 0.26, PALE, body, 0, 0.03); for (let i = 0; i < 7; i++) box(0.008, 0.008, 0.2, TRIM, body, 0.196, 1.24 + i * 0.03, 0, 0.002);
const col = new THREE.Group(); col.position.set(0.14, 1.8, 0); col.rotation.z = rad(24); body.add(col); add(new THREE.TorusGeometry(0.19, 0.017, 14, 52), SEAT, col).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const o = box(0.18, 0.014, 0.036, SEAT, col, 0.09 * Math.cos(i * 2.094), -0.012, -0.09 * Math.sin(i * 2.094), 0.004); o.rotation.y = i * 2.094; } cyl(0.05, 0.035, K, col, 0, -0.005).rotation.x = 0; add(new THREE.SphereGeometry(0.026, 20, 14), K, col, -0.12, 0.05, 0.14); cyl(0.04, 0.12, K, col, 0, -0.07).rotation.x = 0;
tube([V(0.2, 1.66, 0.12), V(0.17, 1.68, 0.22), V(0.16, 1.7, 0.28)], 0.009, CHROME, body); cyl(0.016, 0.06, P, body, 0.158, 1.704, 0.3).rotation.x = 0.2;
ext(poly([[-0.66, 1.17], [-0.66, 1.36], [-0.2, 1.36], [-0.08, 1.17]]), 0.62, BLUE, body, 0, 0.012); for (let i = 0; i < 4; i++) box(0.4 - i * 0.012, 0.022, 0.4 - i * 0.012, K, body, -0.42, 1.375 + i * 0.026, 0, 0.009);
ext(poly(soft([[-0.66, 1.47], [-0.18, 1.49], [-0.14, 1.56], [-0.2, 1.6], [-0.6, 1.57]], 0.04)), 0.5, SEAT, body, 0, 0.034); ext(poly(soft([[-0.66, 1.55], [-0.54, 1.56], [-0.62, 2.0], [-0.66, 2.1], [-0.72, 2.08]], 0.04)), 0.46, SEAT, body, 0, 0.034);
box(0.3, 0.36, 0.13, K, body, -0.16, 1.36, 0.4, 0.016); for (const [x, k] of [[-0.06, 0.12], [-0.2, 0.05]]) { for (let i = 0; i < 6; i++) cyl(0.046 - i * 0.005, 0.017, SEAT, body, x, 1.55 + i * 0.017, 0.4, 24).rotation.x = 0; tube([V(x, 1.64, 0.4), V(x + k * 0.3, 1.74, 0.4), V(x + k * 0.6, 1.8, 0.4)], 0.009, CHROME, body); add(new THREE.CapsuleGeometry(0.02, 0.05, 6, 14), K, body, x + k * 0.6, 1.83, 0.4); }
box(0.26, 0.11, 0.17, K, body, 0.08, 1.23, 0.42, 0.014); box(0.26, 0.07, 0.17, YEL, body, 0.08, 1.325, 0.42, 0.014); box(0.16, 0.012, 0.09, BLUE, body, 0.18, 1.25, -0.2, 0.004).rotation.z = 0.5;
{ const g = new THREE.Group(); g.position.set(-0.56, 2.28, 0.4); g.rotation.y = -0.5; body.add(g); for (const r of [0.1, 0.07, 0.035]) add(new THREE.TorusGeometry(r, 0.0035, 8, 32), CHROME, g, 0.03, 0, 0).rotation.y = Math.PI / 2; for (let i = 0; i < 4; i++) { const o = box(0.006, 0.085, 0.05, BLUE, g, 0, 0.045 * Math.cos(i * 1.571), 0.045 * Math.sin(i * 1.571), 0.002); o.rotation.x = i * 1.571; } cyl(0.03, 0.06, K, g, -0.03, 0, 0).rotation.set(0, 0, Math.PI / 2); tube([V(-0.03, 0.02, 0), V(-0.05, 0.1, 0), V(-0.04, 0.2, 0)], 0.008, CHROME, g); }

// ---- Engine cover: rounded red hood, meshed vents, black grille with chrome bars
const HW = 0.56; level(ext(poly(soft([[-1.86, 0.93, 0.03], [-0.78, 0.93, 0.02], [-0.78, 1.8, 0.05], [-1.2, 1.83, 0.3], [-1.74, 1.76, 0.13]])), 2 * HW, P, body, 0, 0.055));
for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.z = s * HW; body.add(g); const flat = (l, out, m, b = 0.003, hole = null) => level(ext(hole ? holed(l, [hole]) : path(l, new THREE.Shape()), 0.02, m, g, s * (out - 0.01), b));
  const panel = [[-1.68, 1.16, 0.05], [-0.98, 1.16, 0.05], [-0.92, 1.68, 0.06], [-1.2, 1.73, 0.1], [-1.62, 1.68, 0.1]]; flat(soft(inset(panel, -0.006)), 0.001, DARK, 0); flat(soft(panel), 0.008, P, 0.005);
  for (const l of [[[-1.14, 1.47], [-1.0, 1.47], [-0.985, 1.64], [-1.12, 1.65]], [[-1.31, 1.46], [-1.18, 1.465], [-1.16, 1.65], [-1.3, 1.655]], [[-1.56, 1.26], [-1.4, 1.26], [-1.36, 1.64], [-1.52, 1.625]]]) { const q = l.map((p) => [...p, 0.02]); flat(soft(q), 0.0095, DARK, 0); flat(soft(inset(q, -0.012)), 0.0135, K, 0.002, soft(q)); // mesh across it
    const xs = l.map((p) => p[0]), ys = l.map((p) => p[1]), x0 = Math.min(...xs) + 0.012, x1 = Math.max(...xs) - 0.012, y0 = Math.min(...ys) + 0.008, y1 = Math.max(...ys) - 0.008; for (let y = y0; y < y1; y += 0.014) { const t = (y - y0) / (y1 - y0), a = l[0][0] + (l[3][0] - l[0][0]) * t + 0.004, b = l[1][0] + (l[2][0] - l[1][0]) * t - 0.004; box(b - a, 0.0045, 0.006, TRIM, g, (a + b) / 2, y, s * 0.0115, 0.001); } for (let x = x0; x < x1 - 0.01; x += 0.016) box(0.004, y1 - y0 - 0.02, 0.005, TRIM, g, x + 0.018, (y0 + y1) / 2, s * 0.0115, 0.001); }
  box(0.07, 0.09, 0.016, K, g, -1.25, 1.33, s * 0.01, 0.006); box(0.04, 0.055, 0.02, TRIM, g, -1.25, 1.33, s * 0.011, 0.005);
  onSide(print(0.13, 0.085, (x, w, h) => { x.fillStyle = '#14171a'; x.font = `600 ${h * 1.1}px Archivo, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CE', w / 2, h * 0.56); }, g), -1.07, 1.35, 0.0095, s);
  { const q = print(0.44, 0.075, (x, w, h) => { x.fillStyle = '#14171a'; x.font = `800 ${h * 0.95}px Archivo, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CPCD 35', w / 2, h * 0.56, w); }, g); q.position.set(-0.85, 1.4, s * 0.002); q.rotation.y = s < 0 ? Math.PI : 0; q.rotation.z = s * Math.PI / 2; }
  // mudguard over the back wheel, and the tail lamp on the corner
  ext(poly([[-0.54, 0.9], [-0.54, 0.925], [-0.74, 1.09], [-1.62, 1.09], [-1.74, 1.02], [-1.74, 0.995], [-1.62, 1.065], [-0.75, 1.065]]), 0.4, P, body, s * 0.73, 0.005);
  const o = ext(poly(soft([[-0.035, -0.13], [0.035, -0.13], [0.035, 0.13], [-0.035, 0.13]], 0.012)), 0.03, REDL, body, 0, 0.008); o.position.set(-1.79, 1.42, s * (HW - 0.02)); o.rotation.set(0, -s * 0.5, -0.15); for (const y of [0.05, -0.04]) { const w = box(0.05, 0.03, 0.032, WHITEL, o, 0, y, s * 0.002, 0.004); w.castShadow = false; } }
{ const g = new THREE.Group(); g.position.set(-1.862, 1.06, 0); g.rotation.set(0, -Math.PI / 2, 0); const t = new THREE.Group(); t.rotation.x = -Math.atan2(0.12, 0.7); g.add(t); body.add(g); const W = 0.44, l = [[-W, 0.06, 0.04], [W, 0.06, 0.04], [W, 0.62, 0.05], [-W, 0.62, 0.05]];
  ext(path(soft(l), new THREE.Shape()), 0.02, DARK, t, 0.012, 0); ext(holed(soft(inset(l, -0.016)), [soft(l)]), 0.04, K, t, 0.014, 0.006); // honeycomb
  const comb = new THREE.Shape(); path(l.map(([x, y]) => [x, y]), comb); const q = 0.021, dx = q * 2.05, dy = dx * 0.866; for (let j = 0; j * dy < 0.5; j++) for (let i = -11; i <= 11; i++) { const x = (i + (j % 2) / 2) * dx, y = 0.095 + j * dy; if (Math.abs(x) > W - 0.03) continue; comb.holes.push(path(Array.from({ length: 6 }, (_, k) => [x + q * 0.9 * Math.cos(k * Math.PI / 3 + Math.PI / 6), y + q * 0.9 * Math.sin(k * Math.PI / 3 + Math.PI / 6)]), new THREE.Path())); } ext(comb, 0.012, K, t, 0.026, 0);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const y = 0.16 + i * 0.125; ext(poly([[s * 0.06, y - 0.03], [s * 0.3, y], [s * 0.43, y + 0.035], [s * 0.43, y + 0.056], [s * 0.3, y + 0.024], [s * 0.06, y - 0.006]]), 0.03, CHROME, t, 0.034, 0.005); }
  for (const s of [-1, 1]) { ext(poly(soft([[s * 0.13, 0.5], [s * 0.42, 0.535], [s * 0.42, 0.6], [s * 0.17, 0.6]].slice()[s > 0 ? 'slice' : 'reverse'](), 0.014)), 0.03, WHITEL, t, 0.036, 0.006); for (let k = 0; k < 5; k++) box(0.004, 0.05, 0.004, TRIM, t, s * (0.2 + k * 0.045), 0.565, 0.053, 0.001); }
  cyl(0.105, 0.05, K, t, 0, 0.31, 0.045, 48); cyl(0.088, 0.02, SATIN, t, 0, 0.31, 0.068, 48); add(new THREE.TorusGeometry(0.096, 0.005, 10, 48), CHROME, t, 0, 0.31, 0.07); }
box(0.03, 0.1, 0.96, STEEL, body, -1.868, 1.0, 0, 0.008);
// silencer, exhaust and air cleaner on top
{ const c = (r, d, m, x, y, z, a = 'x', n = 40) => { const o = cyl(r, d, m, body, x, y, z, n); o.rotation.set(0, 0, 0); if (a === 'x') o.rotation.z = Math.PI / 2; return o; }; c(0.1, 0.44, K, -1.12, 2.0, -0.24); for (const x of [-0.895, -1.345]) c(0.088, 0.016, K, x, 2.0, -0.24); for (const x of [-1.0, -1.25]) box(0.03, 0.12, 0.13, K, body, x, 1.87, -0.24, 0.006);
  tube([V(-1.0, 2.07, -0.24), V(-1.0, 2.2, -0.24), V(-1.0, 2.34, -0.24), V(-1.03, 2.43, -0.24), V(-1.12, 2.48, -0.24)], 0.038, K, body); c(0.03, 0.01, DARK, -1.122, 2.481, -0.24);
  c(0.115, 0.36, K, -1.2, 2.0, 0.2); for (let i = 0; i < 9; i++) c(0.119, 0.01, K, -1.05 - i * 0.037, 2.0, 0.2); c(0.09, 0.03, SATIN, -1.395, 2.0, 0.2); for (const x of [-1.09, -1.3]) box(0.03, 0.1, 0.14, K, body, x, 1.87, 0.2, 0.006); c(0.045, 0.06, K, -1.15, 2.13, 0.2, 'y'); c(0.07, 0.06, mat('#c8cfd2', 0.1, { clean: true, clearcoat: 1 }), -1.15, 2.18, 0.2, 'y'); c(0.1, 0.16, K, -1.15, 2.28, 0.2, 'y'); for (let i = 0; i < 24; i++) { const a = i * 0.262, o = box(0.006, 0.13, 0.012, SATIN, body, -1.15 + 0.1 * Math.cos(a), 2.275, 0.2 + 0.1 * Math.sin(a), 0.001); o.rotation.y = -a; } c(0.104, 0.016, K, -1.15, 2.365, 0.2, 'y'); hose([V(-1.02, 2.0, 0.2), V(-0.92, 1.99, 0.22), V(-0.88, 1.9, 0.24), V(-0.9, 1.8, 0.24)], 0.045, body); }

// ---- Counterweight across the back, with the battery hatch and tow plate
const deck = (d) => path([[-1.77, 0.93 - d], [-2.02, 0.93 - d], [-2.24 + d, 0.6], [-2.24 + d, -0.6], [-2.02, -0.93 + d], [-1.77, -0.93 + d], [-1.77, -0.5], [-1.5, -0.5], [-1.5, 0.5], [-1.77, 0.5]], new THREE.Shape()); level(plan(deck(0), 0.58, STEEL, root, 0.54, 0.014));
for (const s of [-1, 1]) { box(0.3, 0.012, 0.28, STEEL, root, -1.92, 1.126, s * 0.72, 0.004); for (const k of [-0.1, 0.1]) cyl(0.011, 0.06, K, root, -1.8, 1.135, s * 0.72 + k, 12); tube([V(-2.0, 1.130, s * 0.72 - 0.08), V(-2.0, 1.180, s * 0.72 - 0.075), V(-2.0, 1.185, s * 0.72), V(-2.0, 1.180, s * 0.72 + 0.075), V(-2.0, 1.130, s * 0.72 + 0.08)], 0.009, CHROME, root); }
box(0.024, 0.2, 0.62, P, root, -2.248, 0.82, 0, 0.008); for (const z of [-0.26, 0.26]) for (const y of [0.76, 0.88]) cyl(0.02, 0.03, S, root, -2.262, y, z, 6).rotation.set(0, 0, Math.PI / 2); for (const y of [0.77, 0.87]) box(0.14, 0.022, 0.24, P, root, -2.31, y, 0, 0.006); cyl(0.022, 0.2, CHROME, root, -2.33, 0.84, 0).rotation.x = 0;
engrave(root, 0.46, -2.0, 0.64, 0.93, { steel: true, sides: [] }); for (const s of [-1, 1]) engrave(root, 0.24, -1.895, 0.8, 0.931, { steel: true, sides: [s] });

// ---- Mast. It tilts about its foot; the inner frame rises at half the speed of the forks
const MX = 1.3, MY = 0.5, mast = new THREE.Group(); mast.position.set(f(MX), MY, 0); front.add(mast); const H = 2.42, MID = H / 2 + 0.12 - MY;
for (const s of [-1, 1]) { // channel: a web with two lips
  box(0.17, H, 0.022, STEEL, mast, 0, MID, s * 0.46, 0.005); for (const x of [-0.075, 0.075]) box(0.022, H, 0.075, STEEL, mast, x, MID, s * 0.43, 0.005);
  const q = print(0.72, 0.1, (x, w, h) => { x.fillStyle = '#f4f5f6'; x.font = `800 ${h * 0.98}px Archivo, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('4WD OFF ROAD', w / 2, h * 0.55, w); }, mast); q.position.set(0, 1.0, s * 0.4725); q.rotation.y = s < 0 ? Math.PI : 0; q.rotation.z = -Math.PI / 2;
  onSide(print(0.085, 0.19, (x, w, h) => { x.fillStyle = '#f4f5f6'; x.fillRect(0, 0, w, h); for (const y of [0.27, 0.72]) { x.fillStyle = '#23272b'; x.beginPath(); x.arc(w / 2, h * (y - 0.07), w * 0.07, 0, 7); x.fill(); x.fillRect(w * 0.42, h * (y - 0.03), w * 0.16, h * 0.1); x.strokeStyle = '#cf1420'; x.lineWidth = w * 0.07; x.beginPath(); x.arc(w / 2, h * y, w * 0.32, 0, 7); x.moveTo(w * 0.28, h * y - w * 0.22); x.lineTo(w * 0.72, h * y + w * 0.22); x.stroke(); } x.fillStyle = '#cf1420'; x.fillRect(w * 0.1, h * 0.03, w * 0.8, h * 0.05); }, mast), 0, 1.66, 0.4725, s);
  for (const y of [1.9, 1.42]) { ext(poly([[-0.24, y - 0.01], [-0.24, y + 0.008], [-0.06, y + 0.012], [-0.06, y - 0.03]]), 0.15, STEEL, mast, s * 0.46, 0.004); bolt(mast, -0.19, y + 0.012, s * 0.46, 0.014, 0.012).rotation.x = 0; }
  ext(poly(soft([[-0.2, 0.68], [-0.06, 0.62], [-0.06, 0.94], [-0.14, 0.94], [-0.22, 0.84]], 0.03)), 0.05, STEEL, mast, s * 0.52, 0.008); cyl(0.05, 0.16, STEEL, mast, -0.15, 0.8, s * 0.54); cyl(0.022, 0.19, CHROME, mast, -0.15, 0.8, s * 0.54);
  ext(poly([[-0.3, -0.08], [-0.3, 0.08], [-0.06, 0.16], [-0.06, -0.16]]), 0.05, STEEL, mast, s * 0.36, 0.008); cyl(0.05, 0.14, G, mast, -0.24, 0, s * 0.36);
  hose([V(-0.1, -0.1, s * 0.34), V(-0.12, 0.5, s * 0.35), V(-0.12, 1.3, s * 0.35), V(-0.1, 1.86, s * 0.34)], 0.011, mast, false); }
for (const [y, h] of [[MID + H / 2 - 0.07, 0.09], [1.28, 0.07], [0.42, 0.12], [MID - H / 2 + 0.09, 0.14]]) box(0.04, h, 0.9, STEEL, mast, -0.1, y, 0, 0.006);
const inner = new THREE.Group(); mast.add(inner);
for (const s of [-1, 1]) { box(0.13, H, 0.02, STEEL, inner, 0, MID, s * 0.385, 0.005); for (const x of [-0.056, 0.056]) box(0.02, H, 0.06, STEEL, inner, x, MID, s * 0.36, 0.004); cyl(0.062, 0.035, K, inner, 0.0, MID + H / 2 - 0.16, s * 0.2, 32); cyl(0.024, 0.06, CHROME, inner, 0, MID + H / 2 - 0.16, s * 0.2, 16); cyl(0.055, 0.03, K, inner, 0, MID + H / 2 - 0.09, s * 0.402, 28); cyl(0.018, 0.036, CHROME, inner, 0, MID + H / 2 - 0.09, s * 0.402, 14); }
for (const [x, y, h] of [[-0.03, MID + H / 2 - 0.04, 0.07], [-0.03, MID + H / 2 - 0.3, 0.05], [-0.03, MID - H / 2 + 0.06, 0.1]]) box(0.045, h, 0.74, STEEL, inner, x, y, 0, 0.006);
const lift = [ram(0.036), ram(0.036)], tilt = [ram(0.04), ram(0.04)];
// Ribbed rubber boots over the tilt rams
const boots = [-1, 1].map(() => { const g = new THREE.Group(); front.add(g); for (let i = 0; i < 15; i++) { const o = add(new THREE.TorusGeometry(0.05, 0.0105, 10, 28), SEAT, g, 0, i / 14, 0); o.rotation.x = Math.PI / 2; } return g; });

// ---- Carriage, load guard and forks. Its origin is the fork heel at floor level
const carriage = new THREE.Group(); mast.add(carriage); const HEEL = 0.17;
{ const comb = [[-0.575, 0.63], [-0.575, 0.75]]; for (let i = -6; i <= 6; i++) comb.push([i * 0.085 - 0.014, 0.75], [i * 0.085 - 0.014, 0.735], [i * 0.085 + 0.014, 0.735], [i * 0.085 + 0.014, 0.75]); comb.push([0.575, 0.75], [0.575, 0.63]); const o = ext(poly(comb), 0.045, STEEL, carriage, 0, 0.005); o.rotation.y = Math.PI / 2; o.position.x = HEEL - 0.035; } box(0.045, 0.11, 1.15, STEEL, carriage, HEEL - 0.035, 0.24, 0, 0.007);
for (const s of [-1, 1]) { ext(poly(soft([[-0.08, 0.2], [HEEL - 0.05, 0.2], [HEEL - 0.05, 0.74], [-0.08, 0.66]], 0.03)), 0.03, STEEL, carriage, s * 0.31, 0.006); for (const y of [0.3, 0.6]) cyl(0.05, 0.05, K, carriage, 0, y, s * 0.345, 28); box(0.02, 0.44, 0.16, STEEL, carriage, HEEL - 0.045, 0.44, s * 0.33, 0.006); }
{ const o = ext(holed(soft([[-0.63, 0.12, 0.01], [-0.57, 0.12, 0.01], [-0.57, 0.12, 0.01], [0.57, 0.12, 0.01], [0.63, 0.12, 0.01], [0.63, 1.4, 0.15], [-0.63, 1.4, 0.15]].filter((p, i, l) => !i || p !== l[i - 1])), []), 0.001, DARK, carriage, 0, 0); o.removeFromParent();
  const U = [[-0.63, 0.14], [-0.57, 0.14], [-0.57, 1.25], [-0.57, 1.34, -0.48, 1.34], [0.48, 1.34], [0.57, 1.34, 0.57, 1.25], [0.57, 0.14], [0.63, 0.14], [0.63, 1.25], [0.63, 1.4, 0.48, 1.4], [-0.48, 1.4], [-0.63, 1.4, -0.63, 1.25]].reverse(), g = ext(poly(U.length && [[0.63, 0.14], [0.63, 1.25], [0.63, 1.4, 0.48, 1.4], [-0.48, 1.4], [-0.63, 1.4, -0.63, 1.25], [-0.63, 0.14], [-0.57, 0.14], [-0.57, 1.25], [-0.57, 1.34, -0.48, 1.34], [0.48, 1.34], [0.57, 1.34, 0.57, 1.25], [0.57, 0.14]]), 0.05, STEEL, carriage, 0, 0.006); g.rotation.y = Math.PI / 2; g.position.x = HEEL - 0.02;
  box(0.035, 0.05, 1.14, STEEL, carriage, HEEL - 0.02, 1.15, 0, 0.006); for (const z of [-0.33, -0.11, 0.11, 0.33]) box(0.03, 0.2, 0.055, STEEL, carriage, HEEL - 0.02, 1.25, z, 0.005); for (const s of [-1, 1]) for (const y of [0.22, 0.27, 0.66, 0.71]) cyl(0.014, 0.03, S, carriage, HEEL - 0.02, y, s * 0.64, 6); }
for (const s of [-1, 1]) { ext(poly([[HEEL, 0.05], [HEEL, 0.8], [HEEL + 0.045, 0.8], [HEEL + 0.05, 0.13], [HEEL + 0.09, 0.105], [HEEL + 1.1, 0.078], [HEEL + 1.2, 0.062], [HEEL + 1.2, 0.05]]), 0.14, K, carriage, s * 0.36, 0.006); box(0.05, 0.05, 0.09, K, carriage, HEEL - 0.005, 0.775, s * 0.36, 0.006); cyl(0.014, 0.07, CHROME, carriage, HEEL - 0.005, 0.82, s * 0.36, 14).rotation.x = 0; }
// Leaf chains up the middle
const link = (() => { const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }), x = c.getContext('2d'); x.fillStyle = '#3c4248'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#0c0e10'; x.fillRect(0, 13, 32, 3); x.fillRect(0, 29, 32, 3); x.fillRect(14, 0, 4, 32); x.fillStyle = '#aab1b7'; for (const y of [6, 22]) for (const X of [7, 25]) { x.beginPath(); x.arc(X, y, 3.4, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
const chains = [-1, 1].map((s) => add(new THREE.BoxGeometry(0.022, 1, 0.042), new THREE.MeshStandardMaterial({ map: link, metalness: 0.5, roughness: 0.45 }), mast, 0.064, 0, s * 0.2));

// ---- The load: concrete blocks on a pallet
const load = new THREE.Group(); ground.add(load); load.visible = worked;
if (worked) { for (let i = 0; i < 7; i++) box(0.1, 0.022, 1.2, i % 2 ? WOOD : WOOD2, load, -0.45 + i * 0.15, 0.139, 0, 0.002); for (const z of [-0.545, 0, 0.545]) { box(1, 0.02, 0.09, WOOD2, load, 0, 0.118, z, 0.002); box(1, 0.02, 0.09, WOOD, load, 0, 0.01, z, 0.002); for (const x of [-0.43, 0, 0.43]) box(0.13, 0.088, 0.09, x ? WOOD : WOOD2, load, x, 0.064, z, 0.003); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) for (let k = 0; k < 5; k++) { const q = hash(i * 7 + j, k * 3 + j), o = box(0.44, 0.212, 0.212, BLOCK, load, -0.226 + i * 0.452 + 0.006 * (q - 0.5), 0.258 + j * 0.216, (k - 2) * 0.22, 0.007); o.rotation.y = 0.02 * (q - 0.5); }
  for (const z of [-0.3, 0.3]) { box(0.93, 0.004, 0.018, BLUE, load, 0, 1.016, z, 0.001); for (const s of [-1, 1]) box(0.004, 0.87, 0.018, BLUE, load, s * 0.456, 0.58, z, 0.001); } }

// ---- Movement
const set = (h, lean, steer) => { // h: forks above the ground. lean and steer in degrees
  front.rotation.y = rad(steer); mast.rotation.z = rad(lean); inner.position.y = h / 2; carriage.position.y = h - MY; col.rotation.set(0, 0, rad(24)); col.rotateY(rad(steer) * 5);
  const top = MID + H / 2 - 0.12 + inner.position.y, low = carriage.position.y + 0.6, len = Math.max(0.05, top - low); link.repeat.set(1, 20); chains.forEach((o) => { o.scale.y = len; o.position.y = (top + low) / 2; }); link.repeat.y = len / 0.07;
  root.updateWorldMatrix(true, true);
  [-1, 1].forEach((s, i) => { aim(lift[i], at(mast, -0.03, MID - H / 2 + 0.1, s * 0.31), at(mast, -0.03, MID + H / 2 - 0.1 + inner.position.y, s * 0.31), 2.1); const a = at(front, f(0.62), 1.02, s * 0.54), b = at(mast, -0.15, 0.8, s * 0.54); aim(tilt[i], a, b, 0.3); aim(front.turns[i], at(root, -0.5, 0.66, s * 0.26), at(front, 0.24, 0.66, s * 0.3), 0.36);
    const g = boots[i], p = front.worldToLocal(a.clone()), q = front.worldToLocal(b.clone()), d = q.clone().sub(p), n = d.length(); g.position.copy(p).addScaledVector(d, 0.22); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.scale.set(1, n * 0.62, 1); g.children.forEach((c) => { c.scale.z = 1 / (n * 0.62); }); }); };
const LOW = 0.012, CARRY = 0.32, HOME = MX + HEEL + 0.62; // where the pallet waits
const SECONDS = 24, AWAY = -2.3; if (worked) root.position.x = AWAY;
// t from 0 to 1: drive in, pick up, back out, raise, hold, lower, and put it back
function draw(t) {
  t = Math.min(1, Math.max(0, t)); const x = AWAY * (1 - ease(t, 0.02, 0.2) + ease(t, 0.3, 0.46) - ease(t, 0.76, 0.9)), h = LOW + (CARRY - LOW) * ease(t, 0.21, 0.27) + (TOP - CARRY) * (ease(t, 0.47, 0.61) - ease(t, 0.65, 0.76)) - (CARRY - LOW) * ease(t, 0.91, 0.96), lean = 5 * (ease(t, 0.25, 0.3) - ease(t, 0.86, 0.91));
  root.position.x = worked ? x : 0; wheels.forEach((g) => { g.rotation.z = -root.position.x / R; }); set(h, lean, 0); const carried = worked && t > 0.23 && t < 0.945;
  const home = carried ? carriage : ground; if (load.parent !== home) home.add(load); load.rotation.set(0, 0, 0); if (carried) load.position.set(HEEL + 0.62, -0.02, 0); else load.position.set(HOME, 0, 0);
  flash(t * SECONDS); scene.updateMatrixWorld(true); shoot(cam); }
// Swings the front half one way, then the other
const steer = (u) => { draw(0.48); const k = Math.sin(2 * Math.PI * u); set(CARRY, 5, 32 * k); scene.updateMatrixWorld(true); shoot(cam); };
const cam = new THREE.PerspectiveCamera(22, 4 / 3, 0.1, 100); cam.position.set(-0.6, 7.2, 20); cam.lookAt(0, 1.3, 0);
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -5 }); sun.shadow.camera.updateProjectionMatrix();
set(LOW, 0, 0);
if (worked) real({ scene, frame: root, clean: true });
const moving = { channels: ['lift', 'tilt', 'steer'], pose: ({ lift: u = 0, tilt: k = 0, steer: s = 0 }) => set(LOW + 0.05 * Math.max(k, Math.min(1, u * 9)) + (TOP - 0.05) * u, 6 * k, 32 * s), work: [{ tilt: 1 }, { lift: 1 }, { tilt: 0 }, { lift: 0 }] };
return { draw, steer, root, carriage, HEEL, view: { ground, scene, render, load, keep: [root], follow: root, moving } };
}
