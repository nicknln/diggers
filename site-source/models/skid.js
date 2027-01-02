// The Rippa skid steers, modelled from Rippa's pictures and published sizes. They share tracks, arms, bucket and the working cycle; each has its own body.
// Every one is drawn about 2.4 units long, whatever its real size, so they can all do the same job. `k` is how many metres one unit stands for.
import * as THREE from 'three';
import { turntable } from './turn.js';
import { real } from './real.js';
import { outdoors } from './sky.js';
import { createStage } from './machine-kit.js';
import { details, badged, engrave, danger, tag, plate, words } from './labels.js';
import { loaderBody } from './loader-body.js';

const SECONDS = 11; // for one load
function skid(canvas, worked, o) {
const { scene, sun, render, mat, S, G, DIRT, LAMP, AMBER, GLASS, SEAT, V, add, poly, ext, box, cyl, tube, hash, fbm, crumbs, put, ram, aim, at, rad, floor, patch, noise, ease, heapOf, exhaust, dust, prints, jolt, muddy } = createStage(canvas);
const { onSide, print, hose } = details({ mat, add, tube });
Object.assign(sun.shadow.camera, { left: -2.6, right: 3, top: 2.6, bottom: -2.6 }); sun.shadow.normalBias = 0.006; sun.shadow.camera.updateProjectionMatrix();
const P = mat('#0b69c4', 0.42, { clearcoat: 0.4, clearcoatRoughness: 0.1, specularIntensity: 0.4 }), BL = mat('#3c464d', 0.56, { clearcoat: 0.2, clearcoatRoughness: 0.4 }), K = mat('#1c2024', 0.6),
  RED = mat('#d3301f', 0.35), LED = mat('#eef3f7', 0.2), RUB = mat('#202225', 0.95), DARK = mat('#0c0e10', 0.9, { side: THREE.DoubleSide }), ARM = o.blueArms ? P : BL, BK = o.blueArms ? P : mat('#333d43', 0.66, { clearcoat: 0.12, clearcoatRoughness: 0.45 });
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
const body = { HW, AZ, P, BL, K, RED, LED, RUB, DARK, dot, slot, facing, vents, lampBar, rad, root, box, ext, poly, cyl, tube, V, S, G, LAMP, AMBER, GLASS, SEAT, add, mat, print, onSide, hose, AX, AY, TZ, TW };
loaderBody(o.kind, body); engrave(root, ...o.web(body)); finish(body, o);

// ---- Lift arms. Drawn lowered, in the machine's own measurements. The tip always ends up in the same place, just ahead of the machine
const TIP = [0.86 - AX, 0.19 - AY], A = o.arm, rel = (pts) => poly(pts.map((p) => p.map((n, i) => n - (i % 2 ? AY : AX)))), on = ([x, y], z) => V(x - AX, y - AY, z);
const warn = (x, w, h) => { const u = w / 3; x.fillStyle = '#f0c800'; x.fillRect(0, 0, 2 * u, h); x.fillStyle = '#f2f3f3'; x.fillRect(2 * u, 0, u, h); x.strokeStyle = x.fillStyle = '#14171a'; x.lineWidth = h * 0.06; for (const c of [0.45, 1.5]) { x.beginPath(); x.moveTo(u * c, h * 0.16); x.lineTo(u * c + h * 0.4, h * 0.84); x.lineTo(u * c - h * 0.4, h * 0.84); x.closePath(); x.stroke(); x.fillRect(u * c - h * 0.04, h * 0.42, h * 0.08, h * 0.28); } x.strokeRect(2.1 * u, h * 0.1, 0.8 * u, h * 0.8); for (const [y, l] of [[0.28, 0.6], [0.48, 0.45], [0.68, 0.55]]) x.fillRect(2.2 * u, h * y, l * u, h * 0.08); };
const arms = new THREE.Group(); arms.position.set(AX, AY, 0); root.add(arms);
const RAMAT = [A.at[0] - AX, A.at[1] - AY], RAMFOOT = A.foot, RZ = A.ramZ ?? AZ;
for (const s of [-1, 1]) {
  ext(rel(A.edge), 0.05, ARM, arms, s * AZ, 0.008); for (const pts of A.plates ?? []) ext(rel(pts), 0.062, ARM, arms, s * AZ, 0.004);
  for (const [x, y, r] of [[0, 0, 0.042], [...TIP, 0.036], ...(A.ramZ ? [] : [[...RAMAT, 0.03]])]) { cyl(r, 0.072, G, arms, x, y, s * AZ); cyl(r * 0.62, 0.082, S, arms, x, y, s * AZ, 28); cyl(r * 0.3, 0.09, S, arms, x, y, s * AZ, 6); }
  { const [x, y, a, w] = A.name; onSide(print(w, w * 0.19, badged(o.name, s), arms), x - AX, y - AY, AZ + 0.0262, s).rotation.z = s * a; }
  if (A.danger) onSide(print(0.056, 0.066, danger, arms), A.danger[0] - AX, A.danger[1] - AY, AZ + 0.0322, s); if (A.warn) onSide(print(0.16, 0.036, warn, arms), A.warn[0] - AX, A.warn[1] - AY, AZ + 0.0262, s).rotation.z = s * A.warn[2];
  for (const [x, y] of A.bolts ?? []) cyl(0.011, 0.066, S, arms, x - AX, y - AY, s * AZ, 6);
  for (const j of A.pipes ? [-0.016, 0, 0.016] : []) { tube(A.pipes.map((p) => on(p, s * AZ + j)), 0.0058, S, arms); } for (const [x, y] of A.clips ?? []) box(0.03, 0.02, 0.056, S, arms, x - AX, y - AY, s * AZ, 0.004).rotation.z = A.name[2];
  if (A.bar) ext(rel(A.bar), 0.026, RED, arms, s * (AZ + 0.004), 0.004);
  if (A.lamp) { const g = new THREE.Group(); g.position.copy(on(A.lamp, s * (AZ + 0.01))); arms.add(g); box(0.045, 0.06, 0.06, K, g, 0, 0, 0, 0.01); box(0.008, 0.046, 0.046, LAMP, g, 0.024, 0, 0, 0.004); }
}
const HX = A.pin[0] - AX, HY = A.pin[1] - AY, barrel = A.barrel ?? 0.4;
if (cabbed) { // the bucket is worked by a ram on each side, so nothing crosses in front of the door
  cyl(0.035, AZ * 2, ARM, arms, 0.79 - AX, 0.34 - AY); for (const s of [-1, 1]) { cyl(0.02, 0.1, S, arms, HX, HY, s * (AZ - 0.05), 20); if (A.ear) ext(rel(A.ear), 0.02, ARM, arms, s * (AZ - 0.092), 0.004); }
} else { const [bx, by] = A.beam, x = bx - AX, y = by - AY; cyl(0.045, AZ * 2, ARM, arms, x, y); cyl(0.032, AZ * 2, ARM, arms, 0.78 - AX, 0.35 - AY); ext(rel(A.face), AZ * 2, ARM, arms, 0, 0.006);
  for (const z of [-0.055, 0.055]) { ext(poly([[x - 0.09, y - 0.03], [x + 0.07, y - 0.04], [HX + 0.05, HY + 0.01], [HX + 0.045, HY + 0.05, HX, HY + 0.05], [HX - 0.045, HY + 0.05, HX - 0.05, HY]]), 0.024, ARM, arms, z, 0.005); } cyl(0.022, 0.16, S, arms, HX, HY, 0, 24); cyl(0.032, 0.145, G, arms, HX, HY, 0, 24);
  const cap = o.taps === 'steel' ? S : o.taps === 'blue' ? P : RED, [tx, ty] = [A.taps[0] - AX, A.taps[1] - AY];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = s * (0.1 + i * 0.046), g = new THREE.Group(); g.position.set(tx, ty, z); g.rotation.z = -0.35; arms.add(g); for (const [at, r, l, m, n] of [[-0.075, 0.011, 0.05, S, 16], [-0.045, 0.017, 0.028, S, 6], [-0.018, 0.014, 0.03, S, 20], [0.018, 0.019, 0.046, cap, 20], [0.046, 0.013, 0.014, cap, 16]]) cyl(r, l, m, g, at, 0, 0, n).rotation.set(0, 0, Math.PI / 2); box(0.03, 0.05, 0.03, ARM, g, -0.02, -0.03, 0, 0.003); }
  for (const s of [-1, 1]) for (const j of [0, 0.03]) hose([V(tx - 0.08, ty + 0.03, s * (0.1 + j)), V(tx - 0.03, ty + 0.07, s * (0.095 + j)), V(HX + 0.09, HY - 0.06, s * (0.1 + j)), V(HX + 0.19, HY - 0.16 - j, s * (0.105 + j)), V(HX + 0.17, HY - 0.32, s * (0.08 + j)), V(HX + 0.12, HY - 0.36, s * (0.065 + j * 0.3))], 0.0095, arms); }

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
cyl(0.012, BW - 0.01, BK, bucket, 0.122, 0.303, 0, 14); if (o.levers) for (const s of [-1, 1]) tube([V(0.03, 0.18, s * 0.2), V(0.06, 0.3, s * 0.21), V(0.13, 0.36, s * 0.24), V(0.13, 0.43, s * 0.25)], 0.012, BK, bucket);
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
const rams = () => { [-1, 1].forEach((s, i) => aim(lift[i], at(root, ...RAMFOOT, s * RZ), at(arms, ...RAMAT, s * RZ), A.long ?? 0.5)); tilt.forEach((r, i) => aim(r, at(arms, HX, HY, tz[i]), at(bucket, TX, TY, tz[i]), barrel)); };
for (const s of [-1, 1]) { cyl(0.024, 0.1, S, root, ...RAMFOOT, s * RZ, 20); if (cabbed) for (const j of [0, 0.022]) hoseTo(s, j); }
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
  return { channels: ['lift', 'tip'], pose, work: [{ tip: -0.55 }, { lift: 1, tip: -0.3 }, { tip: 1 }, { tip: 0 }, { lift: 0 }] };
})();
return turntable({ scene, render, ground, keep: [root], moving, bright: 1.45 });
}

