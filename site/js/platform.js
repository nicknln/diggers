// Live 3D Titan 2 ton tracked tipper, modelled from the yard photos. 1 unit = 1 metre.
// x is forward, towards the control box; y is up. The bed tips over its +z side, where one wall folds right down.
// At work it drives in with a load of soil, drops the side, tips, and goes back for more, so the loop never jumps.
import * as THREE from 'three';
import { createStage } from './machine-kit.js';
import { turntable } from './turn.js';
import { real } from './real.js';
import { outdoors } from './sky.js';
import { details, engrave } from './labels.js';
import { createPerson } from './person.js';
import { createRemote } from './remote.js';

const SECONDS = 24, TIP = 48;

export function createPlatform(canvas, worked = false) {
const stage = createStage(canvas), { scene, sun, render, mat, V, K, T, G, S, DIRT, add, poly, ext, box, cyl, tube, rad, ease, hash, fbm, crumbs, put, heapOf, patch, jolt } = stage;
const { print, hose } = details({ mat, add, tube });
sun.shadow.normalBias = 0.008;
const P = mat('#2f3f1c', 0.36, { clearcoat: 0.45, clearcoatRoughness: 0.2 }), FLOOR = mat('#2f3f1c', 0.62, { specularIntensity: 0.5 }), BK = mat('#0b0d0f', 0.46, { clearcoat: 0.3, clearcoatRoughness: 0.3, specularIntensity: 0.6 }), IRON = mat('#1b1e21', 0.6), ALLOY = mat('#b7bcc0', 0.38, { metalness: 0.7 }), STEEL = mat('#c9cdcf', 0.4, { metalness: 0.45 }), CHROME = mat('#dfe3e6', 0.13, { metalness: 1 }),
  RED = mat('#c5141b', 0.34, { clearcoat: 0.6 }), TEAL = mat('#1f6f85', 0.35, { clearcoat: 0.5 }), CAP = mat('#3a4048', 0.7), YEL = mat('#f0c21a', 0.5), WIRE = mat('#e8611a', 0.55), WHITE = mat('#eceeef', 0.45, { clean: true }), DARK = mat('#0b0d0f', 0.9), BLUE = mat('#2c6fb5', 0.4);
const shoot = worked ? outdoors({ render, scene, size: 3, mid: [0, 0.9, 0.4] }) : render;
const ground = new THREE.Group(); scene.add(ground); const root = new THREE.Group(); ground.add(root);
const level = (o) => { const p = o.geometry.attributes.position, n = o.geometry.attributes.normal; o.geometry.computeBoundingBox(); const { min, max } = o.geometry.boundingBox; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > max.z - 1e-4) n.setXYZ(i, 0, 0, 1); else if (z < min.z + 1e-4) n.setXYZ(i, 0, 0, -1); } return o; };
// Folded steel: every face keeps its own flat light, so the bends stay sharp
const crisp = (o) => { if (o.geometry.index) o.geometry = o.geometry.toNonIndexed(); o.geometry.computeVertexNormals(); return o; };
const bolt = (p, x, y, z, r = 0.009, d = 0.012) => cyl(r, d, S, p, x, y, z, 6);

