// Live 3D Titan 2.5 ton forklift, modelled from the yard photos. 1 unit = 1 metre.
// x is forward, y is up. It collects the 15 kW generator from one bay, backs out, turns, and stacks it on the rack in the other,
// then fetches it back, so the loop never jumps.
import * as THREE from 'three';
import { createStage } from './machine-kit.js';
import { real } from './real.js';
import { outdoors } from './sky.js';
import { details, words, engrave, plate } from './labels.js';
import { bodywork, path, rr } from './bodywork.js';
import { sculpt, both, carve, step, clamp } from './sculpt.js';

// Seconds for one lift
export const SECONDS = 26;

export function createForklift(canvas, worked = false) {
const { scene, sun, render, mat, muddy, S, G, SEAT, LAMP, AMBER, V, add, poly, ext, box, cyl, tube, hash, fbm, ram, aim, at, rad, ease, floor, patch, exhaust, prints, jolt } = createStage(canvas);
const YARD = canvas.dataset.scene === 'yard'; // YARD: the home page, where the concrete is part of the picture behind
sun.position.set(3, 7.5, 5.5); sun.shadow.normalBias = 0.008; sun.shadow.camera.updateProjectionMatrix();
const P = mat('#d8050f', 0.3, { clearcoat: 0.8, clearcoatRoughness: 0.15 }), K = mat('#16181b', 0.5, { clean: true }), GLOSS = mat('#0f1113', 0.42, { clean: true, clearcoat: 0.55, clearcoatRoughness: 0.22 }), SILVER = mat('#8f9498', 0.36, { clean: true, metalness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25, vertexColors: true }), PAINT = mat('#d8050f', 0.34, { clean: true, clearcoat: 0.85, clearcoatRoughness: 0.12, vertexColors: true }),
  RUB = mat('#24272b', 0.93), IRON = mat('#454c52', 0.5, { metalness: 0.4 }), DARK = mat('#0c0e10', 0.9), WOOD = mat('#c39a63', 0.85), WOOD2 = mat('#ad8450', 0.88), OR = mat('#f39200', 0.36, { clearcoat: 0.5, clearcoatRoughness: 0.25 }), YEL = mat('#f5b800', 0.7), STICK = mat('#f6c200', 0.5);

const shoot = worked ? outdoors({ render, scene, size: 4.4, mid: [0, 1.6, 0] }) : render;
const ground = new THREE.Group(); scene.add(ground); ground.rotation.y = rad(-33);
const root = new THREE.Group(); ground.add(root); const { onSide, print } = details({ mat, add, tube }), { soft, lamp, PLASTIC, upright } = bodywork({ upper: root, T: K, S, LAMP, AMBER, SEAT, SILVER: S, DARK, V, mat, add, ext, box, cyl, tube, onSide, print, boot: () => {} }); engrave(root, 0.6, -0.34, 0.325, 0.5585);

// ---- Wheels
const lathe = (pts, m, p) => { const o = add(new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), 64), m, p); o.rotation.x = Math.PI / 2; m.side = THREE.DoubleSide; return o; };
const wheel = (x, R, W, z, s) => {
  const g = new THREE.Group(); g.position.set(x, R, z); root.add(g); const h = W / 2, r = R * 0.56, T = R - 0.018;
  lathe([[r, -h * 0.8], [r + 0.03, -h * 0.95], [(r + T) / 2, -h], [T - 0.025, -h * 0.94], [T, -h * 0.72], [T, h * 0.72], [T - 0.025, h * 0.94], [(r + T) / 2, h], [r + 0.03, h * 0.95], [r, h * 0.8]], RUB, g);
  const n = 22; for (let i = 0; i < n; i++) for (const k of [-1, 1]) { const a = (i + (k > 0 ? 0.5 : 0)) * 2 * Math.PI / n, o = box(0.036, R * 0.19, W * 0.4, RUB, g, (T - 0.012) * Math.cos(a), (T - 0.012) * Math.sin(a), k * h * 0.53, 0.006); o.rotation.z = a; }
  lathe([[r + 0.012, s * h * 0.86], [r - 0.006, s * h * 0.8], [r - 0.02, s * h * 0.4], [r * 0.72, s * h * 0.3], [r * 0.6, s * h * 0.52], [0.001, s * h * 0.52]], IRON, g);
  for (let i = 0; i < 10; i++) cyl(0.011, 0.03, S, g, r * 0.76 * Math.cos(i * 0.628), r * 0.76 * Math.sin(i * 0.628), s * h * 0.36, 6);
  cyl(r * 0.4, 0.05, K, g, 0, 0, s * h * 0.6, 30); cyl(r * 0.22, 0.03, G, g, 0, 0, s * h * 0.84, 24); for (let i = 0; i < 8; i++) cyl(0.008, 0.02, S, g, r * 0.32 * Math.cos(i * 0.785), r * 0.32 * Math.sin(i * 0.785), s * h * 0.82, 6);
  return { g, R }; };
const FX = 0.55, RX = -1.05, FR = 0.36, RR = 0.285;
const wheels = [-1, 1].flatMap((s) => [wheel(FX, FR, 0.24, s * 0.48, s), wheel(RX, RR, 0.18, s * 0.44, s)]);
if (worked) wheels.forEach(({ g }) => muddy(g, RUB, 0.36, '#8c8272'));
for (const z of [-1, 1]) { patch(root, FX, 0.004, z * 0.48, 0.85, 0.5, 0.6, 0.2); patch(root, RX, 0.004, z * 0.44, 0.7, 0.42, 0.6, 0.2); } patch(root, -0.2, 0.003, 0, 2.7, 1.5, 0.4, 0.4);
cyl(0.09, 0.8, K, root, FX, FR); cyl(0.06, 0.75, K, root, RX, RR);