// The small things every one of them has: labels, hoses, tow loops, fixings
const finish = (b, o) => { const { root, box, cyl, tube, V, add, print, onSide, hose, S, K, G, DARK, LED, HW, AZ, AX, AY, mat } = b, cab = !!o.cab;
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
  if (o.exhaust) { const [x, y, z] = o.exhaust; cyl(0.032, 0.07, G, root, x, y, z, 20).rotation.x = 0; tube([V(x, y, z), V(x - 0.02, y + 0.08, z), V(x - 0.07, y + 0.13, z)], 0.021, G, root); } };

const STAND = { AX: -0.5, AY: 1.02, smoke: [-0.57, 1.2, -0.21], rearW: 0.29, pad: true }, CAB = { cab: true, AX: -0.72, smoke: [-0.72, 1.1, -0.18], rear: [-0.884, 0.5, -0.804, 0.94] };
const onTrack = (y = 0.3, steel = false) => (b) => [0.5, -0.04, y, b.TZ + b.TW / 2 - 0.024, { steel }], sideTag = (x, y, z) => ({ side: [x, y, (b) => b.AZ + z] });
const make = (kind, o) => (c, worked = false) => skid(c, worked, { kind, ...o });
// arm.edge: its outline; at and foot: the ends of the lift ram; pin: top of the bucket ram; beam: the tube across
export const createRS03 = make('rs03', { ...STAND, name: 'RS03 ECO', TZ: 0.48, TW: 0.2, AZ: 0.262, bw: 1.3, AX: -0.36, AY: 1.08, side: [-0.6, 0.28, (b) => b.HW + 0.026], rear: [-0.611, 0.64, -0.611, 1.1], web: onTrack(), exhaust: [-0.53, 1.17, -0.18],
  arm: { edge: [[-0.43, 1.05], [-0.44, 1.14, -0.35, 1.15], [0.4, 0.78], [0.6, 0.7], [0.72, 0.56], [0.93, 0.22], [0.93, 0.13, 0.84, 0.13], [0.66, 0.36], [0.54, 0.5], [0.36, 0.63], [-0.34, 1.0]], plates: [[[0.38, 0.76], [0.58, 0.68], [0.7, 0.54], [0.8, 0.36], [0.7, 0.34], [0.52, 0.54], [0.38, 0.64]]], face: [[0.56, 0.5], [0.6, 0.52], [0.68, 0.38], [0.65, 0.36]], name: [0.12, 0.86, -0.455, 0.4], beam: [0.52, 0.62], pin: [0.53, 0.86], taps: [0.66, 0.74], at: [0.14, 0.78], foot: [-0.24, 0.36], ramZ: 0.215, pipes: [[-0.34, 1.16], [-0.1, 1.045], [0.3, 0.845], [0.5, 0.755]], clips: [[-0.1, 1.05], [0.3, 0.85]], danger: [0.72, 0.44] } });