// ---- Tracks: a belt pulled tight round the drive wheel, the back wheel and the rollers
const TZ = 0.385, TW = 0.2, ROUND = [[0.68, 0.285, 0.125], [-0.68, 0.3, 0.115], [0.44, 0.105, 0.062], [-0.44, 0.105, 0.062]], THICK = 0.03, LUG = 0.022;
const line = (() => { // centre of the belt: the outline of those circles, in even steps
  const all = ROUND.flatMap(([x, y, r]) => Array.from({ length: 90 }, (_, i) => { const a = i * Math.PI / 45, R = r + THICK / 2; return [x + R * Math.cos(a), y + R * Math.sin(a)]; })).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  const hull = [...half(all), ...half([...all].reverse())].reverse(), far = [0]; hull.forEach((p, i) => { const q = hull[(i + 1) % hull.length]; far.push(far[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
  const long = far.at(-1), spot = (d) => { d = ((d % long) + long) % long; let i = 0; while (far[i + 1] < d) i++; const p = hull[i], q = hull[(i + 1) % hull.length], k = (d - far[i]) / (far[i + 1] - far[i]); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
  return { long, at: (d) => { const [x, y] = spot(d), a = spot(d - 0.015), b = spot(d + 0.015); return [x, y, Math.atan2(b[1] - a[1], b[0] - a[0])]; } }; })();
const PAIRS = 42, STEP = line.long / PAIRS, M = 240, lane = Array.from({ length: M }, (_, i) => line.at(i * line.long / M)), off = (d) => lane.map(([x, y, a]) => [x - d * Math.sin(a), y + d * Math.cos(a)]);
const belt = poly(off(THICK / 2)); { const h = new THREE.Path(); off(-THICK / 2).forEach((p, i) => i ? h.lineTo(...p) : h.moveTo(...p)); h.closePath(); belt.holes.push(h); }
const extrude = (pts, tall, b) => { const g = ext(poly(pts), tall, T, root, 0, b); g.removeFromParent(); g.geometry.rotateX(-Math.PI / 2); return g.geometry; };
const PAD = [1, -1].map((k) => extrude([[-0.036, 0.004], [0.036, 0.004], [0.036, 0.03], [0.016, 0.036], [0.012, 0.072], [0.03, 0.08], [0.03, 0.1], [-0.026, 0.1], [-0.026, 0.06], [-0.036, 0.034]].map(([x, y]) => [x, k * y]), LUG + 0.014, 0.005)), KEY = extrude([[-0.02, -0.03], [0.02, -0.03], [0.02, 0.03], [-0.02, 0.03]], 0.03, 0.005);
const tracks = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.z = s * TZ; root.add(g); ext(belt, TW, T, g, 0, 0.005); const lugs = [], wheels = [];
  for (let i = 0; i < PAIRS; i++) { [0, 1].forEach((k) => lugs.push([add(PAD[k], T, g), (i + k / 2) * STEP, THICK / 2 + LUG / 2])); lugs.push([add(KEY, T, g), (i + 0.25) * STEP, -THICK / 2 - 0.012]); }
  // drive wheel with its teeth and round holes, the back wheel, and the rollers
  { const [x, y, r] = ROUND[0], w = new THREE.Group(); w.position.set(x, y, 0); g.add(w); wheels.push([w, r]); const gear = new THREE.Shape(), n = 11; for (let i = 0; i < n * 4; i++) { const a = i * Math.PI / n / 2, q = i % 4 < 2 ? r - 0.004 : r - 0.03; i ? gear.lineTo(q * Math.cos(a), q * Math.sin(a)) : gear.moveTo(q, 0); } gear.closePath(); for (let i = 0; i < 6; i++) { const h = new THREE.Path(), a = i * Math.PI / 3; h.absarc(0.06 * Math.cos(a), 0.06 * Math.sin(a), 0.016, 0, 7); gear.holes.push(h); }
    for (const z of [-0.055, 0.055]) ext(gear, 0.022, IRON, w, z, 0.003); cyl(0.034, 0.17, IRON, w, 0, 0); cyl(0.018, 0.185, S, w, 0, 0, 0, 6); }
  { const [x, y, r] = ROUND[1], w = new THREE.Group(); w.position.set(x, y, 0); g.add(w); wheels.push([w, r]); for (const z of [-0.05, 0.05]) { cyl(r - 0.002, 0.03, IRON, w, 0, 0, z); cyl(r * 0.72, 0.034, BK, w, 0, 0, z); } cyl(0.04, 0.17, IRON, w, 0, 0); cyl(0.016, 0.19, S, w, 0, 0, 0, 6); for (let i = 0; i < 5; i++) bolt(w, 0.062 * Math.cos(i * 1.257), 0.062 * Math.sin(i * 1.257), s * 0.07, 0.007); }
  for (const x of [0.44, 0.147, -0.147, -0.44]) { const w = new THREE.Group(); w.position.set(x, 0.105, 0); g.add(w); wheels.push([w, 0.062]); for (const z of [-0.055, 0.055]) { cyl(0.062, 0.04, G, w, 0, 0, z); } cyl(0.03, 0.18, IRON, w, 0, 0); bolt(g, x, 0.105, s * 0.112, 0.016, 0.02); }
  // side beam with its pivot bracket and the tension screw
  level(ext(poly([[-0.53, 0.07], [0.5, 0.07], [0.54, 0.1], [0.54, 0.17], [0.5, 0.195], [-0.5, 0.195], [-0.56, 0.16], [-0.56, 0.1]]), 0.012, BK, g, s * 0.092, 0.003)); box(1.0, 0.1, 0.1, BK, g, 0, 0.15, 0, 0.006);
  ext(poly([[-0.085, 0.19], [0.085, 0.19], [0.05, 0.31], [0.03, 0.33], [-0.03, 0.33], [-0.05, 0.31]]), 0.13, BK, g, 0, 0.006); cyl(0.03, 0.16, IRON, g, 0, 0.275); bolt(g, 0, 0.275, s * 0.085, 0.018, 0.02); box(0.11, 0.16, 0.05, BK, g, 0.36, 0.26, 0, 0.006); box(0.28, 0.045, 0.045, BK, g, -0.36, 0.235, 0, 0.005); cyl(0.012, 0.36, CHROME, g, -0.42, 0.262, 0.0, 14).rotation.set(0, 0, Math.PI / 2); ext(poly([[-0.8, 0.27], [-0.58, 0.21], [-0.5, 0.21], [-0.5, 0.26], [-0.58, 0.262], [-0.7, 0.325]]), 0.012, BK, g, s * 0.078, 0.003);
  for (const x of [0.44, 0.147, -0.147, -0.44]) cyl(0.022, 0.006, IRON, g, x, 0.105, s * 0.1, 20);
  return { s, lugs, wheels }; });
const roll = (d) => tracks.forEach(({ s, lugs, wheels }) => { const m = typeof d === 'number' ? d : d[s > 0 ? 1 : 0]; lugs.forEach(([o, at0, h]) => { const [x, y, a] = line.at(at0 + m); o.position.set(x - h * Math.sin(a), y + h * Math.cos(a), 0); o.rotation.z = a; }); wheels.forEach(([w, r]) => { w.rotation.z = -m / r; }); });
for (const s of [-1, 1]) patch(root, 0, 0.003, s * TZ, 1.5, 0.34, 0.6, 0.2); patch(root, 0, 0.002, 0, 2.1, 1.3, 0.4, 0.4);

// ---- Black frame of square tube
const FY = 0.5, RAIL = 0.055; for (const s of [-1, 1]) { box(1.72, RAIL, RAIL, BK, root, 0, FY, s * 0.42, 0.006); for (const x of [-0.45, 0.02, 0.42]) box(RAIL, 0.19, RAIL, BK, root, x, FY - 0.115, s * 0.27, 0.005); box(1.3, 0.045, 0.045, BK, root, -0.03, 0.335, s * 0.25, 0.005); }
for (const x of [-0.833, -0.5, 0.5, 0.57]) box(RAIL, RAIL, 0.79, BK, root, x, FY, 0, 0.006); box(0.05, 0.07, 0.94, BK, root, 0.865, FY - 0.006, 0, 0.005); for (const x of [-0.42, 0.02, 0.42]) box(0.045, 0.045, 0.74, BK, root, x, 0.335, 0, 0.005); box(0.045, 0.045, 0.7, BK, root, 0, 0.27, 0, 0.004);
for (const s of [-1, 1]) box(0.012, 0.052, 0.052, CAP, root, -0.864, FY, s * 0.42, 0.003);

// Battery in its cradle at the back
for (const s of [-1, 1]) { box(0.05, 0.28, 0.05, BK, root, -0.835, 0.345, s * 0.275, 0.005); } box(0.05, 0.05, 0.6, BK, root, -0.835, 0.225, 0, 0.005); box(0.36, 0.014, 0.52, BK, root, -0.67, 0.245, 0, 0.003); box(0.3, 0.21, 0.47, STEEL, root, -0.67, 0.36, 0, 0.005); box(0.308, 0.016, 0.478, STEEL, root, -0.67, 0.462, 0, 0.004); for (const z of [-0.15, 0.15]) { box(0.09, 0.006, 0.05, CHROME, root, -0.67, 0.473, z, 0.002); tube([V(-0.71, 0.474, z), V(-0.71, 0.492, z + 0.02), V(-0.63, 0.492, z + 0.02), V(-0.63, 0.474, z)], 0.005, K, root); }
{ const o = print(0.2, 0.15, (x, w, h) => { x.fillStyle = '#f3f4f4'; x.fillRect(0, 0, w, h * 0.42); x.fillStyle = '#c8202a'; x.fillRect(0, h * 0.42, w, h * 0.13); x.fillStyle = '#181b1e'; x.fillRect(0, h * 0.55, w, h * 0.45); x.fillStyle = '#2f9a4a'; x.beginPath(); x.arc(w * 0.16, h * 0.21, h * 0.13, 0, 7); x.fill(); x.font = `800 ${h * 0.17}px Archivo, Arial, sans-serif`; x.textBaseline = 'middle'; x.fillText('48V LITHIUM', w * 0.3, h * 0.22, w * 0.66); x.fillStyle = '#f3f4f4'; for (let i = 0; i < 4; i++) x.fillRect(w * 0.06, h * (0.63 + i * 0.09), w * (0.3 + 0.12 * (i % 2)), h * 0.03); x.fillStyle = '#f0c21a'; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(w * (0.62 + i * 0.12), h * 0.92); x.lineTo(w * (0.67 + i * 0.12), h * 0.74); x.lineTo(w * (0.72 + i * 0.12), h * 0.92); x.fill(); } }, root); o.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); o.position.set(-0.67, 0.4715, 0); } box(0.045, 0.035, 0.05, RED, root, -0.79, 0.487, -0.2, 0.005); tube([V(-0.77, 0.487, -0.2), V(-0.68, 0.495, -0.215), V(-0.56, 0.47, -0.21), V(-0.38, 0.4, -0.2), V(-0.2, 0.38, -0.12)], 0.006, RED, root);

// Two electric motors on their gearboxes, under and behind the control box
for (const s of [-1, 1]) { const z = s * 0.15; box(0.13, 0.25, 0.085, ALLOY, root, 0.79, 0.335, z, 0.008); for (const y of [0.24, 0.43]) for (const q of [-0.028, 0.028]) cyl(0.007, 0.012, S, root, 0.859, y, z + q, 6).rotation.set(0, 0, Math.PI / 2); box(0.016, 0.2, 0.06, STEEL, root, 0.858, 0.335, z, 0.003); cyl(0.05, 0.16, ALLOY, root, 0.72, 0.285, s * 0.23); cyl(0.022, 0.3, CHROME, root, 0.68, 0.285, s * 0.3);
  const m = new THREE.Group(); m.position.set(0.44, 0.415, z); m.rotation.z = Math.PI / 2; root.add(m); const ring = (r, d, M0, y, n = 40) => { const o = add(new THREE.CylinderGeometry(r, r, d, n), M0, m, 0, y, 0); return o; }; ring(0.06, 0.26, ALLOY, -0.02); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, o = box(0.005, 0.25, 0.014, ALLOY, m, 0.064 * Math.cos(a), -0.02, 0.064 * Math.sin(a), 0.001); o.rotation.y = -a + Math.PI / 2; } ring(0.07, 0.022, ALLOY, -0.155); ring(0.068, 0.085, TEAL, 0.145); ring(0.058, 0.02, TEAL, 0.192); { const o = cyl(0.016, 0.003, YEL, root, 0.3, 0.484, z, 20); o.rotation.x = 0; } box(0.07, 0.014, 0.04, YEL, root, 0.46, 0.492, z, 0.003);
  tube([V(0.43, 0.497, z), V(0.35, 0.512, z * 0.7), V(0.26, 0.5, z * 0.35), V(0.3, 0.505, 0), V(0.42, 0.5, z * 0.15), V(0.56, 0.47, z * 0.2)], 0.0065, WIRE, root); }