// ---- Red body: the side profile, then the wings over the front wheels
const arch = (x, y, r, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = rad(a0 + (a1 - a0) * i / n); return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
// Distance from a point to an outline (below 0 inside it)
const outline = (pts) => { const n = pts.length; return (x, y) => { let d = 1e9, inside = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)), u = wx - ex * t, v = wy - ey * t; d = Math.min(d, u * u + v * v); if ((ay > y) !== (by > y) && x < ex * (y - ay) / ey + ax) inside = !inside; } return (inside ? -1 : 1) * Math.sqrt(d); }; };
// Works a flat shape out once over a fine grid, so that it can be looked up quickly
const table = (f, x0, y0, x1, y1, e = 0.005) => { const w = Math.ceil((x1 - x0) / e) + 2, h = Math.ceil((y1 - y0) / e) + 2, D = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D[j * w + i] = f(x0 + i * e, y0 + j * e); return (x, y) => { const u = clamp((x - x0) / e, 0, w - 1.001), v = clamp((y - y0) / e, 0, h - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * w + i; return (D[k] * (1 - a) + D[k + 1] * a) * (1 - b) + (D[k + w] * (1 - a) + D[k + w + 1] * a) * b; }; };
const flat = (pts) => path(pts, new THREE.Shape()).getPoints(14).slice(0, -1).map((p) => [p.x, p.y]);
const line = ([ax, ay], [bx, by]) => { const l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l; return (x, y) => (x - ax) * nx + (y - ay) * ny; };
{ // Red bodywork: a round counterweight, a band sweeping down the flank, and a pressed pocket in front of it
  const side = outline(flat([[-1.38, 0.44], [-1.42, 0.52], [-1.44, 0.66, -1.44, 0.84], [-1.43, 1.02, -1.3, 1.11], [-1.18, 1.18, -1.02, 1.19], [-0.84, 1.19], [-0.77, 1.02], [-0.44, 0.67], [0.14, 0.745], [0.14, 0.5], [0.08, 0.17], [-0.79, 0.17], [-0.79, 0.44]])), pocket = outline(flat([[-0.3, 0.595], [0.02, 0.655], [0.07, 0.49], [-0.16, 0.475]])), a = line([-0.9, 1.16], [-0.3, 0.44]), b = line([-0.3, 0.44], [0.14, 0.42]);
  const half = (x, y) => { const r = Math.max(0, -1.08 - x) / 0.36, t = Math.max(0, y - 0.84) / 0.35, ahead = Math.min(a(x, y), b(x, y)); return 0.556 - 0.2 * r ** 2.4 - 0.075 * t ** 2.2 * step(-0.6, -1.0, x) - 0.03 * step(-0.008, 0.062, ahead) - 0.016 * step(0.03, -0.03, pocket(x, y)) - 0.02 * step(0.3, 0.17, y); };
  const S2 = table(side, -1.6, 0.02, 0.3, 1.34), H2 = table(half, -1.6, 0.02, 0.3, 1.34), f = (x, y, z) => { const d = both(S2(x, y), (Math.abs(z) - H2(x, y)) * 0.9, 0.05); return carve(d, Math.hypot(x - RX, y - RR) - 0.352, 0.022); };
  add(sculpt(f, [-1.47, 0.13, -0.6], [0.18, 1.23, 0.6], 0.0135, { fine: 0.018, deep: 0.55 }), PAINT, root);
  // Silver engine cover, with the soft swoosh pressed into its side
  const top = outline(flat([[-0.84, 1.0], [-0.84, 1.1], [-0.72, 1.145, -0.56, 1.14], [-0.2, 1.1], [-0.02, 1.07, 0.0, 0.95], [-0.015, 0.72], [-0.44, 0.655], [-0.79, 1.02]])), swoosh = outline(flat([[-0.78, 1.02], [-0.42, 1.0], [-0.27, 0.98, -0.23, 0.86], [-0.18, 0.6], [-0.6, 0.6]]));
  const wide = (x, y) => 0.535 - 0.1 * Math.max(0, (y - 0.9) / 0.24) ** 2 - 0.05 * Math.max(0, (x + 0.3) / 0.3) ** 2 - 0.018 * step(0.03, -0.03, swoosh(x, y));
  const T2 = table(top, -1.05, 0.5, 0.2, 1.34), W2 = table(wide, -1.05, 0.5, 0.2, 1.34); add(sculpt((x, y, z) => both(T2(x, y), (Math.abs(z) - W2(x, y)) * 0.9, 0.075), [-0.9, 0.62, -0.58], [0.05, 1.19, 0.58], 0.0125, { fine: 0.01, deep: 0.4 }), SILVER, root);
  for (const s of [-1, 1]) onSide(print(0.15, 0.085, words('25', '#101214', 0.98), root), -0.4, 0.83, wide(-0.4, 0.83) + 0.004, s); }
box(0.5, 0.5, 0.9, K, root, -0.35, 0.45, 0, 0.02);
for (const s of [-1, 1]) {
  // Wing over the front wheel
  const top = arch(FX, FR, 0.43, 168, 66); ext(poly([...top, [0.86, 0.758], [0.87, 0.775, 0.85, 0.79], [0.5, 0.812], [0.12, 0.765], [0.1, 0.45]]), 0.27, P, root, s * 0.425, 0.014);
  // Tail lamp and vents in the counterweight
  for (let i = 0; i < 3; i++) box(0.012, 0.03, 0.2, DARK, root, -1.436, 0.72 + i * 0.07, s * 0.14, 0.002);
}
box(0.9, 0.34, 0.62, K, root, 0.42, 0.5); box(0.1, 0.25, 0.5, K, root, -1.4, 0.45); // chassis between the wheels, tow block
// Deck with a ribbed rubber mat, and a padded seat on runners
box(0.62, 0.02, 0.98, K, root, 0.28, 0.765, 0, 0.004); for (let i = 0; i < 9; i++) box(0.018, 0.008, 0.9, PLASTIC, root, 0.045 + i * 0.045, 0.778, 0, 0.003);
{ const PAD = mat('#15171a', 0.52, { clean: true, clearcoat: 0.25, clearcoatRoughness: 0.5 }); box(0.4, 0.05, 0.36, K, root, -0.4, 1.15, 0, 0.01); for (const s of [-1, 1]) box(0.44, 0.02, 0.03, S, root, -0.4, 1.13, s * 0.15, 0.004);
  soft(-0.64, -0.14, 1.17, 1.275, -0.235, 0.235, 0.05, PAD, (x, y, z) => { const u = (y - 1.17) / 0.105, e = (Math.abs(z) / 0.235) ** 4; return [x, y + u * (0.03 * e + 0.018 * Math.sin((x + 0.64) * 5.2) - 0.012), z]; }, root);
  soft(-0.72, -0.61, 1.22, 1.68, -0.22, 0.22, 0.05, PAD, (x, y, z) => { const v = (y - 1.22) / 0.46, e = (Math.abs(z) / 0.22) ** 4, front = (x + 0.72) / 0.11; return [x - 0.16 * v + 0.03 * front * e - 0.03 * front * Math.sin(v * 3.1) + 0.03, y, z * (1 - 0.16 * v ** 3)]; }, root);
  for (const z of [-0.09, -0.03, 0.03, 0.09]) tube([V(-0.6, 1.3, z), V(-0.648, 1.4, z), V(-0.69, 1.5, z), V(-0.735, 1.6, z)], 0.0035, DARK, root); for (const z of [-0.1, 0, 0.1]) tube([V(-0.56, 1.272, z), V(-0.4, 1.28, z), V(-0.2, 1.272, z)], 0.0032, DARK, root);
  for (const s of [-1, 1]) { ext(path([[-0.66, 1.16], [-0.68, 1.3], [-0.66, 1.34, -0.62, 1.34], [-0.52, 1.22], [-0.46, 1.16]], new THREE.Shape()), 0.016, K, root, s * 0.245, 0.005); cyl(0.022, 0.02, S, root, -0.62, 1.25, s * 0.255, 24); } }
// Cowl, steering wheel, levers
ext(poly([[0.46, 0.76], [0.4, 1.17], [0.43, 1.19], [0.5, 0.76]]), 0.9, GLOSS, root, 0, 0.008); ext(poly([[0.47, 0.76], [0.4, 1.0], [0.33, 1.02], [0.3, 0.9], [0.34, 0.76]]), 0.34, PLASTIC, root, 0, 0.02); for (const s of [-1, 1]) for (const y of [0.84, 1.1]) for (const z of [0.1, 0.24, 0.38]) { const q = cyl(0.009, 0.012, S, root, 0.5 - (y - 0.76) * 0.165 - 0.004, y, s * z, 6); q.rotation.set(0, 0, Math.PI / 2); }
{ const q = print(0.16, 0.1, plate, root); q.position.set(0.463, 1.02, -0.3); q.rotation.set(0, Math.PI / 2, 0); } ext(poly([[0.41, 0.98], [0.22, 1.3], [0.235, 1.35], [0.3, 1.37], [0.47, 1.12]]), 0.12, IRON, root, 0, 0.03); box(0.09, 0.1, 0.24, PLASTIC, root, 0.34, 1.22, 0, 0.02).rotation.z = 0.5; for (const z of [-0.1, 0.1]) box(0.09, 0.012, 0.075, K, root, 0.26, 0.86, z, 0.004).rotation.z = 0.5;
const col = new THREE.Group(); col.position.set(0.245, 1.375, 0); col.rotation.z = rad(27); root.add(col); add(new THREE.TorusGeometry(0.155, 0.014, 12, 44), SEAT, col).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const o = box(0.15, 0.01, 0.03, G, col, 0.075 * Math.cos(i * 2.094), 0, -0.075 * Math.sin(i * 2.094), 0.002); o.rotation.y = i * 2.094; } cyl(0.035, 0.03, K, col, 0, 0.004).rotation.x = 0; { const k = add(new THREE.SphereGeometry(0.024, 20, 14), K, col, -0.11, 0.045, 0.09); cyl(0.009, 0.04, K, col, -0.11, 0.02, 0.09, 12).rotation.x = 0; }
const stick = (x, z, h, a, c) => { const g = new THREE.Group(); g.position.set(x, 0.78, z); g.rotation.z = a; root.add(g); cyl(0.008, h, IRON, g, 0, h / 2, 0, 12).rotation.x = 0; add(new THREE.CapsuleGeometry(0.018, 0.045, 6, 18), c, g, 0, h + 0.02, 0); for (let i = 0; i < 4; i++) cyl(0.03 - i * 0.005, 0.014, SEAT, g, 0, 0.01 + i * 0.014, 0, 20).rotation.x = 0; return g; };
const levers = [0.26, 0.31, 0.36].map((z) => stick(0.18, z, 0.5, 0.08, K));

