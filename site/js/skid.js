// The Rippa skid steers, modelled from Rippa's pictures and published sizes. They share tracks, arms, bucket and the working cycle; each has its own body.
// Every one is drawn about 2.4 units long, whatever its real size, so they can all do the same job. `k` is how many metres one unit stands for.
import * as THREE from 'three';
import { turntable } from './turn.js';
import { real } from './real.js';
import { outdoors } from './sky.js';
import { createStage } from './machine-kit.js';
import { details, badged, engrave, danger, tag, plate, words } from './labels.js';

const SECONDS = 11; // for one load
function skid(canvas, worked, o) {
const { scene, sun, render, mat, S, G, DIRT, LAMP, AMBER, GLASS, SEAT, V, add, poly, ext, box, cyl, tube, hash, fbm, crumbs, put, ram, aim, at, rad, floor, patch, noise, ease, heapOf, exhaust, dust, prints, jolt, muddy } = createStage(canvas);
const { onSide, print, hose } = details({ mat, add, tube });
Object.assign(sun.shadow.camera, { left: -2.6, right: 3, top: 2.6, bottom: -2.6 }); sun.shadow.normalBias = 0.006; sun.shadow.camera.updateProjectionMatrix();
const P = mat('#0b69c4', 0.42, { clearcoat: 0.4, clearcoatRoughness: 0.1, specularIntensity: 0.4 }), BL = mat('#424950', 0.46, { metalness: 0.35 }), K = mat('#1c2024', 0.6), HOSE = mat('#17191c', 0.75),
  RED = mat('#d3301f', 0.35), LED = mat('#eef3f7', 0.2), RUB = mat('#202225', 0.95), DARK = mat('#0c0e10', 0.9, { side: THREE.DoubleSide }), ARM = o.blueArms ? P : BL, BK = o.blueArms ? P : mat('#22272c', 0.4, { clearcoat: 0.5, clearcoatRoughness: 0.25 });
const { TZ, TW, AX, AY } = o, HW = TZ - TW / 2 - 0.035, AZ = o.AZ ?? HW + 0.075, cabbed = !!o.cab;
const ground = new THREE.Group(); scene.add(ground); ground.rotation.y = rad(-30);
const root = new THREE.Group(); ground.add(root);
floor(); patch(root, 0, -0.003, 0, 2.1, 2 * TZ + 0.6, 0.5, 0.4);
const shoot = worked ? outdoors({ render, scene, size: 2.6, mid: [0.7, 0.9, 0] }) : render;
const dot = (r, x, y, z, m = S, d = 0.008) => cyl(r, d, m, root, x, y, z, 18);
const slot = (w, h, x, y, z, a = 0, m = DARK, p = root) => { const q = box(w, h, 0.003, m, p, x, y, z, 0.0005); q.rotation.z = a; q.castShadow = false; return q; };

// ---- Tracks, or wheels
let roll;
if (o.wheels) {
  const R = 0.245, all = [];
  for (const s of [-1, 1]) for (const x of [0.4, -0.33]) { const w = new THREE.Group(); w.position.set(x, R, s * TZ); root.add(w); all.push([w, s]);
    const tyre = new THREE.LatheGeometry([[0.125, -0.5], [0.19, -0.5], [0.222, -0.4], [0.228, 0], [0.222, 0.4], [0.19, 0.5], [0.125, 0.5]].map(([r, z]) => new THREE.Vector2(r, z * TW)), 48).rotateX(Math.PI / 2); add(tyre, RUB, w);
    for (let i = 0; i < 18; i++) for (const k of [-1, 1]) { const a = (i + (k > 0 ? 0.5 : 0)) * Math.PI / 9, b = box(0.036, 0.034, TW * 0.5, RUB, w, 0.229 * Math.cos(a), 0.229 * Math.sin(a), k * TW * 0.25, 0.006); b.rotation.z = a + Math.PI / 2; b.rotation.order = 'ZYX'; b.rotation.y = k * 0.3; }
    for (const k of [-1, 1]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; cyl(0.014, 0.004, DARK, w, 0.166 * Math.cos(a), 0.166 * Math.sin(a), k * (TW * 0.5 + 0.001), 16); }
    cyl(0.126, TW * 0.8, K, w, 0, 0); cyl(0.105, TW * 0.84, mat('#15181b', 0.5), w, 0, 0); cyl(0.056, TW + 0.005, G, w, 0, 0); cyl(0.03, TW + 0.02, S, w, 0, 0, 0, 24);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; cyl(0.008, TW * 0.9, S, w, 0.08 * Math.cos(a), 0.08 * Math.sin(a), 0, 6); }
    if (worked) muddy(w, RUB, 0.45); }
  roll = (d, h) => all.forEach(([w, s]) => { w.rotation.z = -(d + s * TZ * h) / R; });
} else {
  const WHEELS = o.oval ? [[0.46, 0.25, 0.212], [-0.4, 0.25, 0.212]] : [[0.56, 0.165, 0.14], [-0.6, 0.14, 0.115], [-0.49, 0.42, 0.13]];
  const outline = (grow) => { const pts = WHEELS.flatMap(([x, y, r]) => Array.from({ length: 72 }, (_, i) => [x + (r + grow) * Math.cos(i * Math.PI / 36), y + (r + grow) * Math.sin(i * Math.PI / 36)])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = (list) => { const h = []; for (const p of list) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
    return [...half(pts), ...half(pts.reverse())]; };
  const belt = outline(0.012), lens = belt.map((p, i) => { const q = belt[(i + 1) % belt.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), around = lens.reduce((a, b) => a + b, 0);
  const onBelt = (d) => { d = ((d % around) + around) % around; let i = 0; while (d > lens[i]) d -= lens[i++]; const p = belt[i], q = belt[(i + 1) % belt.length], u = d / lens[i]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[1] - p[1], q[0] - p[0])]; };
  const N = 68, place = (b, d) => { const [x, y, q] = onBelt(d); b.position.x = x + 0.012 * Math.sin(q); b.position.y = y - 0.012 * Math.cos(q); b.rotation.z = q; };
  const sides = [-1, 1].map((s) => { const lugs = [], t = new THREE.Group(); t.position.z = s * TZ; root.add(t);
    const b = poly(belt); b.holes.push(poly(outline(-0.03))); ext(b, TW, RUB, t, 0, 0.006);
    for (let i = 0; i < N; i++) { const l = box(0.052, 0.034, TW * 0.54, RUB, t, 0, 0, (i % 2 ? 1 : -1) * TW * 0.235, 0.006); lugs.push([l, i * around / N]); place(l, i * around / N); }
    const drive = new THREE.Group(), [dx, dy, dr] = o.oval ? WHEELS[1] : WHEELS[2], f = TW - 0.05, FR = o.darkFrame ? BL : P; drive.position.set(dx, dy, 0); t.add(drive);
    cyl(dr - 0.01, f - 0.03, K, drive, 0, 0); cyl(0.05, f + 0.01, G, drive, 0, 0); for (let i = 0; i < 6; i++) cyl(0.017, f - 0.022, G, drive, dr * 0.66 * Math.cos(i * Math.PI / 3), dr * 0.66 * Math.sin(i * Math.PI / 3), 0, 16);
    const arrow = (x, y, k) => { const z = s * (f / 2 + 0.003); ext(poly([[-0.09, -0.03], [-0.06, 0], [-0.09, 0.03], [-0.06, 0.03], [-0.035, 0.012], [0.03, 0.012], [0.03, 0.036], [0.09, 0], [0.03, -0.036], [0.03, -0.012], [-0.035, -0.012], [-0.06, -0.03]].map(([a, c]) => [x + a * k, y + c * k])), 0.004, RED, t, z, 0); };
    if (o.oval) { ext(poly([[0.46, 0.085], [0.6, 0.11, 0.62, 0.25], [0.6, 0.39, 0.46, 0.415], [-0.4, 0.415], [-0.54, 0.39, -0.56, 0.25], [-0.54, 0.11, -0.4, 0.085]]), f, FR, t, 0, 0.01); const z = s * (f / 2 + 0.001);
      for (const c of [-0.4, 0.44]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; slot(0.055, 0.014, c + 0.09 * Math.cos(a), 0.25 + 0.09 * Math.sin(a), z, c < 0 ? a : a + Math.PI / 2, DARK, t); }
      arrow(0.02, 0.325, 0.9); for (const x of [-0.1, 0.1]) cyl(0.014, f + 0.02, S, t, x, 0.115, 0, 6);
    } else { ext(poly([[0.6, 0.095], [0.64, 0.19], [0.5, 0.262], [-0.22, 0.425], [-0.3, 0.44, -0.33, 0.37], [-0.35, 0.25, -0.5, 0.235], [-0.63, 0.215], [-0.64, 0.1], [-0.5, 0.072], [0.5, 0.072]]), f, FR, t, 0, 0.008); arrow(0.4, 0.2, 0.85);
      for (const x of [-0.6, 0.57]) cyl(0.014, f + 0.014, S, t, x, 0.15, 0, 6); }
    for (const x of [-0.5, -0.25, 0.0, 0.25, 0.46]) { cyl(0.05, f - 0.005, K, t, x, 0.09); cyl(0.013, f + 0.016, S, t, x, 0.108, 0, 6); }
    const face = s * (f / 2 + 0.003);
    for (const [x, y] of o.oval ? [[-0.62, 0.25], [0.66, 0.25]] : [[-0.56, 0.19], [0.54, 0.215]]) { const g = add(new THREE.TorusGeometry(0.02, 0.006, 10, 22), S, t, x * 0.97, y, face); g.rotation.y = 0.35; }
    if (!o.oval) { for (const [x, y] of [[-0.24, 0.39], [0.06, 0.28], [0.3, 0.255]]) cyl(0.009, f + 0.01, S, t, x, y, 0, 6); }
    for (let i = 0; i < 6; i++) cyl(0.008, f + 0.016, S, drive, 0.032 * Math.cos(i * Math.PI / 3), 0.032 * Math.sin(i * Math.PI / 3), 0, 6);
    if (worked) muddy(t, RUB, 0.52); return { lugs, drive, s, dr }; });
  roll = (d0, h) => sides.forEach(({ lugs, drive, s, dr }) => { const d = d0 + s * TZ * h; drive.rotation.z = -d / dr; lugs.forEach(([l, a]) => place(l, a - d)); });
}
box(1.0, 0.14, 2 * (TZ - TW / 2 + 0.03), K, root, -0.02, 0.26);

// ---- Body
// A part lying on a sloped face: u runs up the slope, z across
const facing = (x1, y1, x2, y2) => { const g = new THREE.Group(); g.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); g.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI; root.add(g); return g; };
const vents = (x, y, n, z, w = 0.02, h = 0.11, gap = 0.045, fall = 0) => { for (const s of [-1, 1]) for (let i = 0; i < n; i++) slot(w, h - i * fall, x + i * gap, y - i * fall * 0.5, s * z); };
const lampBar = (x, y, z, w = 0.1) => { const g = new THREE.Group(); g.position.set(x, y, z); root.add(g); box(0.035, 0.045, w, K, g, 0, 0, 0, 0.008); box(0.008, 0.03, w - 0.016, LAMP, g, 0.019, 0, 0, 0.002); return g; };
const body = { HW, AZ, P, BL, K, RED, LED, RUB, DARK, HOSE, dot, slot, facing, vents, lampBar, rad, root, box, ext, poly, cyl, tube, V, S, G, LAMP, AMBER, GLASS, SEAT, add, mat, print, onSide, hose, AX, AY, TZ, TW };
o.build(body); finish(body, o);

// ---- Lift arms. Drawn lowered, relative to the rear pivot. The tip always ends up in the same place, just ahead of the machine
const TIP = [0.86 - AX, 0.19 - AY], sx = TIP[0] / 1.3, sy = TIP[1] / -0.83, q = (pts) => poly(pts.map((p) => p.map((n, i) => n * (i % 2 ? sy : sx))));
const warn = (x, w, h) => { const u = w / 3; x.fillStyle = '#f0c800'; x.fillRect(0, 0, 2 * u, h); x.fillStyle = '#f2f3f3'; x.fillRect(2 * u, 0, u, h); x.strokeStyle = x.fillStyle = '#14171a'; x.lineWidth = h * 0.06; for (const c of [0.45, 1.5]) { x.beginPath(); x.moveTo(u * c, h * 0.16); x.lineTo(u * c + h * 0.4, h * 0.84); x.lineTo(u * c - h * 0.4, h * 0.84); x.closePath(); x.stroke(); x.fillRect(u * c - h * 0.04, h * 0.42, h * 0.08, h * 0.28); } x.strokeRect(2.1 * u, h * 0.1, 0.8 * u, h * 0.8); for (const [y, l] of [[0.28, 0.6], [0.48, 0.45], [0.68, 0.55]]) x.fillRect(2.2 * u, h * y, l * u, h * 0.08); };
const arms = new THREE.Group(); arms.position.set(AX, AY, 0); root.add(arms);
const RAMAT = [0.595 * sx, -0.275 * sy], RAMFOOT = [AX - 0.06, o.foot ?? 0.635];
for (const s of [-1, 1]) {
  ext(q(cabbed ? [[-0.05, -0.05], [-0.06, 0.04], [0, 0.085], [0.9, 0.0], [1.1, -0.02, 1.16, -0.2], [1.355, -0.8], [1.345, -0.885], [1.235, -0.875], [1.08, -0.42], [1.02, -0.2, 0.86, -0.19], [0.03, -0.085]] : [[-0.06, -0.05], [-0.075, 0.03], [0, 0.085], [0.84, -0.075], [1.12, -0.14, 1.21, -0.38], [1.355, -0.8], [1.345, -0.885], [1.255, -0.875], [1.09, -0.44], [1.03, -0.27, 0.85, -0.235], [0.03, -0.085]]), 0.05, ARM, arms, s * AZ, 0.008);
  ext(q(cabbed ? [[0.52, -0.1], [0.68, -0.12], [0.64, -0.33], [0.55, -0.32]] : [[0.52, -0.16], [0.68, -0.19], [0.64, -0.33], [0.55, -0.32]]), 0.07, ARM, arms, s * AZ, 0.006);
  if (o.knuckle) ext(poly([[-0.1, -0.16], [-0.11, 0.1], [-0.03, 0.15], [0.06, 0.12], [0.2, -0.02], [0.14, -0.14]]), 0.056, ARM, arms, s * AZ, 0.008);
  for (const [x, y, r] of [[0, 0, 0.05], [...RAMAT, 0.032], [...TIP, 0.036]]) { cyl(r, 0.085, G, arms, x, y, s * AZ); cyl(r * 0.55, 0.095, S, arms, x, y, s * AZ, 20); }
  onSide(print(cabbed ? 0.42 : 0.38, cabbed ? 0.08 : 0.072, badged(o.name, s), arms), ...(cabbed ? [0.38 * sx, -0.022 * sy]  : o.label ?? [0.37 * sx, -0.076 * sy]), AZ + 0.0262, s).rotation.z = s * (cabbed ? -0.11 : -0.2) * sy / sx;
  ext(q(cabbed ? [[0.92, -0.04], [1.08, -0.06, 1.13, -0.22], [1.26, -0.56], [1.19, -0.56], [1.08, -0.36], [1.01, -0.17, 0.92, -0.15]] : [[0.92, -0.12], [1.1, -0.17, 1.17, -0.39], [1.27, -0.64], [1.21, -0.64], [1.11, -0.41], [1.03, -0.26, 0.92, -0.21]]), 0.057, ARM, arms, s * AZ, 0.003); // stiffening plate
  onSide(print(0.056, 0.066, danger, arms), (cabbed ? 1.135 : 1.165) * sx, (cabbed ? -0.36 : -0.45) * sy, AZ + 0.0297, s);
  if (o.name !== 'RS03 ECO') onSide(print(0.2, 0.044, warn, arms), (cabbed ? 0.8 : 0.79) * sx, (cabbed ? -0.072 : -0.146) * sy, AZ + 0.0262, s).rotation.z = s * (cabbed ? -0.1 : -0.2) * sy / sx;
  for (const [x, y] of cabbed ? [[0.06, 0.03], [0.96, -0.1], [1.22, -0.68]] : [[0.1, 0.02], [0.97, -0.17], [1.26, -0.72]]) cyl(0.009, 0.064, S, arms, x * sx, y * sy, s * AZ, 6);
  for (const j of o.lines ? [-0.014, 0, 0.014] : []) tube((cabbed ? [[0.12, 0.094], [0.45, 0.06], [0.9, 0.02], [1.04, -0.01]] : [[0.03, 0.1], [0.2, 0.062], [0.45, 0.018], [0.8, -0.05]]).map(([x, y]) => V(x * sx, y * sy, s * AZ + j)).concat(cabbed ? [] : [V(0.9 * sx, -0.05 * sy, s * (AZ - 0.08) + j)]), 0.0055, S, arms);
}
let HX, HY, barrel;
if (cabbed) { // the bucket is worked by a ram on each side, so nothing crosses in front of the door
  HX = 1.115 * sx; HY = -0.16 * sy; barrel = 0.36; cyl(0.035, AZ * 2, ARM, arms, 1.24 * sx, -0.68 * sy); for (const s of [-1, 1]) { cyl(0.018, 0.09, S, arms, HX, HY, s * (AZ - 0.055), 18); ext(poly([[HX - 0.05, HY - 0.07], [HX + 0.03, HY - 0.05], [HX + 0.03, HY + 0.03], [HX - 0.05, HY + 0.02]]), 0.02, ARM, arms, s * (AZ - 0.095), 0.004); }
} else { HX = 1.0 * sx; HY = 0.03; barrel = 0.46; cyl(0.045, AZ * 2, ARM, arms, 0.95 * sx, -0.2 * sy); box(0.14, 0.05, AZ * 2, ARM, arms, 0.82 * sx, -0.145 * sy, 0).rotation.z = -0.2;
  for (const z of [-0.05, 0.05]) ext(q([[0.87, -0.2], [1.02, -0.22], [1.045, 0.01], [1.03, 0.07], [0.97, 0.07], [0.94, 0.0]]), 0.025, ARM, arms, z, 0.005); cyl(0.022, 0.15, S, arms, HX, HY, 0, 20);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = s * (0.13 + i * 0.05), c = cyl(0.018, 0.07, o.steelTaps ? S : RED, arms, 0.94 * sx, -0.1 * sy, z, 18); c.rotation.set(0, 0, Math.PI / 2 - 0.3); const e = cyl(0.013, 0.07, S, arms, 0.94 * sx - 0.062, -0.1 * sy + 0.02, z, 14); e.rotation.set(0, 0, Math.PI / 2 - 0.3); }
  for (const s of [-1, 1]) for (const j of [0, 0.03]) hose([V(0.97 * sx, -0.11 * sy, s * (0.15 + j)), V(1.05 * sx, -0.1 * sy, s * (0.15 + j)), V(1.1 * sx, -0.22 * sy, s * (0.13 + j)), V(1.05 * sx, -0.36 * sy, s * (0.1 + j)), V(0.96 * sx, -0.3 * sy, s * (0.08 + j))], 0.0095, arms); }