export const createRS04 = make('rs04', { ...STAND, name: 'RS04 ECO', TZ: 0.51, TW: 0.21, bw: 1.38, oval: true, ...sideTag(-0.66, 0.74, -0.03), rear: [-0.862, 0.62, -0.965, 0.9], rearW: 0.22, pad: false, web: (b) => [0.5, 0.02, 0.19, b.TZ + b.TW / 2 - 0.024], exhaust: [-0.58, 1.19, -0.2],
  arm: { edge: [[-0.57, 1.0], [-0.58, 1.09, -0.48, 1.1], [0.36, 0.73], [0.6, 0.66], [0.72, 0.54], [0.93, 0.22], [0.93, 0.13, 0.84, 0.13], [0.62, 0.38], [0.5, 0.47], [0.24, 0.5], [0.15, 0.6], [-0.48, 0.93]], plates: [[[0.36, 0.72], [0.58, 0.65], [0.7, 0.53], [0.84, 0.28], [0.78, 0.24], [0.62, 0.4], [0.44, 0.51]]], face: [[0.58, 0.44], [0.62, 0.5], [0.74, 0.36], [0.7, 0.32]], name: [-0.1, 0.865, -0.42, 0.42], beam: [0.58, 0.58], pin: [0.53, 0.88], taps: [0.68, 0.7], at: [0.26, 0.575], foot: [-0.5, 0.66], danger: [0.72, 0.42] } });