// ---- Overhead guard: a thick line followed round each side, joined by cross bars
const strip = (pts, w) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'catmullrom', 0.25), n = 70, a = [], b = []; for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), t = c.getTangent(i / n); a.push([p.x - t.y * w / 2, p.y + t.x * w / 2]); b.unshift([p.x + t.y * w / 2, p.y - t.x * w / 2]); } return poly([...a, ...b]); };
for (const s of [-1, 1]) {
  ext(strip([[0.47, 0.76], [0.4, 1.05], [0.2, 1.92], [0.13, 2.05], [0.0, 2.1], [-0.4, 2.1], [-0.92, 2.085]], 0.085), 0.075, GLOSS, root, s * 0.46, 0.022);
  ext(strip([[-0.9, 1.1], [-0.885, 1.5], [-0.83, 2.06]], 0.1), 0.07, GLOSS, root, s * 0.46, 0.02); box(0.16, 0.07, 0.11, GLOSS, root, -0.89, 1.17, s * 0.46, 0.012); for (let i = 0; i < 8; i++) box(0.05, 0.008, 0.003, DARK, root, -0.852 - i * 0.002, 1.94 - i * 0.022, s * 0.4965, 0);
  for (const q of [lamp(0.27, 2.02, s * 0.47, root, 1.0)]) q.rotation.z = -0.12;
  { const g = new THREE.Group(); g.position.set(0.335, 1.86, s * 0.47); root.add(g); box(0.05, 0.035, 0.05, K, g, -0.02, 0, 0, 0.006); box(0.045, 0.085, 0.1, K, g, 0.015, 0, 0, 0.014); box(0.012, 0.068, 0.082, AMBER, g, 0.038, 0, 0, 0.005); for (let i = 0; i < 5; i++) box(0.005, 0.06, 0.003, AMBER, g, 0.045, 0, -0.03 + i * 0.015, 0); }
  tube([V(0.25, 1.94, s * 0.49), V(0.33, 2.05, s * 0.55), V(0.36, 2.02, s * 0.58)], 0.008, K, root); { const q = soft(-0.014, 0.014, -0.075, 0.075, -0.055, 0.055, 0.012, K, null, root); q.position.set(0.365, 1.96, s * 0.6); box(0.003, 0.125, 0.09, S, root, 0.3485, 1.96, s * 0.6, 0.001); }
}
soft(-0.93, -0.26, 2.075, 2.125, -0.44, 0.44, 0.02, GLOSS, null, root); for (let i = 0; i < 3; i++) soft(-0.86, -0.34, 2.115, 2.137, -0.3 + i * 0.24, -0.18 + i * 0.24, 0.01, GLOSS, null, root);
for (const [x, y] of [[-0.17, 2.1], [-0.07, 2.098], [0.03, 2.085], [0.12, 2.045], [0.19, 1.985]]) { const o = box(0.05, 0.022, 0.9, GLOSS, root, x, y, 0, 0.006); o.rotation.z = x > 0.05 ? -0.75 : -0.35; }