// The pump and oil tank that work the two tipping rams
box(0.24, 0.16, 0.17, BK, root, -0.25, 0.44, 0.07, 0.012); cyl(0.018, 0.014, RED, root, -0.19, 0.528, 0.11).rotation.x = 0; { const o = print(0.09, 0.06, (x, w, h) => { x.fillStyle = '#eef0f1'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0c21a'; x.fillRect(0, h * 0.6, w, h * 0.4); x.fillStyle = '#22262a'; for (let i = 0; i < 4; i++) x.fillRect(w * 0.08, h * (0.12 + i * 0.11), w * (0.5 + 0.2 * (i % 2)), h * 0.045); }, root); o.rotation.x = -Math.PI / 2; o.position.set(-0.28, 0.5215, 0.06); }
{ const turn = (o) => { o.rotation.set(0, 0, Math.PI / 2); return o; }; turn(cyl(0.055, 0.17, STEEL, root, -0.02, 0.43, 0.07)); turn(cyl(0.06, 0.03, ALLOY, root, -0.115, 0.43, 0.07)); turn(cyl(0.057, 0.02, K, root, 0.07, 0.43, 0.07)); turn(cyl(0.022, 0.08, STEEL, root, -0.02, 0.5, 0.07)); for (const x of [-0.05, 0.01]) cyl(0.009, 0.016, RED, root, x, 0.525, 0.07).rotation.x = 0; } hose([V(-0.11, 0.47, 0.03), V(-0.14, 0.5, -0.06), V(-0.28, 0.46, -0.08)], 0.01, root); hose([V(-0.11, 0.47, 0.03), V(0.02, 0.48, -0.06), V(0.2, 0.42, -0.08)], 0.01, root);

// ---- Control box: a green cover with sloping ends, switches and the emergency stop
{ const BX = 0.72, o = level(ext(poly([[-0.14, 0], [0.15, 0], [0.115, 0.31], [-0.14, 0.31]]), 0.72, P, root, 0, 0.005)); o.position.set(BX, 0.529, 0); for (const s of [-1, 1]) { // end flares
    const e = ext(poly([[-0.14, 0.0], [0.15, 0.0], [0.115, 0.31], [-0.14, 0.31]]), 0.006, P, root, 0, 0.001); e.position.set(BX, 0.529, s * 0.363); box(0.05, 0.03, 0.014, K, root, 0.62, 0.6, s * 0.368, 0.003); cyl(0.006, 0.02, S, root, 0.62, 0.6, s * 0.376, 10); }
  const f = new THREE.Group(); f.position.set(BX + 0.1505, 0.53, 0); f.rotation.z = Math.atan2(0.035, 0.31); root.add(f); const face = (x, y, z, r, d, m, n = 28) => { const c = cyl(r, d, m, f, x, y, z, n); c.rotation.set(0, 0, Math.PI / 2); return c; };
  for (const z of [-0.34, -0.17, 0, 0.17, 0.34]) face(0.003, 0.016, z, 0.008, 0.01, S, 6); for (const z of [-0.34, 0.34]) face(0.003, 0.16, z, 0.008, 0.01, S, 6);
  box(0.022, 0.05, 0.05, WHITE, f, 0.01, 0.215, 0.13, 0.004); box(0.012, 0.022, 0.016, BLUE, f, 0.025, 0.218, 0.13, 0.002); face(0.006, 0.14, 0.13, 0.026, 0.014, YEL); face(0.02, 0.14, 0.13, 0.013, 0.03, RED); face(0.04, 0.14, 0.13, 0.022, 0.02, RED); box(0.01, 0.032, 0.05, K, f, 0.004, 0.065, 0.13, 0.003); box(0.006, 0.02, 0.034, DARK, f, 0.009, 0.065, 0.13, 0.001);
}
// The remote rests on the box. At work, it's in someone's hands instead
if (!worked) { const r = createRemote(stage).group; r.position.set(0.715, 0.839, -0.15); r.rotation.y = 0.25; root.add(r); }
engrave(root, 0.2, 0.73, 0.7, 0.3665, { sides: [1, -1] });

// ---- The bed. It turns about the +z edge of the frame; that wall is hinged along the bottom
const BL = 1.3, BX0 = -0.1, HZ = 0.515, BH = 0.3, bed = new THREE.Group(); bed.position.set(BX0, FY + 0.045, HZ); root.add(bed); const W2 = 2 * HZ;
box(BL - 0.01, 0.014, W2 - 0.02, FLOOR, bed, 0, 0.035, -HZ, 0.003); for (const z of [-0.06, -W2 + 0.06]) box(BL, 0.045, 0.05, P, bed, 0, 0.006, z, 0.005); for (const x of [-0.56, -0.2, 0.2, 0.56]) box(0.05, 0.04, W2 - 0.14, P, bed, x, 0.008, -HZ, 0.005); for (let i = 0; i < 15; i++) for (const z of [-0.1, -W2 + 0.1]) bolt(bed, -0.58 + i * 0.083, 0.045, z, 0.006, 0.006).rotation.x = 0;
// One pressed wall: two long ribs stand out of it, inside and out. It is drawn along x with its foot at y = 0
const RIB = [[0, 0], [0, 0.045], [0.012, 0.06], [0.012, 0.115], [0, 0.13], [0, 0.165], [0.012, 0.18], [0.012, 0.235], [0, 0.25], [0, BH - 0.03]], wall = (len, p) => { const g = new THREE.Group(); p.add(g); const o = ext(poly([...RIB, ...RIB.map(([x, y]) => [x - 0.007, y]).reverse()]), len - 0.06, P, g, 0, 0.0015); o.rotation.y = -Math.PI / 2; crisp(o);
  for (const s of [-1, 1]) box(0.034, BH, 0.034, P, g, s * (len / 2 - 0.017), BH / 2, 0, 0.005); box(len, 0.034, 0.034, P, g, 0, BH - 0.017, 0, 0.005); box(len, 0.03, 0.034, P, g, 0, 0.015, 0, 0.005);
  for (const s of [-1, 1]) { const x = s * (len / 2 - 0.2); cyl(0.011, 0.09, P, g, x, 0.0, 0.022, 20).rotation.set(0, 0, Math.PI / 2); box(0.09, 0.045, 0.006, P, g, x, 0.022, 0.0195, 0.002); cyl(0.006, 0.11, S, g, x, 0.0, 0.022, 10).rotation.set(0, 0, Math.PI / 2); } return g; };
const flap = new THREE.Group(); flap.position.set(0, 0.012, 0); bed.add(flap); { const g = wall(BL, flap); g.position.z = -0.018; }
{ const g = wall(BL, bed); g.rotation.y = Math.PI; g.position.set(0, 0.012, -W2 + 0.018); } for (const s of [-1, 1]) { const g = wall(W2 - 0.074, bed); g.rotation.y = s * Math.PI / 2; g.position.set(s * (BL / 2 - 0.018), 0.012, -HZ); }
// corner caps and the loop latches
for (const s of [-1, 1]) { box(0.042, 0.03, 0.05, CAP, bed, s * (BL / 2 - 0.017), BH + 0.004, -W2 + 0.05, 0.004); box(0.042, 0.03, 0.036, CAP, bed, s * (BL / 2 - 0.017), BH + 0.004, -0.053, 0.004); box(0.04, 0.03, 0.038, CAP, flap, s * (BL / 2 - 0.017), BH - 0.008, -0.018, 0.004);
  for (const [z, q] of [[-0.05, 1], [-W2 + 0.05, -1]]) { const x = s * (BL / 2 + 0.006); box(0.012, 0.06, 0.028, P, bed, x, BH - 0.05, z, 0.003); tube([V(x + s * 0.012, BH - 0.03, z - 0.012), V(x + s * 0.02, BH - 0.1, z - 0.012), V(x + s * 0.022, BH - 0.115, z), V(x + s * 0.02, BH - 0.1, z + 0.012), V(x + s * 0.012, BH - 0.03, z + 0.012)], 0.0045, P, bed); cyl(0.006, 0.04, S, bed, x + s * 0.012, BH - 0.03, z, 10); } }
// lugs under the bed for the rams, and the hinges on the frame
for (const x of [-0.36, 0.3]) for (const q of [-0.03, 0.03]) ext(poly([[-0.03, 0.02], [0.03, 0.02], [0.018, -0.045], [-0.018, -0.045]]), 0.01, P, bed, 0, 0.002).position.set(x + q, 0, -0.56), bed.children.at(-1).rotation.y = Math.PI / 2; for (const x of [-0.45, 0, 0.45]) { cyl(0.014, 0.12, IRON, bed, x, 0, 0, 20).rotation.set(0, 0, Math.PI / 2); box(0.1, 0.028, 0.1, BK, root, BX0 + x, FY + 0.028, HZ - 0.06, 0.004); }
// Two red rams
const rams = [-0.36, 0.3].map((x) => { const g = new THREE.Group(); root.add(g); const mk = (r, h, m, y) => { const o = add(new THREE.CylinderGeometry(r, r, h, 32), m, g, 0, y, 0); return o; }; mk(0.032, 0.17, RED, 0.095); mk(0.036, 0.018, RED, 0.178); const rod = mk(0.017, 1, CHROME, 0.5), eye = new THREE.Group(); g.add(eye); add(new THREE.CylinderGeometry(0.022, 0.026, 0.04, 24), RED, eye, 0, -0.03, 0); const e = add(new THREE.CylinderGeometry(0.026, 0.026, 0.036, 24), RED, eye); e.rotation.z = Math.PI / 2; const pin = add(new THREE.CylinderGeometry(0.011, 0.011, 0.1, 18), CHROME, eye); pin.rotation.z = Math.PI / 2; const foot = add(new THREE.CylinderGeometry(0.024, 0.024, 0.05, 24), RED, g); foot.rotation.z = Math.PI / 2; for (const q of [-0.036, 0.036]) box(0.01, 0.08, 0.06, BK, root, BX0 + x + q, 0.35, -0.06, 0.003); return { g, x, rod, eye }; });

// ---- Movement. drop: the side, 0 shut to 1 hanging. tip: the bed, 0 flat to 1 right up
const UP = V(0, 1, 0), pose = ({ drop = 0, tip = 0 }) => { const a = rad(TIP * tip), open = Math.max(drop, Math.min(1, tip * 4)); bed.rotation.x = a; flap.rotation.x = Math.PI * open - a * Math.min(1, open);
  root.updateWorldMatrix(true, true); for (const { g, x, rod, eye } of rams) { const p = V(BX0 + x, 0.36, -0.06), q = root.worldToLocal(bed.localToWorld(V(x, -0.03, -0.56))), d = q.sub(p), n = d.length(); g.position.copy(p); g.quaternion.setFromUnitVectors(UP, d.normalize()); rod.scale.y = Math.max(0.01, n - 0.05); rod.position.y = (n - 0.05) / 2 + 0.02; eye.position.y = n; } };
roll(0); pose({});
const moving = { channels: ['drop', 'tip'], pose, work: [{ drop: 1 }, { tip: 1 }, { tip: 0 }, { drop: 0 }] };
const rig = { root, pose, roll, view: { ground, scene, render, keep: [root], follow: root, moving } };
if (!worked) return rig;

// ---- At work: a bed of soil, tipped into a heap beside it
// Someone works it by remote, standing well clear on the side it doesn't tip to
const person = createPerson(stage, ground), STAND = [1.42, -1.5]; person.group.position.set(STAND[0], 0, STAND[1]);
const FACE = Math.PI - 0.62; person.group.rotation.y = FACE; const watch = (x, drive, side, tip) => { const to = -Math.atan2(-STAND[1], x - STAND[0]) - FACE; person.pose({ look: clamp(Math.atan2(Math.sin(to), Math.cos(to)), -0.9, 0.9), nod: 0.24, left: [drive, side], right: [drive || tip, 0] }); };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), NX = 60, NZ = 44, L2 = BL - 0.08, D2 = W2 - 0.08, sg = new THREE.PlaneGeometry(1, 1, NX, NZ), sp = sg.attributes.position, su = sg.attributes.uv, soil = add(sg, DIRT, bed), BITS = 150, bits = crumbs(BITS, bed), grid = []; DIRT.side = THREE.DoubleSide;
for (let i = 0; i < sp.count; i++) { const u = sp.getX(i) + 0.5, v = 0.5 - sp.getY(i), x = (u - 0.5) * L2, z = -0.04 - (1 - v) * D2; grid.push([u, v, x, z]); su.setXY(i, x * 1.2, z * 1.2); }
const top = (u, v, gone, open) => { const face = clamp((1 - v) * (60 - 56.4 * open)), lean = face * face * (3 - 2 * face); // with the side down, the soil slumps to a slope
  const e = Math.min(1, Math.min(u, 1 - u) * 7), w = Math.min(1, Math.min(v, 1 - v) * 7), k = Math.min(e, w), full = 0.2 + 0.11 * Math.sqrt(Math.max(0, k)) * (0.75 + 0.5 * fbm(u * 6 + 3, v * 5)); const slide = clamp(1 - gone * 1.15 * (1.5 - v * 0.55)); return 0.044 + full * slide * (v > 0.5 ? lean : 1); }; // the high side empties first
let had = ''; const setSoil = (gone, open) => { const now = gone + ' ' + open; soil.visible = bits.visible = gone < 0.995; if (!soil.visible || now === had) return; had = now; grid.forEach(([u, v, x, z], i) => sp.setXYZ(i, x, top(u, v, gone, open), z)); sp.needsUpdate = true; sg.computeVertexNormals(); for (let i = 0; i < BITS; i++) { const u = 0.04 + 0.92 * hash(i, 1), v = 0.04 + 0.92 * hash(i, 2), y = top(u, v, gone, open), size = 0.005 + 0.02 * hash(i, 3) ** 3; put(bits, i, (u - 0.5) * L2, y + size * 0.3, -0.04 - (1 - v) * D2, y < 0.06 ? 0 : size); } bits.instanceMatrix.needsUpdate = true; };
const HZ0 = 1.18, heap = heapOf({ parent: ground, x: BX0, z: HZ0, seed: 5, count: 420, rx: 0.86, rz: 0.6, h: 0.4, grain: 0.7 });
const FALL = 760, falling = crumbs(FALL, ground), START = 0.4, END = 0.56, drops = Array.from({ length: FALL }, (_, i) => ({ s: START + (END - START) * (hash(i, 41) + hash(i, 46)) / 2, x: BX0 + 1.14 * (hash(i, 42) - 0.5), v: 0.7 + 0.6 * hash(i, 44), w: -0.3 - 0.4 * hash(i, 47), size: 0.006 + 0.03 * hash(i, 45) ** 2.8 })), ROLL = 110, rolling = crumbs(ROLL, ground);
const AWAY = -1.9, tipAt = (t) => ease(t, 0.33, 0.47) - ease(t, 0.62, 0.74), dropAt = (t) => ease(t, 0.23, 0.31) - ease(t, 0.76, 0.83), goneAt = (t) => ease(t, START - 0.01, END), xAt = (t) => AWAY * (1 - ease(t, 0.01, 0.2)) - AWAY * 1.0 * ease(t, 0.85, 0.995);
const grown = (t) => 0.001 + 0.999 * ease(t, START + 0.015, END + 0.03) ** 0.6;
const cam = new THREE.PerspectiveCamera(22, 4 / 3, 0.1, 100); cam.position.set(4, 3, 9); cam.lookAt(0, 0.5, 0);
const draw = (t) => { t = clamp(t, 0, 0.9999); const x = xAt(t); root.position.set(x, 0, 0); root.rotation.z = -0.006 * jolt(t, 0.2, SECONDS, 8); roll(x); pose({ drop: dropAt(t), tip: tipAt(t) }); setSoil(goneAt(t), ease(t, 0.235, 0.31)); watch(x, clamp((xAt(t + 0.004) - xAt(t - 0.004)) * 30, -1, 1), 0, clamp((tipAt(t + 0.004) - tipAt(t - 0.004)) * 25, -1, 1)); const k = grown(t); heap.group.visible = k > 0.01; heap.group.scale.set(0.5 + 0.5 * k, k, 0.5 + 0.5 * k);
  scene.updateMatrixWorld(true); drops.forEach((d, i) => { const age = (t - d.s) * SECONDS; let size = 0, y = 0, z = 0; if (age > 0 && age < 0.9) { const a = rad(TIP * tipAt(d.s)), y0 = FY + 0.045 + 0.07 * Math.cos(a); z = HZ + 0.07 * Math.sin(a) + d.v * age * 0.8; y = y0 + d.w * age - 4.6 * age * age; if (y > heap.height(d.x - BX0, z - HZ0) * k) size = d.size; } put(falling, i, d.x, y, z, size, age * 5); }); falling.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < ROLL; i++) { const u = (t - START - 0.04 - 0.11 * hash(i, 51)) * SECONDS / (0.6 + 0.7 * hash(i, 52)), a = hash(i, 53) * 3.6 - 0.2, q = 0.2 + (0.5 + 0.55 * hash(i, 54)) * (1 - (1 - clamp(u)) ** 2), hx = 0.86 * q * Math.cos(a), hz = 0.6 * q * Math.sin(a), size = (0.004 + 0.014 * hash(i, 55) ** 3) * (u > 0 ? 1 : 0); put(rolling, i, BX0 + hx, Math.max(0, heap.height(hx, hz)) * k + size * 0.5, HZ0 + hz, size, q * 14); } rolling.instanceMatrix.needsUpdate = true;
  shoot(cam); };
// Turns on the spot: one track runs forward and the other back
const spin = (u) => { draw(0); root.position.x = 0; heap.group.visible = false; const a = -2 * Math.PI * u; root.rotation.set(0, a, 0); roll([-a * TZ, a * TZ]); watch(0, 0.5 * Math.sin(Math.PI * u) ** 0.5, Math.sin(Math.PI * u) ** 0.5, 0); scene.updateMatrixWorld(true); shoot(cam); };
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); sun.shadow.camera.updateProjectionMatrix();
real({ scene, frame: root, clean: true });
return { ...rig, person, draw: (t) => { root.rotation.set(0, 0, 0); draw(t); }, spin };
}
export const createTipper = (canvas) => { const rig = createPlatform(canvas); return turntable({ ...rig.view, face: 0 }); };