export const createRS05 = make('rs05', { ...STAND, name: 'RS05 ECO', TZ: 0.49, TW: 0.21, bw: 1.24, taps: 'blue', ...sideTag(-0.62, 0.84, 0.0645), rear: [-0.905, 0.58, -0.905, 0.96], rearW: 0.24, web: onTrack(), exhaust: [-0.7, 1.11, -0.16],
  arm: { edge: [[-0.57, 1.0], [-0.58, 1.09, -0.48, 1.1], [0.1, 0.86], [0.34, 0.74], [0.62, 0.7], [0.72, 0.56], [0.93, 0.22], [0.93, 0.13, 0.84, 0.13], [0.64, 0.36], [0.5, 0.48], [0.3, 0.54], [0.18, 0.58], [0.1, 0.7], [-0.48, 0.94]], plates: [[[0.34, 0.73], [0.6, 0.69], [0.7, 0.55], [0.84, 0.28], [0.78, 0.24], [0.64, 0.38], [0.46, 0.53]]], face: [[0.58, 0.44], [0.62, 0.5], [0.74, 0.36], [0.7, 0.32]], name: [-0.16, 0.89, -0.41, 0.42], beam: [0.58, 0.6], pin: [0.56, 0.93], barrel: 0.44, taps: [0.7, 0.77], at: [0.22, 0.635], foot: [-0.46, 0.66], warn: [0.2, 0.73, -0.45], danger: [0.72, 0.42] } });
export const createRS06 = make('rs06', { ...STAND, name: 'RS06 PRO', TZ: 0.41, TW: 0.2, bw: 1.04, AX: -0.66, AY: 1.06, taps: 'steel', levers: true, side: [-0.66, 0.34, (b) => b.AZ + 0.0645], rear: [-0.771, 0.54, -0.771, 0.96], rearW: 0.22, web: onTrack(), exhaust: [-0.66, 1.1, -0.12],
  arm: { edge: [[-0.74, 1.0], [-0.76, 1.14, -0.64, 1.15], [-0.52, 1.12], [-0.22, 0.94], [0.34, 0.74], [0.6, 0.7], [0.72, 0.56], [0.93, 0.22], [0.93, 0.13, 0.84, 0.13], [0.66, 0.34], [0.52, 0.48], [0.34, 0.5], [-0.3, 0.76], [-0.46, 0.88], [-0.58, 0.72], [-0.66, 0.72]], plates: [[[0.3, 0.74], [0.58, 0.69], [0.7, 0.55], [0.84, 0.28], [0.78, 0.24], [0.64, 0.4], [0.48, 0.5], [0.34, 0.54]], [[-0.72, 1.0], [-0.73, 1.12, -0.63, 1.13], [-0.54, 1.1], [-0.44, 0.95], [-0.58, 0.75], [-0.65, 0.75]]], face: [[0.58, 0.44], [0.62, 0.5], [0.74, 0.36], [0.7, 0.32]], name: [0.02, 0.77, -0.37, 0.44], beam: [0.58, 0.6], pin: [0.56, 0.93], barrel: 0.44, taps: [0.7, 0.77], at: [-0.1, 0.78], foot: [-0.5, 0.34], ramZ: 0.25, long: 0.48, bolts: [[-0.62, 0.8], [-0.36, 0.94]] } });