// ---- Tail lamps, tow pin, belt and grab handles
const REDL = mat('#7d0b10', 0.15, { clean: true, clearcoat: 1, emissive: '#ff1a10', emissiveIntensity: 0 }), WHITEL = mat('#e9edf0', 0.1, { clean: true, clearcoat: 1, emissive: '#ffffff', emissiveIntensity: 0 });
for (const s of [-1, 1]) { box(0.03, 0.2, 0.09, K, root, -1.415, 0.98, s * 0.28, 0.006); box(0.012, 0.07, 0.07, REDL, root, -1.433, 1.03, s * 0.28, 0.003); box(0.012, 0.05, 0.07, WHITEL, root, -1.433, 0.965, s * 0.28, 0.003); box(0.012, 0.035, 0.07, AMBER, root, -1.433, 0.917, s * 0.28, 0.003); }
cyl(0.02, 0.28, S, root, -1.425, 0.44, 0, 20).rotation.x = 0; cyl(0.032, 0.02, S, root, -1.425, 0.585, 0, 20).rotation.x = 0;
tube([V(-0.6, 1.3, 0.24), V(-0.45, 1.3, 0.16), V(-0.32, 1.295, 0.04)], 0.012, mat('#e0601a', 0.8), root); box(0.06, 0.03, 0.045, K, root, -0.29, 1.295, 0.02, 0.005);
for (const s of [-1, 1]) tube([V(0.3, 1.45, s * 0.5), V(0.34, 1.45, s * 0.52), V(0.41, 1.15, s * 0.52), V(0.4, 1.13, s * 0.5)], 0.011, K, root);

// ---- Mast. Tilts about its foot; the inner frame rises at half the speed of the carriage
const MX = 0.86, MY = 0.3, mast = new THREE.Group(); mast.position.set(MX, MY, 0); root.add(mast);
for (const s of [-1, 1]) {
  box(0.125, 1.92, 0.05, GLOSS, mast, 0, 0.8, s * 0.35, 0.006); box(0.02, 1.92, 0.085, GLOSS, mast, -0.055, 0.8, s * 0.325, 0.004); box(0.02, 1.92, 0.085, GLOSS, mast, 0.053, 0.8, s * 0.325, 0.004);
  { const q = print(0.06, 0.14, (x, w, h) => { x.fillStyle = '#f6c200'; x.fillRect(0, 0, w, h); x.fillStyle = '#f4f5f5'; x.fillRect(w * 0.05, h * 0.17, w * 0.9, h * 0.81); x.fillStyle = '#14171a'; x.fillRect(w * 0.14, h * 0.05, w * 0.72, h * 0.06); for (const y of [0.36, 0.76]) { x.lineWidth = w * 0.07; x.strokeStyle = '#14171a'; x.beginPath(); x.moveTo(w * 0.42, h * (y - 0.09)); x.lineTo(w * 0.5, h * y); x.lineTo(w * 0.44, h * (y + 0.1)); x.moveTo(w * 0.5, h * y); x.lineTo(w * 0.66, h * (y + 0.04)); x.stroke(); x.strokeStyle = '#d3222a'; x.beginPath(); x.arc(w * 0.5, h * y, w * 0.33, 0, 7); x.stroke(); x.beginPath(); x.moveTo(w * 0.27, h * y - w * 0.23); x.lineTo(w * 0.73, h * y + w * 0.23); x.stroke(); } }, mast); q.position.set(0.0655, 1.25, s * 0.325); q.rotation.y = Math.PI / 2; }
  ext(path(rr(-0.09, 0.07, -0.16, 0.2, 0.06), new THREE.Shape()), 0.03, GLOSS, mast, s * 0.385, 0.008); cyl(0.034, 0.03, S, mast, -0.01, 0.1, s * 0.405, 28); for (const y of [-0.1, 0.5, 1.55]) cyl(0.011, 0.02, S, mast, 0, y, s * 0.38, 6);
  ext(poly([[-0.2, -0.06], [-0.2, 0.05], [0.05, 0.1], [0.05, -0.1]]), 0.04, K, mast, s * 0.29, 0.006);
  cyl(0.05, 0.1, G, mast, -0.13, 0.0, s * 0.3);
}
box(0.05, 0.1, 0.74, GLOSS, mast, -0.06, 1.72); box(0.05, 0.14, 0.74, GLOSS, mast, -0.06, -0.1); box(0.05, 0.09, 0.74, GLOSS, mast, -0.075, 0.75);
const inner = new THREE.Group(); mast.add(inner);
for (const s of [-1, 1]) { box(0.1, 1.86, 0.045, GLOSS, inner, 0, 0.79, s * 0.285, 0.005); box(0.018, 1.86, 0.075, GLOSS, inner, 0.04, 0.79, s * 0.262, 0.004); cyl(0.045, 0.03, G, inner, 0.0, 1.62, s * 0.17); cyl(0.02, 0.05, S, inner, 0, 1.62, s * 0.17, 16); }
box(0.05, 0.08, 0.6, GLOSS, inner, -0.02, 1.68); box(0.04, 0.08, 0.6, GLOSS, inner, -0.02, -0.08);
const lift = [ram(0.032), ram(0.032)], tilt = [ram(0.036), ram(0.036)];