const WEAR = mat('#5c646c', 0.42, { metalness: 0.6 });
// ---- Bucket, level, with its pivot at the origin
const bucket = new THREE.Group(); bucket.position.set(...TIP, 0); arms.add(bucket);
const BW = o.bw, LIP = 0.62, floorY = -0.17;
ext(poly([[0.05, 0.27], [0.12, 0.31], [0.13, 0.295], [0.075, 0.255], [0.075, -0.09], [0.13, -0.145], [LIP, floorY + 0.012], [LIP, floorY], [0.11, floorY], [0.05, -0.11]]), BW, BK, bucket, 0, 0.003);
for (const s of [-1, 1]) ext(poly([[0.05, 0.27], [0.12, 0.31], [0.2, 0.28], [LIP - 0.02, -0.1], [LIP, floorY], [0.11, floorY], [0.05, -0.11]]), 0.016, BK, bucket, s * (BW / 2 - 0.008), 0.003);
box(0.13, 0.016, BW, WEAR, bucket, LIP - 0.055, floorY + 0.004, 0, 0.004);
ext(poly([[0.05, 0.2], [0.05, -0.1], [0.01, -0.1], [-0.01, 0.17], [0.01, 0.2]]), 0.62, BK, bucket, 0, 0.006); // mounting plate
for (const s of [-1, 1]) ext(poly([[0.05, 0.09], [0.05, -0.08], [-0.03, -0.045], [-0.045, 0.01], [-0.02, 0.05]]), 0.03, BK, bucket, s * 0.325, 0.005);
for (const z of [-0.05, 0.05]) ext(poly([[0.05, 0.24], [0.05, 0.1], [-0.04, 0.15], [-0.05, 0.2], [-0.02, 0.235]]), 0.022, BK, bucket, z, 0.004);
for (let i = 0; i < 8; i++) cyl(0.011, 0.006, S, bucket, LIP - 0.085, floorY + 0.0145, (i - 3.5) * BW / 8.6, 6).rotation.x = 0;
for (const s of [-1, 1]) { ext(poly([[0.16, floorY + 0.005], [LIP - 0.01, floorY + 0.005], [LIP - 0.01, floorY + 0.045], [0.16, floorY + 0.045]]), 0.01, WEAR, bucket, s * (BW / 2 + 0.003), 0.002); for (const z of [0.36, 0.46]) if (z * 2 < BW - 0.06) ext(poly([[0.055, 0.25], [0.055, -0.09], [0.025, -0.07], [0.03, 0.22]]), 0.018, BK, bucket, s * z, 0.003); }
cyl(0.012, BW - 0.01, BK, bucket, 0.122, 0.303, 0, 14);
const TX = -0.015, TY = 0.19; cyl(0.019, 0.14, S, bucket, TX, TY, 0, 18);
// The load: a sheet of soil over the bucket floor. It keeps itself roughly level, and empties from the back towards the lip
const NX = 34, NZ = 64, X1 = 0.082, X2 = LIP - 0.004, ZE = BW / 2 - 0.018, inside = floorY + 0.012, lg = new THREE.PlaneGeometry(1, 1, NZ, NX), lp = lg.attributes.position, luv = lg.attributes.uv;
const load = add(lg, DIRT, bucket), LOADED = 150, bits = crumbs(LOADED, bucket), lumps = new Float32Array(lp.count);
for (let i = 0; i < lp.count; i++) { const x = X1 + (X2 - X1) * (0.5 - lp.getY(i)), z = -ZE * 2 * lp.getX(i); lp.setXYZ(i, x, inside, z); luv.setXY(i, x * 1.3, z * 1.3); lumps[i] = fbm(x * 9 + 5, z * 9 + 5) - 0.47; }
const bitAt = Array.from({ length: LOADED }, (_, i) => [X1 + 0.03 + (X2 - X1 - 0.05) * hash(i, 31), ZE * 0.96 * (2 * hash(i, 33) - 1), 0.005 + 0.016 * hash(i, 32) ** 3]);
const depth = (x, z, lump, fill, tiltBy, gone) => {
  const bow = 1 - Math.pow(Math.abs(z / ZE), 3), back = X1 + (X2 - X1 + 0.16) * gone - 0.16; // soil behind this line has gone
  let d = (0.15 + 0.075 * bow + 0.16 * lump - (x - 0.33) * Math.tan(tiltBy) * 0.72) * fill * (1 - 0.45 * gone);
  d = Math.min(d, (X2 - x) * (1.1 + 3 * gone) + 0.012 + 0.05 * gone); // slopes down to the lip
  if (gone > 0) { const u = Math.min(1, Math.max(0, (x - back + 0.25 * lump) / 0.16)); d *= u * u * (3 - 2 * u); }
  return Math.max(0, d); };