export const createRS07 = make('rs07', { ...CAB, name: 'RS07 PRO', TZ: 0.39, TW: 0.19, bw: 1.0, AY: 1.06, darkFrame: true, levers: true, ...sideTag(-0.8, 0.5, 0.0605), web: onTrack(0.29, true),
  arm: { edge: [[-0.8, 1.02], [-0.8, 1.1, -0.7, 1.11], [0.1, 0.96], [0.42, 0.95], [0.52, 0.93], [0.62, 0.72], [0.78, 0.5], [0.93, 0.22], [0.93, 0.13, 0.84, 0.13], [0.66, 0.4], [0.5, 0.6], [0.36, 0.7], [0.1, 0.72], [0.02, 0.78], [0.02, 0.87], [-0.7, 1.0]], plates: [[[0.34, 0.94], [0.5, 0.92], [0.6, 0.71], [0.78, 0.46], [0.86, 0.28], [0.78, 0.24], [0.66, 0.44], [0.5, 0.66]]], name: [-0.3, 0.98, -0.165, 0.4], at: [0.08, 0.77], foot: [-0.7, 0.74], long: 0.56, pin: [0.48, 0.85], barrel: 0.34, ear: [[0.42, 0.72], [0.4, 0.92], [0.54, 0.91], [0.6, 0.72]], bar: [[-0.3, 0.87], [-0.3, 0.925], [0.06, 0.845], [0.06, 0.8]], bolts: [[0.3, 0.9], [0.4, 0.78]] } });
export const createRS10 = make('rs10', { ...CAB, name: 'RS10 PRO', TZ: 0.47, TW: 0.2, AZ: 0.42, bw: 1.16, AY: 1.08, wheels: true, blueArms: true, ...sideTag(-0.8, 0.62, 0.0605), web: (b) => [0.3, -0.765, 0.88, b.AZ + 0.06],
  arm: { edge: [[-0.8, 1.04], [-0.8, 1.13, -0.7, 1.13], [0.02, 0.96], [0.36, 0.94], [0.44, 0.94], [0.46, 1.0, 0.53, 1.0], [0.61, 0.99, 0.61, 0.91], [0.62, 0.72], [0.78, 0.5], [0.93, 0.22], [0.93, 0.13, 0.84, 0.13], [0.68, 0.34], [0.58, 0.46], [0.5, 0.7, 0.3, 0.75], [0.1, 0.79], [0.0, 0.85], [-0.7, 1.02]], name: [-0.34, 1.01, -0.22, 0.42], at: [0.1, 0.85], foot: [-0.7, 0.76], long: 0.56, pin: [0.53, 0.92], barrel: 0.38, bar: [[-0.28, 0.865], [-0.28, 0.92], [0.06, 0.85], [0.08, 0.81]], warn: [0.2, 0.89, -0.1], danger: [0.56, 0.74], bolts: [[0.36, 0.87]] } });
export const createRS20 = make('rs20', { ...CAB, name: 'RS20 PRO', TZ: 0.46, TW: 0.22, bw: 1.15, AY: 1.0, ...sideTag(-0.84, 0.5, 0.0645), web: onTrack(),
  arm: { edge: [[-0.8, 0.96], [-0.81, 1.09, -0.7, 1.09], [-0.52, 1.07], [0.3, 0.83], [0.46, 0.83], [0.58, 0.72], [0.78, 0.48], [0.93, 0.22], [0.93, 0.13, 0.84, 0.13], [0.64, 0.34], [0.5, 0.46], [0.34, 0.54], [-0.38, 0.78], [-0.52, 0.84], [-0.64, 0.74], [-0.7, 0.78]], plates: [[[0.26, 0.83], [0.45, 0.82], [0.57, 0.71], [0.78, 0.46], [0.86, 0.28], [0.78, 0.24], [0.64, 0.38], [0.5, 0.5], [0.34, 0.58]]], name: [-0.08, 0.815, -0.3, 0.56], at: [-0.1, 0.8], foot: [-0.56, 0.42], ramZ: 0.3, long: 0.48, pin: [0.46, 0.77], barrel: 0.34, ear: [[0.38, 0.62], [0.38, 0.82], [0.52, 0.8], [0.58, 0.64]], pipes: [[-0.66, 1.095], [-0.5, 1.08], [-0.1, 0.96], [0.28, 0.85]], clips: [[-0.4, 1.05], [0.1, 0.905]], danger: [0.4, 0.68], lamp: [0.42, 0.87], bolts: [[-0.56, 0.96], [-0.46, 0.9]] } });