// ---- Carriage, load guard and forks. Its origin is the fork heel at floor level
const carriage = new THREE.Group(); mast.add(carriage); const HEEL = 0.12;
for (const y of [0.14, 0.52]) box(0.045, 0.1, 1.06, GLOSS, carriage, HEEL - 0.035, y, 0, 0.008);
for (const s of [-1, 1]) { box(0.05, 0.5, 0.05, GLOSS, carriage, HEEL - 0.08, 0.33, s * 0.22); box(0.02, 0.62, 0.05, GLOSS, carriage, HEEL - 0.045, 0.34, s * 0.52, 0.004); }
for (let i = 0; i < 24; i++) for (const y of [0.565, 0.183]) box(0.04, 0.012, 0.012, K, carriage, HEEL - 0.035, y, (i - 11.5) * 0.043, 0.001);
{ const h = poly([[-0.53, 0.5], [-0.53, 1.1], [-0.53, 1.17, -0.46, 1.17], [0.46, 1.17], [0.53, 1.17, 0.53, 1.1], [0.53, 0.5], [0.495, 0.5], [0.495, 1.1], [0.495, 1.135, 0.45, 1.135], [-0.45, 1.135], [-0.495, 1.135, -0.495, 1.1], [-0.495, 0.5]]); const o = ext(h, 0.035, GLOSS, carriage, 0, 0.005); o.rotation.y = Math.PI / 2; o.position.x = HEEL - 0.035; for (const z of [-0.33, -0.165, 0, 0.165, 0.33]) box(0.02, 0.6, 0.02, GLOSS, carriage, HEEL - 0.035, 0.85, z, 0.003); box(0.022, 0.028, 1.02, GLOSS, carriage, HEEL - 0.035, 0.72, 0, 0.003); }
for (const s of [-1, 1]) { ext(poly([[HEEL - 0.005, 0.04], [HEEL - 0.005, 0.6], [HEEL + 0.035, 0.6], [HEEL + 0.04, 0.09], [HEEL + 0.07, 0.083], [HEEL + 1.06, 0.066], [HEEL + 1.1, 0.055], [HEEL + 1.1, 0.045], [HEEL + 0.05, 0.04]]), 0.11, K, carriage, s * 0.25, 0.004); box(0.05, 0.05, 0.07, K, carriage, HEEL - 0.0, 0.6, s * 0.25, 0.005); }
const chains = [-1, 1].map((s) => { const o = add(new THREE.BoxGeometry(0.014, 1, 0.035), G, mast, 0.045, 0, s * 0.17); return o; });

// ---- The load: the orange generator on its pallet
const load = new THREE.Group(); const DEPTH = 1.0, SPAN = 1.2;
for (let i = 0; i < 7; i++) box(0.1, 0.02, SPAN, i % 2 ? WOOD : WOOD2, load, -DEPTH / 2 + 0.05 + i * 0.15, 0.128, 0, 0.002);
for (const z of [-0.545, 0, 0.545]) { box(DEPTH, 0.018, 0.09, WOOD2, load, 0, 0.109, z, 0.002); box(DEPTH, 0.018, 0.09, WOOD, load, 0, 0.009, z, 0.002); for (const x of [-0.43, 0, 0.43]) box(0.13, 0.082, 0.09, x ? WOOD : WOOD2, load, x, 0.059, z, 0.003); }
{ const g = new THREE.Group(); g.position.y = 0.139; load.add(g); const W = 0.76, L = 1.14, H = 0.95;
  box(W - 0.03, 0.09, L - 0.02, K, g, 0, 0.045, 0, 0.008); box(W, H - 0.09, L, OR, g, 0, 0.09 + (H - 0.09) / 2, 0, 0.016); box(W + 0.012, 0.03, L + 0.012, OR, g, 0, H + 0.005, 0, 0.008);
  const slots = (p, cx, cy, cols, rows, axis, s, w = 0.045, h = 0.016) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const u = (i - (cols - 1) / 2) * (w + 0.016), v = cy + (j - (rows - 1) / 2) * (h + 0.018); axis === 'z' ? box(w, h, 0.004, DARK, p, cx + u, v, s, 0.001) : box(0.004, h, w, DARK, p, s, v, cx + u, 0.001); } };
  for (const s of [-1, 1]) { // ends: control panel behind its window, sockets, vents
    const z = s * L / 2; box(0.5, 0.26, 0.01, K, g, 0, 0.74, z, 0.003); box(0.44, 0.2, 0.006, DARK, g, 0, 0.74, z + s * 0.006, 0.002); for (const x of [-0.13, -0.02]) { cyl(0.04, 0.008, S, g, x, 0.77, z + s * 0.01, 28); cyl(0.033, 0.01, LAMP, g, x, 0.77, z + s * 0.011, 28); } box(0.12, 0.06, 0.006, IRON, g, 0.13, 0.77, z + s * 0.01, 0.002); for (let i = 0; i < 4; i++) cyl(0.01, 0.012, i ? G : P, g, -0.12 + i * 0.07, 0.68, z + s * 0.01, 14);
    box(0.34, 0.12, 0.008, K, g, -0.05, 0.5, z, 0.002); for (const x of [-0.14, -0.03]) cyl(0.035, 0.02, IRON, g, x, 0.5, z + s * 0.008, 24); slots(g, 0, 0.25, 8, 6, 'z', z + s * 0.001);
    const x = s * W / 2; box(0.004, 0.72, 0.006, DARK, g, x, 0.52, -0.02, 0); box(0.004, 0.72, 0.006, DARK, g, x, 0.52, 0.36, 0); for (const zz of [-0.09, 0.3]) box(0.014, 0.09, 0.035, K, g, x, 0.55, zz, 0.003); slots(g, -0.32, 0.36, 5, 9, 'x', x + s * 0.001); slots(g, 0.14, 0.26, 4, 5, 'x', x + s * 0.001); for (const zz of [-0.03, 0.37]) for (const y of [0.25, 0.8]) box(0.014, 0.07, 0.02, K, g, x, y, zz, 0.003); box(0.003, 0.1, 0.16, STICK, g, x + s * 0.001, 0.72, 0.16, 0.0005); box(0.003, 0.045, 0.24, K, g, x + s * 0.001, 0.8, -0.32, 0.0005); }
  add(new THREE.TorusGeometry(0.04, 0.01, 10, 24), S, g, 0, H + 0.05, 0); cyl(0.03, 0.09, K, g, -0.2, H + 0.05, -0.38, 20).rotation.x = 0; }