const setLoad = (fill, tiltBy, gone) => {
  load.visible = bits.visible = fill > 0.02 && gone < 0.999; if (!load.visible) return;
  for (let i = 0; i < lp.count; i++) { const d = depth(lp.getX(i), lp.getZ(i), lumps[i], fill, tiltBy, gone); lp.setY(i, inside - 0.005 + d); }
  lp.needsUpdate = true; lg.computeVertexNormals();
  bitAt.forEach(([x, z, size], i) => { const d = depth(x, z, 0, fill, tiltBy, gone); put(bits, i, x, inside + d, z, d > 0.02 ? size : 0); }); bits.instanceMatrix.needsUpdate = true;
};


// ---- Rams and hoses
const lift = [ram(0.034), ram(0.034)], tilt = cabbed ? [ram(0.028), ram(0.028)] : [ram(0.04)], tz = cabbed ? [-(AZ - 0.055), AZ - 0.055] : [0];
if (cabbed) for (const s of [-1, 1]) { ext(poly([[0.05, 0.24], [0.05, 0.1], [-0.04, 0.15], [-0.05, 0.2], [-0.02, 0.235]]), 0.05, BK, bucket, s * (AZ - 0.055), 0.004); cyl(0.016, 0.08, S, bucket, TX, TY, s * (AZ - 0.055), 18); }
const rams = () => { [-1, 1].forEach((s, i) => aim(lift[i], at(root, ...RAMFOOT, s * AZ), at(arms, ...RAMAT, s * AZ), 0.5)); tilt.forEach((r, i) => aim(r, at(arms, HX, HY, tz[i]), at(bucket, TX, TY, tz[i]), barrel)); };
for (const s of [-1, 1]) { cyl(0.024, 0.1, S, root, ...RAMFOOT, s * AZ, 20); if (cabbed) for (const j of [0, 0.022]) hoseTo(s, j); }
function hoseTo(s, j) { hose([V(HX - 0.1, HY + 0.06, s * (AZ - 0.04 - j)), V(HX + 0.03, HY + 0.09, s * (AZ - 0.045 - j)), V(HX + 0.11, HY - 0.08, s * (AZ - 0.045 - j)), V(HX + 0.12, HY - 0.25, s * (AZ - 0.05 - j))], 0.009, arms); }

if (worked) {
// ---- Soil
const PX = 2.12, TURN = rad(-44), HEAPX = 1.76, pile = heapOf({ parent: ground, x: PX, z: 0, seed: 3, count: 420, rx: 0.62, rz: 0.72, h: 0.46, grain: 0.62 });
const tipped = heapOf({ parent: ground, x: HEAPX * Math.cos(TURN), z: -HEAPX * Math.sin(TURN), seed: 14, count: 260, rx: 0.46, rz: 0.46, h: 0.32, grain: 0.62 });

// ---- The cycle, as eased moves over 0..1
const REACH = 0.62;
const drive = (t) => REACH * (ease(t, 0.0, 0.19) - ease(t, 0.29, 0.42));
const nudge = (t) => 0.42 * (ease(t, 0.5, 0.61) - ease(t, 0.725, 0.83)); // forward to tip, then back
const heading = (t) => TURN * (ease(t, 0.36, 0.53) - ease(t, 0.8, 0.96));
const raise = (t) => rad(8 * ease(t, 0.18, 0.29) + 50 * ease(t, 0.36, 0.58) - 58 * ease(t, 0.8, 0.98));
const pitch = (t) => rad(38 * ease(t, 0.15, 0.28) - 8 * ease(t, 0.4, 0.56) - 78 * ease(t, 0.62, 0.7) + 48 * ease(t, 0.75, 0.93));
// Bucket lip in the ground's coordinates
const lip = (t) => { const r = raise(t), p = pitch(t), c = Math.cos(r), s = Math.sin(r), x = AX + TIP[0] * c - TIP[1] * s + LIP * Math.cos(p) - floorY * Math.sin(p), y = AY + TIP[0] * s + TIP[1] * c + LIP * Math.sin(p) + floorY * Math.cos(p); return [x, y]; };
const REST = lip(0)[0];
let cutState = '';
const cutPile = (t) => {
  const reached = REST + REACH * ease(t, 0, 0.19) - PX, back = ease(t, 0.55, 0.985), state = reached.toFixed(3) + back.toFixed(3);
  if (state === cutState) return; cutState = state;
  if (reached < -0.75 || back === 1) return pile.shape(() => 9);
  pile.shape((x, z) => Math.max(0.0, (x - reached + 0.05 * (noise(z * 8, 3) - 0.5)) * 1.25) + Math.max(0, Math.abs(z) - 0.53) * 1.3 + 0.025 * noise(x * 14, z * 14) + 0.012 * noise(x * 40, z * 40) + 0.55 * back);
};
const grown0 = (t) => 0.72 + 0.2 * (ease(t, 0.665, 0.77) + (t < 0.6 ? 1 - ease(t, 0, 0.5) : 0));
const FALL = 380, falling = crumbs(FALL, ground);
const drops = Array.from({ length: FALL }, (_, i) => { const tip = i >= 30; return { s: tip ? 0.646 + 0.06 * hash(i, 41) : 0.27 + 0.12 * hash(i, 41), z: (hash(i, 42) - 0.5) * 1.0, back: -0.16 * hash(i, 43), vx: 0.3 * hash(i, 44), size: tip ? 0.005 + 0.028 * hash(i, 45) ** 2.6 : 0.004 + 0.006 * hash(i, 45), end: tip ? 0.12 : 0.01 }; });

const cam = new THREE.PerspectiveCamera(10.7, 4 / 3, 0.1, 100); cam.position.set(0.86, 4.05, 15.5); cam.lookAt(0.86, 0.77, 0);
// Engine, dust and crumbs rolling off the new heap
const smoke = exhaust(ground, SECONDS), HX2 = HEAPX * Math.cos(TURN), HZ2 = -HEAPX * Math.sin(TURN);
const billow = dust(ground, SECONDS, '#a98d6d', [...Array.from({ length: 28 }, (_, i) => [0.665 + 0.05 * hash(i, 81), HX2 + 0.4 * (hash(i, 82) - 0.5), 0.08 + 0.2 * hash(i, 83), HZ2 + 0.6 * (hash(i, 84) - 0.5), 0.34 + 0.25 * hash(i, 85), 0.36]), ...Array.from({ length: 12 }, (_, i) => [0.11 + 0.1 * hash(i, 86), PX - 0.5 + 0.3 * hash(i, 87), 0.06, 1.0 * (hash(i, 88) - 0.5), 0.26, 0.24])]);
const ROLL = 90, rolling = crumbs(ROLL, ground);
for (const s of [-1, 1]) prints(ground, -1.12, 1.35, s * TZ, TW, 0.072, 0.2);
function draw(t) {
  t = ((t % 1) + 1) % 1;
  const go = drive(t), h = heading(t), r = raise(t);
  const n = nudge(t); root.position.set(go + n * Math.cos(h), 0, -n * Math.sin(h)); root.rotation.y = h; arms.rotation.z = r; bucket.rotation.z = pitch(t) - r;
  // It noses down as it digs in, squats with the load, and rocks when it stops
  const laden = ease(t, 0.2, 0.3) - ease(t, 0.64, 0.71), sec = t * SECONDS; root.rotation.z = -0.012 * laden + 0.012 * (ease(t, 0.1, 0.17) - ease(t, 0.2, 0.28)) + 0.012 * jolt(t, 0.4, SECONDS, 8) - 0.014 * jolt(t, 0.6, SECONDS, 8) + 0.01 * jolt(t, 0.7, SECONDS, 9); root.position.y = 0.0009 * Math.sin(sec * 66);
  for (let i = 0; i < ROLL; i++) { const s0 = 0.67 + 0.05 * hash(i, 51), u = (t - s0) * SECONDS / (0.6 + 0.7 * hash(i, 52)), a = hash(i, 53) * 6.283, k = Math.min(1, Math.max(0, u)), q = 0.1 + (0.5 + 0.68 * hash(i, 54)) * (1 - (1 - k) ** 2), x = 0.46 * q * Math.cos(a), z = 0.46 * q * Math.sin(a), size = (0.004 + 0.014 * hash(i, 55) ** 3) * (u > 0 ? 1 - ease(t, 0.9, 1) : 0); put(rolling, i, HX2 + x * grown0(t), Math.max(0, tipped.height(x, z)) * grown0(t) + size * 0.5, HZ2 + z * grown0(t), size, q * 14); } rolling.instanceMatrix.needsUpdate = true;
  roll(go + n, h);
  setLoad(ease(t, 0.06, 0.25), Math.min(rad(34), Math.max(rad(-8), pitch(t))), ease(t, 0.632, 0.712));
  cutPile(t);
  const grown = 0.72 + 0.2 * (ease(t, 0.665, 0.77) + (t < 0.6 ? 1 - ease(t, 0, 0.5) : 0)); tipped.group.scale.set(grown, grown, grown);
  drops.forEach((d, i) => { const age = (t - d.s) * SECONDS; let size = 0, x = 0, y = 0, z = 0;
    if (age > 0 && age < 0.9) { const [lx, ly] = lip(d.s), a = heading(d.s), f = lx + nudge(d.s) + d.back + d.vx * age; y = ly + 0.03 - 4.4 * age * age; if (y > d.end) { size = d.size; x = drive(d.s) + f * Math.cos(a) + d.z * Math.sin(a); z = d.z * Math.cos(a) - f * Math.sin(a); } }
    put(falling, i, x, y, z, size, age * 5); }); falling.instanceMatrix.needsUpdate = true;
  scene.updateMatrixWorld(true); smoke(t, at(root, ...o.smoke), 0.26 + 0.6 * (ease(t, 0.06, 0.14) - ease(t, 0.26, 0.34)) + 0.35 * (ease(t, 0.36, 0.44) - ease(t, 0.54, 0.62)), [-0.1, 0.42, 0]); billow(t);
  rams();
  shoot(cam);
}
real({ scene, frame: root, clean: true }); return { draw, root };
}
setLoad(0, 0, 0); scene.updateMatrixWorld(true); rams();
// How it works: the arms lift, and the bucket rolls back to carry and forward to tip. The bucket stays level as it rises
const moving = (() => {
  const low = (r, p) => AY + TIP[0] * Math.sin(r) + TIP[1] * Math.cos(r) + Math.min(LIP * Math.sin(p) + floorY * Math.cos(p), 0.1 * Math.sin(p) + floorY * Math.cos(p));
  const pose = ({ lift: u = 0, tip: k = 0 }) => { let r = rad(52 * u); const p = rad(-52 * k); while (low(r, p) < 0.015 && r < 1) r += 0.01; arms.rotation.z = r; bucket.rotation.z = p - r; root.updateWorldMatrix(true, true);
    rams(); };
  return { channels: ['lift', 'tip'], pose, work: [['Rolling the bucket back', { tip: -0.55 }, 1.6], ['Lifting the load', { lift: 1, tip: -0.3 }, 2.8], ['Tipping it out', { tip: 1 }, 1.8], ['Levelling the bucket', { tip: 0 }, 1.6], ['Lowering to the ground', { lift: 0 }, 2.6]] };
})();
return turntable({ scene, render, ground, keep: [root], moving, bright: 1.45 });
}