// ---- Concrete yard with painted bays
const X0 = -3.95, X1 = 3.3, Z0 = -3.0, Z1 = 2.4, MIDX = (X0 + X1) / 2, MIDZ = (Z0 + Z1) / 2, slab = new THREE.Group(); ground.add(slab);
{ const n = 512, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), x = c.getContext('2d'), d = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n, v = j / n, l = 146 + 46 * (fbm(u * 5, v * 5, 4, 5) - 0.47) + 30 * (fbm(u * 70, v * 70, 2, 70) - 0.37) + 12 * (hash(i, j) - 0.5), k = 4 * (j * n + i); d.data[k] = l; d.data[k + 1] = l - 2; d.data[k + 2] = l - 8; d.data[k + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.4, 0.4); t.anisotropy = 8;
  if (YARD) floor(0, 0.34); else box(X1 - X0, 0.11, Z1 - Z0, mat('#ffffff', 0.95, { map: t }), slab, MIDX, -0.055, MIDZ, 0.012);
  const line = (x, z, w, d, m = YEL) => { const o = add(new THREE.PlaneGeometry(w, d), m, slab, x, 0.002, z); o.rotation.x = -Math.PI / 2; o.castShadow = false; }, joint = mat('#77767a', 1);
  if (!YARD) { for (const x of [-1.95, 0.7]) line(x, MIDZ, 0.014, Z1 - Z0, joint); line(MIDX, -0.2, X1 - X0, 0.014, joint); } // joints between the pours
  line(MIDX, Z1 - 0.12, X1 - X0 - 0.24, 0.05); line(X0 + 0.12, MIDZ, 0.05, Z1 - Z0 - 0.24);
  for (const z of [0.72, 2.2]) line(2.38, z, 1.5, 0.05); line(3.1, 1.46, 0.05, 1.53); } // the bay the generator starts in

// ---- Pallet rack across the back, with one free place on its beam
const STEEL = mat('#1f4e9e', 0.42, { clearcoat: 0.3 }), BEAM = mat('#e8690b', 0.42, { clearcoat: 0.3 }), LEVEL = 1.18, RACK = V(-0.35, 0, -2.42), rack = new THREE.Group(); rack.position.copy(RACK); slab.add(rack);
for (const x of [-1.42, 1.42]) { for (const z of [-0.4, 0.4]) { box(0.09, 2.5, 0.07, STEEL, rack, x, 1.25, z, 0.006); box(0.16, 0.012, 0.14, STEEL, rack, x, 0.006, z, 0.002); for (let i = 0; i < 22; i++) box(0.022, 0.04, 0.074, DARK, rack, x, 0.2 + i * 0.1, z, 0.001); }
  for (let i = 0; i < 4; i++) { const o = box(0.03, 0.03, 0.95, STEEL, rack, x, 0.5 + i * 0.52, 0, 0.004); o.rotation.x = i % 2 ? 0.55 : -0.55; } }
for (const y of [LEVEL, 2.42]) for (const z of [-0.4, 0.4]) { box(2.76, 0.11, 0.05, BEAM, rack, 0, y - 0.056, z, 0.006); for (const x of [-1.36, 1.36]) box(0.05, 0.2, 0.09, BEAM, rack, x, y - 0.06, z, 0.005); }
// Crates already in stock
const crate = (x, y, w, h, d, m) => { const g = new THREE.Group(); g.position.set(x, y, 0); rack.add(g); for (let i = 0; i < 6; i++) box(w, 0.02, d / 7, i % 2 ? WOOD : WOOD2, g, 0, 0.12, (i - 2.5) * d / 6, 0.002); for (const k of [-0.42, 0, 0.42]) box(0.1, 0.11, d, WOOD2, g, k * w, 0.055, 0, 0.003); box(w * 0.92, h, d * 0.92, m, g, 0, 0.13 + h / 2, 0, 0.01); for (const k of [-0.25, 0.25]) box(0.03, h + 0.006, d * 0.925, K, g, k * w, 0.13 + h / 2, 0, 0.001); };
const CARD = mat('#c49a68', 0.9, { clean: true }), WRAP = mat('#dfe4e8', 0.25, { clearcoat: 0.6 });
crate(-0.72, 0, 1.0, 0.72, 0.85, CARD); crate(0.72, 0, 1.0, 0.56, 0.85, WRAP); crate(0.86, LEVEL, 0.92, 0.6, 0.85, CARD);