// ---- The stand-on bodies
// The handles and levers on top. y: height of the shelf they stand on
const controls = (b, x, y, grips) => { const { box, cyl, tube, V, root, K, RUB, S, HW, lampBar } = b; box(0.24, 0.05, 2 * HW - 0.08, K, root, x, y, 0, 0.008);
  for (const s of [-1, 1]) { const z = s * 0.16; for (let i = 0; i < 6; i++) cyl(0.055 - i * 0.006, 0.014, RUB, root, x - 0.02, y + 0.035 + i * 0.016, z, 28).rotation.x = 0;
    if (grips) { cyl(0.01, 0.1, S, root, x - 0.02, y + 0.15, z, 12).rotation.x = 0; const g = cyl(0.024, 0.13, RUB, root, x - 0.02, y + 0.24, z, 20); g.rotation.set(0, 0, 0.1); box(0.05, 0.03, 0.045, RUB, root, x - 0.018, y + 0.305, z, 0.01); }
    else { cyl(0.009, 0.12, S, root, x - 0.02, y + 0.17, z, 12).rotation.x = 0; cyl(0.016, 0.05, RUB, root, x - 0.02, y + 0.24, z, 18).rotation.x = 0; }
    tube([V(x + 0.1, y + 0.02, s * 0.27), V(x + 0.1, y + 0.13, s * 0.27), V(x + 0.06, y + 0.175, s * 0.26), V(x - 0.08, y + 0.175, s * 0.25), V(x - 0.13, y + 0.175, s * 0.17), V(x - 0.08, y + 0.175, s * 0.09), V(x + 0.06, y + 0.175, s * 0.08), V(x + 0.1, y + 0.13, s * 0.075), V(x + 0.1, y + 0.02, s * 0.075)], 0.016, RUB, root);
    if (!grips) { const l = lampBar(x + 0.16, y + 0.07, s * 0.17, 0.085); l.rotation.z = -0.12; } }
  for (const z of [-0.05, 0.05]) { const o = cyl(0.026, 0.012, S, root, x - 0.122, y + 0.002, z, 28), q = cyl(0.021, 0.014, b.LAMP, root, x - 0.123, y + 0.002, z, 28); o.rotation.set(0, 0, Math.PI / 2); q.rotation.set(0, 0, Math.PI / 2); box(0.004, 0.018, 0.003, b.RED, root, x - 0.1315, y + 0.006, z, 0); }
  cyl(0.012, 0.016, S, root, x - 0.124, y + 0.002, 0.115, 16).rotation.set(0, 0, Math.PI / 2); cyl(0.032, 0.03, K, root, x + 0.07, y + 0.035, 0, 24).rotation.x = 0; cyl(0.013, 0.036, S, root, x + 0.07, y + 0.038, 0, 6).rotation.x = 0;
  for (const z of [-0.03, 0.03]) { cyl(0.007, 0.12, S, root, x - 0.04, y + 0.08, z, 10).rotation.x = 0; cyl(0.013, 0.04, z < 0 ? b.RED : RUB, root, x - 0.04, y + 0.15, z, 14).rotation.x = 0; } };
const step = (b, m = b.P) => { const { box, root, slot, DARK } = b; box(0.24, 0.025, 0.56, m, root, -0.78, 0.3, 0, 0.005); for (const s of [-1, 1]) box(0.24, 0.05, 0.03, m, root, -0.68, 0.28, s * 0.25, 0.005); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const h = box(0.03, 0.002, 0.045, DARK, root, -0.87 + i * 0.05, 0.3135, (j - 3) * 0.07, 0); h.castShadow = false; } };

const curvy = (b) => { const { root, ext, poly, box, P, BL, K, DARK, HW, AZ, slot, facing, vents, tube, V, cyl, RED, S, dot } = b;
  ext(poly([[0.6, 0.17], [0.62, 0.46], [0.5, 0.58], [0, 0.94], [-0.1, 1.12], [-0.34, 1.16], [-0.62, 1.14], [-0.66, 0.62], [-0.6, 0.17]]), HW * 2, BL, root, 0, 0.012);
  const f = facing(0.5, 0.58, 0, 0.94); for (let i = 0; i < 5; i++) for (const k of [-1, 1]) { const o = box(0.1, 0.004, 0.02, DARK, f, -0.1 + k * 0.08, 0.008, (i - 2) * 0.07, 0); o.castShadow = false; }
  for (const s of [-1, 1]) {
    ext(poly([[0.56, 0.2], [0.6, 0.44], [0.5, 0.56], [0.2, 0.78], [0.02, 0.96], [-0.06, 1.12], [-0.2, 1.22], [-0.34, 1.25], [-0.62, 1.23], [-0.72, 1.18, -0.71, 1.05], [-0.7, 0.95], [-0.62, 0.87, -0.64, 0.78], [-0.66, 0.7, -0.76, 0.64], [-0.8, 0.52, -0.72, 0.44], [-0.66, 0.4], [-0.6, 0.2]]), 0.02, P, root, s * (HW + 0.012), 0.005);
    ext(poly([[-0.74, 0.58], [-0.4, 0.6], [-0.03, 0.52], [0.04, 0.74], [0.0, 0.97, -0.13, 1.13], [-0.22, 1.24], [-0.34, 1.265], [-0.62, 1.23], [-0.72, 1.18, -0.71, 1.05], [-0.7, 0.95], [-0.62, 0.87, -0.64, 0.78], [-0.66, 0.7, -0.76, 0.66]]), 0.014, P, root, s * (AZ + 0.06), 0.004);
    box(0.34, 0.02, AZ + 0.06 - HW, P, root, -0.45, 1.235, s * (HW + AZ + 0.06) / 2, 0.004); const z = s * (AZ + 0.0678);
    for (const [x, y, w, h, a] of [[-0.12, 0.64, 0.012, 0.1, 0], [-0.2, 0.67, 0.012, 0.13, 0], [-0.28, 0.66, 0.012, 0.09, 0], [-0.47, 1.14, 0.1, 0.014, 0], [-0.48, 1.1, 0.07, 0.014, 0], [-0.49, 1.06, 0.1, 0.014, 0]]) slot(w, h, x, y, z, a);
    cyl(0.055, 0.004, DARK, root, -0.45, 0.78, z, 32); cyl(0.045, 0.007, P, root, -0.45, 0.78, z, 32); cyl(0.018, 0.014, RED, root, -0.45, 0.78, z, 20); slot(0.07, 0.02, -0.49, 0.8, s * (AZ + 0.074), 0.3, RED);
    ext(poly([[0.38, 0.45], [0.38, 0.54], [0.2, 0.67], [0.12, 0.65], [0.1, 0.48], [0.14, 0.43]]), 0.012, K, root, s * (HW + 0.02), 0.003); for (let i = 0; i < 5; i++) slot(0.02, 0.13 - i * 0.018, 0.15 + i * 0.048, 0.545 - i * 0.012, s * (HW + 0.0275));
    for (const [x, y] of [[0.54, 0.3], [0.3, 0.34], [0.06, 0.8]]) dot(0.008, x, y, s * (HW + 0.024)); }
  tube([V(-0.66, 0.98, -0.24), V(-0.84, 0.98, -0.24), V(-0.9, 0.9, -0.24), V(-0.9, 0.62, -0.24), V(-0.8, 0.52, -0.24), V(-0.66, 0.5, -0.24)], 0.016, BL, root); tube([V(-0.66, 0.98, 0.24), V(-0.84, 0.98, 0.24), V(-0.9, 0.9, 0.24), V(-0.9, 0.62, 0.24), V(-0.8, 0.52, 0.24), V(-0.66, 0.5, 0.24)], 0.016, BL, root);
  controls(b, -0.3, 1.2, false); step(b); };

const mesh = (b) => { const { root, ext, poly, box, P, BL, K, DARK, HW, AZ, slot, facing, cyl, G, S, dot, add, hose, V } = b;
  ext(poly([[0.6, 0.17], [0.62, 0.52], [0.5, 0.6], [0.5, 0.17]]), HW * 2, P, root, 0, 0.012); ext(poly([[0.5, 0.19], [0.5, 0.68], [0.42, 0.74], [-0.08, 1.16], [-0.34, 1.19], [-0.6, 1.17], [-0.62, 0.19]]), HW * 1.72, BL, root, 0, 0.018);
  const f = facing(0.42, 0.74, -0.08, 1.16); box(0.42, 0.01, 0.42, K, f, 0.03, 0.006, 0, 0.003); const ring = cyl(0.15, 0.004, BL, f, 0.03, 0.013, 0, 40); ring.rotation.x = 0;
  for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) { const o = box(0.016, 0.002, 0.016, DARK, f, -0.16 + i * 0.027, 0.0155, (j - 7) * 0.027, 0); o.castShadow = false; } box(0.05, 0.03, 0.16, K, f, -0.24, 0.01, 0, 0.006); box(0.03, 0.01, 0.13, b.LAMP, f, -0.245, 0.024, 0, 0.003);
  for (const s of [-1, 1]) { box(1.1, 0.2, 0.05, P, root, 0, 0.5, s * (HW - 0.02), 0.01); ext(poly([[-0.76, 0.48], [-0.42, 0.48], [-0.38, 0.62], [-0.38, 1.04], [-0.44, 1.14], [-0.7, 1.14], [-0.76, 1.08]]), 0.022, P, root, s * (AZ + 0.052), 0.006); ext(poly([[-0.76, 0.48], [-0.42, 0.48], [-0.4, 1.06], [-0.46, 1.14], [-0.7, 1.14], [-0.76, 1.08]]), 0.022, P, root, s * (HW - 0.01), 0.006); box(0.3, 0.02, AZ + 0.06 - HW, P, root, -0.58, 1.135, s * (HW + AZ + 0.05) / 2, 0.004);
    for (const [x, y] of [[-0.7, 1.08], [-0.7, 0.55], [-0.46, 0.55]]) dot(0.014, x, y, s * (AZ + 0.066)); for (let i = 0; i < 3; i++) slot(0.1, 0.014, -0.58, 0.72 + i * 0.05, s * (AZ + 0.0637)); ext(poly([[0.3, 0.64], [0.36, 0.7], [-0.02, 1.0], [-0.1, 0.96], [-0.1, 0.64]]), 0.01, K, root, s * (HW * 0.86 + 0.004), 0.002); }
  ext(poly([[-0.74, 0.5], [-0.86, 0.62], [-0.95, 0.98], [-0.9, 1.06], [-0.74, 1.08]]), 0.5, BL, root, 0, 0.03); controls(b, -0.3, 1.215, false); step(b); };