// Labels, tape and barcodes on the stock, load signs on the beams, and the wear on the floor
{ const paper = mat('#f3f3ef', 0.8, { clean: true }), label = (x, y, z) => { box(0.17, 0.12, 0.003, paper, rack, x, y, z, 0); for (let i = 0; i < 12; i++) box(0.004 + 0.005 * hash(i, 3), 0.05, 0.004, DARK, rack, x - 0.06 + i * 0.011, y - 0.015, z, 0); box(0.09, 0.012, 0.004, DARK, rack, x - 0.02, y + 0.038, z, 0); };
  label(-0.96, 0.62, 0.393); label(0.98, 0.5, 0.393); label(1.08, LEVEL + 0.5, 0.393);
  for (const [x, y] of [[-0.9, LEVEL - 0.056], [0.9, 2.364]]) { box(0.3, 0.075, 0.004, STICK, rack, x, y, 0.427, 0); for (let i = 0; i < 3; i++) box(0.05, 0.03, 0.005, DARK, rack, x - 0.09 + i * 0.075, y, 0.427, 0); }
  for (const x of [-1.42, 1.42]) { const o = ext(poly([[-0.07, 0], [-0.07, 0.38], [-0.05, 0.4], [0.05, 0.4], [0.07, 0.38], [0.07, 0]]), 0.03, YEL, rack, 0.49, 0.004); o.position.x = x; for (let i = 0; i < 3; i++) { const q = box(0.15, 0.035, 0.032, K, rack, x, 0.09 + i * 0.12, 0.491, 0); q.rotation.z = 0.5; } }
  for (const z of [0.98, 1.94]) prints(slab, -2.6, 2.1, z, 0.17, 1, 0.3, 0, '#26282b').position.y = 0.003; for (const x of [-1.49, -0.53]) { const o = prints(slab, -1.4, 1.7, 0, 0.17, 1, 0.26, 0, '#26282b'); o.rotation.z = Math.PI / 2; o.position.set(x, 0.003, 0.15); }
  for (const [x, z, w, s] of [[-2.7, -1.2, 0.8, 0.34], [1.6, -0.6, 0.5, 0.26], [-0.2, 1.75, 0.55, 0.2]]) patch(slab, x, 0.003, z, w, w * 0.8, s, 0.1); // old oil marks
  // Traffic cones beside the bay
  const OC = mat('#f0530f', 0.55), WC = mat('#f4f4f0', 0.5); for (const [x, z] of [[2.95, -0.35], [2.4, -0.7]]) { box(0.3, 0.03, 0.3, K, slab, x, 0.017, z, 0.006); for (const [a, b, y, h, m] of [[0.115, 0.082, 0.03, 0.15, OC], [0.082, 0.06, 0.18, 0.1, WC], [0.06, 0.02, 0.28, 0.18, OC]]) add(new THREE.CylinderGeometry(b, a, h, 28), m, slab, x, y + h / 2, z); } }

// ---- The journey. The truck steers with its back wheels, so it turns about its front axle
// Each key: time, front axle x and z, heading in degrees (0 faces +x, 90 faces the rack)
const REACH = MX + HEEL + 0.05 + DEPTH / 2 - FX, HOME = V(2.32, 0, 1.46), SPOT = V(RACK.x - 0.66, LEVEL, RACK.z), STANDX = HOME.x - REACH, STANDZ = SPOT.z + REACH;
const OUT = [
  [0.000, STANDX - 1.15, HOME.z, 0], [0.055, STANDX, HOME.z, 0], [0.105, STANDX, HOME.z, 0], // forks in, lift
  [0.205, -1.35, 1.3, 14], [0.275, SPOT.x, 0.55, 90], [0.335, SPOT.x, 0.38, 90], // back out, turn to the rack
  [0.400, SPOT.x, STANDZ, 90], [0.440, SPOT.x, STANDZ, 90], [0.500, SPOT.x, STANDZ + 1.2, 90]]; // in, set down, back away
const KEYS = [...OUT, ...OUT.slice(1, -1).reverse().map(([t, ...k]) => [1 - t, ...k]), [1, ...OUT[0].slice(1)]];
const drive = (t, k) => { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= t) i++; const a = KEYS[i], b = KEYS[i + 1], n = KEYS.length - 1, v = (j) => { const p = KEYS[(j - 1 + n) % n], q = KEYS[(j + 1) % n], c = KEYS[j % n], tp = p[0] - (j % n === 0 ? 1 : 0), tq = q[0]; const s0 = (c[k] - p[k]) / (c[0] - tp), s1 = (q[k] - c[k]) / (tq - c[0]); return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1); };
  const h = b[0] - a[0], u = (t - a[0]) / h; return (2 * u ** 3 - 3 * u * u + 1) * a[k] + (u ** 3 - 2 * u * u + u) * h * v(i) + (3 * u * u - 2 * u ** 3) * b[k] + (u ** 3 - u * u) * h * v(i + 1); };