// A rounded blue bonnet. big is the RS06, with its flared sides and counterweight
const bonnet = (big) => (b) => { const { root, ext, poly, box, P, BL, K, DARK, HW, AZ, slot, facing, cyl, dot, LAMP, V, tube } = b, lo = big ? 0 : 0.03;
  ext(poly([[0.6, 0.17], [0.62, 0.5], [0.5, 0.56], [-0.6, 0.56], [-0.62, 0.17]]), HW * 2, big ? P : BL, root, 0, 0.012);
  ext(poly([[0.55, 0.5], [0.57, 0.6, 0.48, 0.7], [0.06, 1.05 + lo], [-0.02, 1.1 + lo, -0.14, 1.1 + lo], [-0.34, 1.1 + lo], [-0.34, 0.5]]), HW * 1.7, P, root, 0, 0.05);
  ext(poly([[-0.3, 0.5], [-0.3, 1.13 + lo], [-0.62, 1.15 + lo], [-0.66, 0.5]]), HW * 1.8, big ? K : BL, root, 0, 0.02);
  const f = facing(0.48, 0.7, 0.06, 1.05 + lo); for (const s of [-1, 1]) { const p = box(0.3, 0.008, 0.075, K, f, 0.0, 0.004, s * HW * 0.52, 0.003); p.rotation.y = s * 0.12; for (let i = 0; i < 7; i++) { const o = box(0.012, 0.004, 0.06, DARK, f, -0.12 + i * 0.04, 0.009, s * HW * 0.52, 0); o.castShadow = false; } }
  box(0.05, 0.03, 0.17, K, f, 0.2, 0.014, 0, 0.008); box(0.03, 0.008, 0.145, LAMP, f, 0.198, 0.03, 0, 0.002); for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.03 + i * 0.016, 0.003, 6, 24, Math.PI), b.mat('#1746a0', 0.5)); o.position.set(0.02, 0.003, 0); o.rotation.set(-Math.PI / 2, 0, Math.PI / 2); f.add(o); }
  for (const s of [-1, 1]) {
    if (big) { ext(poly([[0.3, 0.42], [0.36, 0.52], [-0.1, 0.86], [-0.36, 1.06], [-0.44, 1.2], [-0.66, 1.17], [-0.7, 0.42]]), 0.03, P, root, s * (HW + 0.004), 0.008); ext(poly([[-0.9, 0.3], [-0.96, 0.84], [-0.62, 0.66], [-0.58, 0.5], [-0.7, 0.3]]), 0.03, P, root, s * (AZ + 0.045), 0.006); ext(poly([[-0.78, 0.62], [-0.5, 0.58], [-0.5, 1.06], [-0.56, 1.15], [-0.7, 1.15], [-0.78, 1.05]]), 0.024, BL, root, s * (AZ + 0.046), 0.006); dot(0.02, -0.64, 0.7, s * (AZ + 0.062)); dot(0.016, 0.05, 0.53, s * (HW + 0.024)); }
    else { ext(poly([[-0.74, 0.5], [-0.38, 0.5], [-0.38, 1.0], [-0.46, 1.1], [-0.68, 1.1], [-0.74, 1.02]]), 0.024, BL, root, s * (AZ + 0.05), 0.006); ext(poly([[0.42, 0.5], [0.34, 0.64], [-0.06, 0.92], [-0.34, 0.92], [-0.34, 0.5]]), 0.012, K, root, s * (HW * 0.85 + 0.008), 0.003); for (let i = 0; i < 9; i++) slot(0.01, 0.3 - Math.max(0, i - 4) * 0.045, -0.28 + i * 0.05, 0.7 - Math.max(0, i - 4) * 0.02, s * (HW * 0.85 + 0.0155)); ext(poly([[-0.76, 0.5], [-0.9, 0.72], [-0.92, 1.0], [-0.74, 1.04]]), 0.02, P, root, s * (AZ + 0.03), 0.006); for (const [x, y] of [[-0.68, 1.03], [-0.68, 0.57]]) dot(0.014, x, y, s * (AZ + 0.066)); } }
  ext(poly([[-0.62, 0.34], [-0.62, 1.1], [-0.8, 1.0], [-0.84, 0.44]]), HW * 1.8, big ? P : BL, root, 0, 0.02);
  controls(b, -0.46, 1.17 + lo, true); step(b, big ? K : P); };

// ---- The bodies with a cab. c: x and y are the cab's back and front, bottom and top; w half its width; lean how far the front slopes; soft the corner radius
const cabin = (c) => (b) => { const { root, ext, poly, box, P, BL, K, DARK, HW, AZ, slot, cyl, dot, tube, V, LAMP, AMBER, GLASS, SEAT, RED, S, mat, RUB, lampBar, add } = b, { x: [xb, xf], y: [lo, hi], w, lean, soft: r } = c, C = c.black ? mat('#14171a', 0.3, { clearcoat: 0.6, clearcoatRoughness: 0.15 }) : BL, top = xf - lean, T = 0.035;
  // tub, engine cover and the tower at the back that carries the arms
  ext(poly([[0.56, 0.19], [0.6, 0.44], [0.5, 0.54], [-0.84, 0.54], [-0.88, 0.24], [-0.7, 0.19]]), HW * 2, P, root, 0, 0.014); ext(poly([[xb + 0.02, 0.5], [xb + 0.02, 0.98], [-0.8, 0.94], [-0.88, 0.5]]), HW * 1.9, c.black && !c.wheels ? BL : P, root, 0, 0.02);
  for (let i = 0; i < 6; i++) { const o = box(0.004, 0.018, HW * 1.3, DARK, root, -0.872 + i * 0.011, 0.58 + i * 0.045, 0, 0); o.castShadow = false; }
  for (const s of [-1, 1]) { const out = s * (AZ + 0.046), h = c.tower;
    ext(poly([[-0.9, 0.26], [-0.92, h - 0.04], [-0.86, h], [-0.66, h], [-0.54, h - 0.16], [-0.52, 0.56], [-0.36, 0.5], [-0.66, 0.42], [-0.74, 0.26]]), 0.026, P, root, out, 0.008); ext(poly([[-0.9, 0.3], [-0.92, h - 0.04], [-0.86, h], [-0.66, h], [-0.56, h - 0.16], [-0.54, 0.5]]), 0.02, P, root, s * (AZ - 0.045), 0.006); box(0.05, h - 0.32, 0.1, P, root, -0.9, (h + 0.28) / 2, s * AZ, 0.008);
    if (!c.wheels) ext(poly([[0.56, 0.34], [0.5, 0.5], [-0.3, 0.64], [-0.56, 0.64], [-0.56, 0.5]]), 0.03, P, root, s * (HW + 0.006), 0.006); else box(1.0, 0.17, 0.03, P, root, 0.02, 0.52, s * (HW + 0.02), 0.006);
    box(0.014, 0.15, 0.062, K, root, -0.929, h - 0.19, s * AZ, 0.004); box(0.012, 0.075, 0.046, RED, root, -0.936, h - 0.16, s * AZ, 0.003); box(0.012, 0.042, 0.046, AMBER, root, -0.936, h - 0.228, s * AZ, 0.003); for (const y of [0.34, 0.6, 0.78]) if (y < h - 0.12) dot(0.01, -0.62, y > 0.5 ? y : 0.47, s * (AZ + 0.061)); dot(0.016, -0.84, h - 0.07, s * (AZ + 0.061)); dot(0.014, -0.84, 0.4, s * (AZ + 0.061)); }
  // the cab: a shell over the back and roof, a side on each side with a window, and a glass front
  const H = [[xb, lo], [xb, hi - r], [xb, hi, xb + r, hi], [top - r, hi], [top, hi, top + lean * r, hi - r], [top + lean * r - T, hi - r], [top - T, hi - T, top - r, hi - T], [xb + r, hi - T], [xb + T, hi - T, xb + T, hi - r], [xb + T, hi - 0.16], [xb + T, lo + 0.26], [xb + T, lo]];
  const shell = poly(H); ext(shell, w * 2, C, root, 0, 0.008);
  if (!r || r < 0.06) { ext(poly([[xb - 0.03, hi - 0.01], [xb - 0.03, hi + 0.025], [top + 0.09, hi + 0.035], [top + 0.1, hi]]), w * 2 + 0.05, mat(c.black ? '#1a1e22' : '#343a40', 0.8), root, 0, 0.008); }
  const wx0 = xb + 0.09, wx1 = xf - 0.1, wy0 = lo + (hi - lo) * c.sill, wy1 = hi - 0.09, slopeAt = (y) => lean * (y - lo) / (hi - lo), q = Math.min(0.07, r + 0.015);
  const win = [[wx0 + q, wy0], [wx1 - slopeAt(wy0) - q, wy0], [wx1 - slopeAt(wy0), wy0, wx1 - slopeAt(wy0), wy0 + q], [wx1 - slopeAt(wy1), wy1 - q], [wx1 - slopeAt(wy1), wy1, wx1 - slopeAt(wy1) - q, wy1], [wx0 + q, wy1], [wx0, wy1, wx0, wy1 - q], [wx0, wy0 + q], [wx0, wy0, wx0 + q, wy0]];
  for (const s of [-1, 1]) { const side = poly([[xb, lo], [xb, hi - r], [xb, hi, xb + r, hi], [top - r, hi], [top, hi, top + lean * r, hi - r], [xf, lo]]); side.holes.push(poly(win)); ext(side, 0.03, C, root, s * (w - 0.013), 0.005); ext(poly(win), 0.006, GLASS, root, s * (w - 0.018), 0);
    if (c.bars) { const z = s * (w - 0.002); for (let y = wy0 + 0.05; y < wy1; y += 0.05) box(wx1 - wx0 - slopeAt(y), 0.006, 0.006, K, root, (wx0 + wx1 - slopeAt(y)) / 2, y, z, 0); for (let x = wx0 + 0.05; x < wx1 - 0.03; x += 0.05) box(0.006, wy1 - wy0, 0.006, K, root, x - slopeAt(hi) * 0.0, (wy0 + wy1) / 2, z, 0); }
    if (c.bars && wy0 - lo > 0.12) for (let i = 0; i < 4; i++) slot(0.012, 0.08, xb + 0.08 + i * 0.03, lo + 0.08, s * (w + 0.0035));
    tube([V(xf + 0.005, lo + 0.25, s * (w - 0.02)), V(xf + 0.05, lo + 0.28, s * (w + 0.015)), V(xf + 0.045 - slopeAt(lo + 0.5), lo + 0.55, s * (w + 0.015)), V(xf - slopeAt(lo + 0.58), lo + 0.58, s * (w - 0.02))], 0.01, K, root); }
  for (const s of [-1, 1]) { const line = win.map((p) => V(p.at(-2), p.at(-1), s * (w + 0.003))); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line, true, 'catmullrom', 0.08), 90, 0.0075, 8, true), K, root); for (const [x, y] of [[xb + 0.035, lo + 0.05], [xb + 0.035, (lo + hi) / 2], [xb + 0.035, hi - 0.12], [xf - 0.05, lo + 0.05], [xf - 0.05 - slopeAt((lo + hi) / 2), (lo + hi) / 2], [(xb + xf) / 2, lo + 0.05]]) dot(0.008, x, y, s * (w + 0.003)); }
  { const h = hi - 1.06 - 0.1, y = 1.06 + h / 2; if (h > 0.1) { box(0.006, h, 1.3 * w, mat('#0d1317', 0.08, { clearcoat: 1, clearcoatRoughness: 0.03 }), root, xb - 0.002, y, 0, 0.002); for (const s of [-1, 1]) { box(0.012, h + 0.02, 0.014, K, root, xb - 0.003, y, s * 0.65 * w, 0.003); box(0.012, 0.014, 1.3 * w, K, root, xb - 0.003, y + s * h / 2, 0, 0.003); } } }
  const front = new THREE.Group(); front.position.set(xf - 0.015, lo, 0); front.rotation.z = Math.atan2(lean, hi - lo); root.add(front); const fh = (hi - lo - Math.min(r, 0.1)) / Math.cos(front.rotation.z), dw = w - 0.045;
  for (const s of [-1, 1]) box(0.04, fh, 0.05, C, front, 0, fh / 2, s * (w - 0.03), 0.008); box(0.04, 0.09, 2 * w - 0.06, C, front, 0, 0.045, 0, 0.006); box(0.04, 0.05, 2 * w - 0.06, C, front, 0, fh - 0.02, 0, 0.006); box(0.006, fh - 0.14, 2 * dw - 0.01, GLASS, front, 0.004, fh / 2 + 0.02, 0, 0);
  for (const y of [0.16, fh * 0.5, fh - 0.16]) { const h = cyl(0.011, 0.06, S, front, 0.022, y, w - 0.012, 14); h.rotation.x = 0; box(0.008, 0.045, 0.05, K, front, 0.021, y, w - 0.045, 0.002); }
  if (c.grid) { for (let y = 0.15; y < fh - 0.06; y += 0.055) box(0.006, 0.006, 2 * dw, K, front, 0.016, y, 0, 0); for (let z = -dw + 0.05; z < dw; z += 0.055) box(0.006, fh - 0.14, 0.006, K, front, 0.016, fh / 2 + 0.02, z, 0); }
  { const o = box(0.01, 0.34, 0.012, K, front, 0.026, 0.1 + fh * 0.38, 0.03, 0.002); o.rotation.x = 0.22; box(0.03, 0.05, 0.07, K, front, 0.02, fh - 0.08, 0.0, 0.006); } box(0.03, 0.09, 0.025, K, front, 0.03, fh * 0.42, -dw + 0.02, 0.006);
  // inside: seat and joysticks
  const mx = (xb + xf) / 2; { const o = box(0.06, 0.12, 0.17, SEAT, root, mx - 0.215, lo + 0.62, 0, 0.025); o.rotation.z = 0.12; for (const z of [-0.04, 0.04]) cyl(0.006, 0.08, S, root, mx - 0.2, lo + 0.55, z, 10).rotation.x = 0; box(0.02, 0.1, 0.13, K, root, xf - 0.13, lo + 0.5, w - 0.12, 0.006); box(0.004, 0.08, 0.11, mat('#27527d', 0.2, { emissive: '#27527d', emissiveIntensity: 0.35 }), root, xf - 0.142, lo + 0.5, w - 0.12, 0); } box(0.26, 0.07, 0.3, SEAT, root, mx - 0.03, lo + 0.17, 0, 0.025); { const o = box(0.07, 0.36, 0.3, SEAT, root, mx - 0.18, lo + 0.36, 0, 0.03); o.rotation.z = 0.12; } for (const s of [-1, 1]) { box(0.22, 0.05, 0.05, K, root, mx, lo + 0.27, s * 0.19, 0.012); cyl(0.012, 0.11, RUB, root, mx + 0.1, lo + 0.34, s * 0.19, 14).rotation.x = 0; }
  // lamps, beacon and the rest
  for (const s of [-1, 1]) { if (c.black && !c.wheels) { lampBar(top + 0.02, hi - 0.09, s * (w - 0.035), 0.07); box(0.03, 0.05, 0.03, AMBER, root, top + 0.015, hi - 0.09, s * (w + 0.02), 0.006); } else { const g = lampBar(top + 0.06, hi + (c.wheels ? -0.035 : 0.085), s * (w - 0.06), 0.07); if (!c.wheels) { cyl(0.006, 0.05, K, root, top + 0.055, hi + 0.045, s * (w - 0.06), 10).rotation.x = 0; g.scale.y = 1.4; } } }
  if (c.beacon) { const z = w - 0.06; cyl(0.03, 0.02, K, root, xb + 0.04, hi + 0.035, z, 20).rotation.x = 0; cyl(0.026, 0.055, AMBER, root, xb + 0.04, hi + 0.07, z, 20).rotation.x = 0; }
  if (c.mirror) for (const s of [-1, 1]) { tube([V(top, hi - 0.1, s * w), V(top + 0.05, hi - 0.1, s * (w + 0.07)), V(top + 0.05, hi - 0.16, s * (w + 0.09))], 0.007, K, root); box(0.025, 0.15, 0.085, K, root, top + 0.05, hi - 0.2, s * (w + 0.1), 0.012); box(0.003, 0.125, 0.065, S, root, top + 0.0365, hi - 0.2, s * (w + 0.1), 0); }
  if (c.aerial) cyl(0.003, 0.16, K, root, xb + 0.05, hi + 0.07, w - 0.06, 8).rotation.x = 0;
  if (!c.black) { const e = tube([V(-0.66, 0.92, -0.18), V(-0.66, 1.06, -0.18), V(-0.72, 1.12, -0.18)], 0.024, K, root); e.castShadow = true; } };