// The way back is the way there in reverse, but with the forks doing the opposite job
const CLEAR = 0.032, CARRY = 0.2, half = (t) => (t > 0.5 ? 1 - t : t);
const height = (t) => { t = half(t); return 0.012 + (CARRY - 0.012) * ease(t, 0.06, 0.1) + (LEVEL + 0.1 - CARRY) * ease(t, 0.265, 0.335) - (0.1 - 0.012) * ease(t, 0.402, 0.438); };
const lean = (t) => { t = half(t); return rad(4) * (ease(t, 0.085, 0.108) - ease(t, 0.36, 0.396)); };
const pose = (t) => { const a = rad(drive(t, 3)); root.rotation.y = a; root.position.set(drive(t, 1) - FX * Math.cos(a), 0, drive(t, 2) + FX * Math.sin(a)); const h = height(t); mast.rotation.z = lean(t); inner.position.y = Math.max(0, h - 0.12) / 2; carriage.position.y = h - MY; };
// Where the load sits on the forks at the moment they touch it
root.position.set(STANDX - FX, 0, HOME.z); carriage.position.y = CLEAR - MY; ground.add(load); load.position.copy(HOME); scene.updateMatrixWorld(true); carriage.attach(load); const onForks = load.position.clone();
const track = Array.from({ length: 401 }, () => 0); { let d = 0, p = null; for (let i = 0; i <= 400; i++) { pose(i / 400); const a = root.rotation.y, q = [drive(i / 400, 1), drive(i / 400, 2)]; if (p) d += (q[0] - p[0]) * Math.cos(a) - (q[1] - p[1]) * Math.sin(a); track[i] = d; p = q; } }
const rolled = (t) => { const u = t * 400, i = Math.min(399, Math.floor(u)); return track[i] + (track[i + 1] - track[i]) * (u - i); };
const back = wheels.filter((_, i) => i % 2);
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5 }); sun.shadow.camera.updateProjectionMatrix();
const cam = new THREE.PerspectiveCamera(18.4, 4 / 3, 0.1, 100); cam.position.set(-0.6, 7.2, 18.5); cam.lookAt(-0.3, 0.72, 0);
const smoke = exhaust(ground, SECONDS, '#6a6e73');
function draw(t) {
  t = ((t % 1) + 1) % 1; pose(t);
  const s = half(t), carried = s > 0.055 && height(t) >= CLEAR && s < 0.45 && !(s > 0.402 && height(t) < LEVEL + CLEAR), home = carried ? carriage : ground;
  if (load.parent !== home) home.add(load);
  if (carried) { load.position.copy(onForks); load.rotation.set(0, 0, 0); } else if (s < 0.2) { load.position.copy(HOME); load.rotation.set(0, 0, 0); } else { load.position.copy(SPOT); load.rotation.set(0, Math.PI / 2, 0); }
  const d = rolled(t), turn = (drive(Math.min(1, t + 0.004), 3) - drive(Math.max(0, t - 0.004), 3)) / 0.008, go = (rolled(Math.min(1, t + 0.004)) - rolled(Math.max(0, t - 0.004))) / 0.008, steer = Math.max(-1.1, Math.min(1.1, -Math.atan2(rad(turn) * (FX - RX), Math.abs(go) + 0.8) * Math.sign(go || 1)));
  wheels.forEach(({ g }) => { g.rotation.set(0, 0, 0); }); back.forEach(({ g }) => g.rotateY(steer)); wheels.forEach(({ g, R }) => g.rotateZ(-d / R)); col.rotation.set(0, 0, rad(27)); col.rotateY(steer * 3);
  // It dips when it brakes, sits back when it pulls away, and settles as it takes the weight
  const e = 0.004, pace = (u) => { u = Math.min(1 - e, Math.max(e, u)); return (rolled(u + e) - rolled(u - e)) / (2 * e * SECONDS); }, push = (pace(t + 0.006) - pace(t - 0.006)) / (0.012 * SECONDS), sec = t * SECONDS;
  root.rotation.order = 'YXZ'; root.rotation.z = Math.max(-0.014, Math.min(0.014, 0.011 * push)) - (carried ? 0.004 : 0) - 0.005 * jolt(t, 0.085, SECONDS, 8) + 0.005 * jolt(t, 0.43, SECONDS, 8); root.position.y = 0.0008 * Math.sin(sec * 58);
  REDL.emissiveIntensity = push * Math.sign(pace(t) || 1) < -0.12 || Math.abs(pace(t)) < 0.02 ? 1.1 : 0.12; WHITEL.emissiveIntensity = pace(t) < -0.03 ? 1 : 0;
  const v = (f) => Math.max(-1, Math.min(1, (f(Math.min(1, t + 0.003)) - f(Math.max(0, t - 0.003))) * 40)); levers[0].rotation.z = 0.08 + 0.16 * v(height); levers[1].rotation.z = 0.08 + 1.2 * v(lean);
  const topY = 1.62 + inner.position.y, low = carriage.position.y + 0.55; chains.forEach((o) => { o.scale.y = Math.max(0.05, topY - low); o.position.y = (topY + low) / 2; });
  scene.updateMatrixWorld(true); smoke(t, at(root, -1.47, 0.5, -0.2), 0.2 + 0.35 * Math.min(1, Math.abs(pace(t))) + 0.3 * Math.abs(v(height)), [-0.05, 0.34, 0]);
  [-1, 1].forEach((s, i) => { aim(lift[i], at(mast, -0.085, -0.1, s * 0.27), at(mast, -0.085, 1.66 + inner.position.y, s * 0.27), 1.55); aim(tilt[i], at(root, 0.32, 0.66, s * 0.3), at(mast, -0.08, 0.42, s * 0.3), 0.26); });
  shoot(cam);
}
if (worked) real({ scene, frame: root, clean: true });
// How it works: the forks climb the mast, and the mast leans back to hold the load
const moving = { channels: ['lift', 'tilt'],
  pose: ({ lift: u = 0, tilt: k = 0 }) => { const h = height(0) + 1.85 * u; mast.rotation.z = rad(6 * k); inner.position.y = Math.max(0, h - 0.12) / 2; carriage.position.y = h - MY;
    const topY = 1.62 + inner.position.y, low = carriage.position.y + 0.55; chains.forEach((o) => { o.scale.y = Math.max(0.05, topY - low); o.position.y = (topY + low) / 2; }); root.updateWorldMatrix(true, true);
    [-1, 1].forEach((s, i) => { aim(lift[i], at(mast, -0.085, -0.1, s * 0.27), at(mast, -0.085, 1.66 + inner.position.y, s * 0.27), 1.55); aim(tilt[i], at(root, 0.32, 0.66, s * 0.3), at(mast, -0.08, 0.42, s * 0.3), 0.26); }); },
  work: [{ tilt: 1 }, { lift: 1 }, { tilt: 0 }, { lift: 0 }] };
return { draw, root, view: { ground, scene, render, load, keep: [root], follow: root, moving } };
}