// The small things every one of them has: labels, hoses, tow loops, fixings
const finish = (b, o) => { const { root, box, cyl, tube, V, add, poly, ext, print, onSide, hose, S, K, G, P, DARK, LED, dot, slot, HW, AZ, AX, AY, mat } = b, cab = !!o.cab;
  // front: tow loops, a lower grille and reflectors
  for (const s of [-1, 1]) { const g = add(new THREE.TorusGeometry(0.032, 0.008, 10, 28), K, root, 0.645, 0.3, s * HW * 0.6); g.rotation.y = Math.PI / 2; g.scale.y = 1.3; box(0.02, 0.045, 0.03, G, root, 0.622, 0.265, s * HW * 0.6, 0.004); const e = box(0.008, 0.05, 0.03, LED, root, 0.613, 0.4, s * (HW - 0.045), 0.002); e.rotation.z = 0.05; }
  for (let i = 0; i < 4; i++) { const g = box(0.004, 0.012, HW * 0.75, DARK, root, 0.6145 + i * 0.002, 0.34 + i * 0.026, 0, 0); g.castShadow = false; }
  // back: [bottom x, y, top x, y]. Local -x points out
  const [x1, y1, x2, y2] = o.rear, back = new THREE.Group(); back.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); back.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; root.add(back); const tall = Math.hypot(x2 - x1, y2 - y1), stick = (w, h, draw, y, z) => { const q = print(w, h, draw, back); q.position.set(-(o.out ?? 0.004), y, z); q.rotation.y = -Math.PI / 2; return q; }, wide = o.rearW ?? HW;
  const noise = (x, w, h) => { x.fillStyle = '#f2f3f3'; x.fillRect(0, 0, w, h); x.fillStyle = '#23272b'; x.textAlign = 'center'; x.font = `600 ${h * 0.5}px Archivo, Arial, sans-serif`; x.fillText('LWA', w * 0.5, h * 0.44); x.font = `600 ${h * 0.34}px Archivo, Arial, sans-serif`; x.fillText('dB', w * 0.5, h * 0.88); };
  if (cab) { stick(0.34, 0.078, words('RIPPA', '#eef2f6', 0.84), tall * 0.36, 0); for (const s of [-1, 1]) cyl(0.013, 0.07, S, back, -0.008, s * tall * 0.28, -wide * 0.8, 14).rotation.x = 0; box(0.02, 0.085, 0.035, K, back, -0.012, 0.0, wide * 0.78, 0.005); box(0.014, 0.05, 0.016, S, back, -0.022, 0.0, wide * 0.78, 0.003); stick(0.075, 0.05, tag, -tall * 0.4, wide * 0.5); stick(0.06, 0.055, noise, -tall * 0.4, -wide * 0.45); for (const s of [-1, 1]) { const q = box(0.004, tall * 0.94, 0.005, DARK, back, -0.002, 0, s * wide * 0.88, 0); q.castShadow = false; } }
  else { if (o.pad) { box(0.05, tall * 0.5, wide * 0.9, mat('#15181c', 0.7), back, -0.02, tall * 0.02, 0, 0.022); } for (const s of [-1, 1]) for (const y of [-0.42, 0.42]) cyl(0.011, 0.01, S, back, -0.004, y * tall, s * wide * 0.8, 6).rotation.set(0, 0, Math.PI / 2); stick(0.07, 0.06, noise, tall * 0.33, wide * 0.55); stick(0.085, 0.055, plate, tall * 0.35, -wide * 0.5); stick(0.07, 0.045, tag, -tall * 0.36, wide * 0.4); }
  // labels on the sides
  const [lx, ly, lz] = o.side; for (const s of [-1, 1]) { onSide(print(0.07, 0.046, tag, root), lx, ly, lz(b), s); onSide(print(0.05, 0.059, danger, root), lx, ly + 0.07, lz(b), s); }
  // hoses from the body round to the arms
  for (const s of [-1, 1]) for (let i = 0; i < (o.loops ?? 0); i++) hose([V(AX - 0.04, AY - 0.2 + i * 0.045, s * (AZ - 0.06)), V(AX - 0.2 - i * 0.012, AY - 0.18 + i * 0.045, s * (AZ - 0.045)), V(AX - 0.29 - i * 0.014, AY - 0.02, s * (AZ - 0.035 + i * 0.01)), V(AX - 0.24, AY + 0.14 + i * 0.02, s * (AZ - 0.03 + i * 0.01)), V(AX - 0.1, AY + 0.17 + i * 0.02, s * (AZ - 0.02 + i * 0.01)), V(AX + 0.02, AY + 0.09, s * (AZ - 0.012 + i * 0.01))], 0.0115, root);
  if (o.exhaust) { const [x, y, z] = o.exhaust; cyl(0.032, 0.07, G, root, x, y, z, 20).rotation.x = 0; tube([V(x, y, z), V(x - 0.02, y + 0.08, z), V(x - 0.07, y + 0.13, z)], 0.021, G, root); } };

const STAND = { AX: -0.44, AY: 1.05, smoke: [-0.57, 1.2, -0.21], lines: true };
const make = (o) => (c, worked = false) => skid(c, worked, o);
export const createRS03 = make({ ...STAND, name: 'RS03 ECO', label: [0.7, -0.14], TZ: 0.48, TW: 0.2, bw: 1.3, side: [-0.6, 0.94, (b) => b.AZ + 0.0685], rear: [-0.667, 0.64, -0.628, 1.12], rearW: 0.29, pad: true, exhaust: [-0.5, 1.17, -0.18], build: (b) => { curvy(b); engrave(b.root, 0.5, -0.04, 0.3, b.TZ + b.TW / 2 - 0.024); } });
export const createRS04 = make({ ...STAND, name: 'RS04 ECO', TZ: 0.51, TW: 0.21, bw: 1.38, oval: true, AX: -0.5, side: [-0.68, 0.86, (b) => b.AZ + 0.0645], rear: [-0.862, 0.62, -0.951, 0.98], rearW: 0.22, loops: 0, exhaust: [-0.52, 1.17, -0.2], build: (b) => { mesh(b); engrave(b.root, 0.5, 0.02, 0.19, b.TZ + b.TW / 2 - 0.024); } });
export const createRS05 = make({ ...STAND, name: 'RS05 ECO', TZ: 0.49, TW: 0.21, bw: 1.24, AX: -0.5, AY: 1.0, steelTaps: true, side: [-0.6, 0.68, (b) => b.AZ + 0.0635], rear: [-0.843, 0.44, -0.803, 1.0], rearW: 0.3, pad: true, loops: 2, exhaust: [-0.66, 1.07, -0.16], build: (b) => { bonnet(false)(b); engrave(b.root, 0.5, -0.04, 0.3, b.TZ + b.TW / 2 - 0.024); } });
export const createRS06 = make({ ...STAND, name: 'RS06 PRO', TZ: 0.41, TW: 0.2, bw: 1.04, AX: -0.62, AY: 1.06, knuckle: true, lines: false, steelTaps: true, side: [-0.68, 0.84, (b) => b.AZ + 0.0595], rear: [-0.843, 0.44, -0.803, 1.0], rearW: 0.25, pad: true, loops: 2, exhaust: [-0.66, 1.07, -0.12], build: (b) => { bonnet(true)(b); engrave(b.root, 0.5, -0.04, 0.3, b.TZ + b.TW / 2 - 0.024); } });
const CAB = { cab: true, AX: -0.72, smoke: [-0.72, 1.1, -0.18], foot: 0.66 };
export const createRS07 = make({ ...CAB, name: 'RS07 PRO', TZ: 0.39, TW: 0.19, bw: 1.0, AY: 1.03, darkFrame: true, side: [-0.8, 0.72, (b) => b.AZ + 0.0605], rear: [-0.884, 0.5, -0.804, 0.94], loops: 2, build: (b) => { cabin({ x: [-0.48, 0.34], y: [0.54, 1.56], w: b.AZ - 0.045, lean: 0.03, soft: 0.02, sill: 0.34, tower: 1.1, bars: true, grid: true, beacon: true })(b); engrave(b.root, 0.5, -0.04, 0.29, b.TZ + b.TW / 2 - 0.024, { steel: true }); } });
export const createRS10 = make({ ...CAB, name: 'RS10 PRO', TZ: 0.47, TW: 0.2, AZ: 0.42, bw: 1.16, AY: 1.03, wheels: true, blueArms: true, side: [-0.8, 0.72, (b) => b.AZ + 0.0605], rear: [-0.884, 0.5, -0.804, 0.94], loops: 2, build: (b) => { cabin({ x: [-0.46, 0.42], y: [0.54, 1.46], w: 0.36, lean: 0.07, soft: 0.05, sill: 0.16, tower: 1.1, black: true, wheels: true, bars: true, beacon: true })(b); engrave(b.root, 0.52, 0.03, 0.545, b.HW + 0.036); } });
export const createRS20 = make({ ...CAB, name: 'RS20 PRO', TZ: 0.46, TW: 0.22, bw: 1.15, AY: 0.98, knuckle: true, lines: true, side: [-0.8, 0.5, (b) => b.AZ + 0.0605], rear: [-0.884, 0.5, -0.804, 0.94], build: (b) => { cabin({ x: [-0.44, 0.44], y: [0.5, 1.5], w: b.AZ - 0.05, lean: 0.05, soft: 0.13, sill: 0.34, tower: 0.86, black: true, grid: true, mirror: true, aerial: true })(b); engrave(b.root, 0.5, -0.04, 0.3, b.TZ + b.TW / 2 - 0.024); } });
