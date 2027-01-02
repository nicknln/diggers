// The tipper's load of soil. Where every clod goes was worked out by a physics run (tipper-run.js); this plays it back and dresses it up:
// a skin of earth over the packed soil in the tray and over the heap, lumps of every size on top, and crumbs and a little dust in the air.
import * as THREE from 'three';
import { RUN } from './tipper-run.js';

// Timing shared with the machine, in cycle time: 0 to 1 is 24 seconds
const ease = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * u * (u * (6 * u - 15) + 10); };
export const SECONDS = 24, FROM = 0.225, FPS = 12.5, tipAt = (t) => ease(t, 0.33, 0.5) - ease(t, 0.64, 0.76), dropAt = (t) => ease(t, 0.23, 0.31) - ease(t, 0.78, 0.85);

const unpack = () => { const raw = atob(RUN); let k = 0; const z = () => { let v = 0, s = 0, b; do { b = raw.charCodeAt(k++); v |= (b & 127) << s; s += 7; } while (b & 128); return v & 1 ? -(v + 1) / 2 : v / 2; };
  const n = z(), F = z(), size = new Float32Array(n), pos = new Float32Array(n * F * 3), way = new Float32Array(n * F);
  for (let i = 0; i < n; i++) { size[i] = z() / 5000; const a = z(), e = z(); for (let c = 0; c < 3; c++) { let p = z(), v = 0; for (let f = 0; f < F; f++) { if (f > a && f <= e) { v += z(); p += v; } pos[3 * (f * n + i) + c] = p * 0.003; } } }
  for (let f = 1; f < F; f++) for (let i = 0; i < n; i++) { const a = 3 * (f * n + i), b = a - 3 * n; way[f * n + i] = way[(f - 1) * n + i] + Math.hypot(pos[a] - pos[b], pos[a + 1] - pos[b + 1], pos[a + 2] - pos[b + 2]); }
  return { n, F, size, pos, way }; };

// tray: { x, y, z } of its hinge, deep and wide inside. All in metres, in the ground's own space
export function createSoil({ stage, ground, tray, phone }) {
  const { DIRT, hash, fbm, V } = stage, { n, F, size, pos, way } = unpack(), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), step = (v, a, b) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
  const group = new THREE.Group(); ground.add(group); const P = new Float32Array(n * 3), SP = new Float32Array(n), W = new Float32Array(n), loose = new Uint8Array(n);
  // Lumps: uneven, slightly flat, in the same earth as the skin
  const lump = (seed, detail) => { const g = new THREE.IcosahedronGeometry(1, detail), q = g.attributes.position, uv = g.attributes.uv, v = V(0, 0); for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); const k = 0.72 + 0.62 * fbm(v.x * 1.5 + seed * 7 + 9, v.y * 1.5 + v.z * 2.1 + 9, 3); q.setXYZ(i, v.x * k, v.y * k * 0.86, v.z * k); uv.setXY(i, uv.getX(i) * 0.35 + seed * 0.3, uv.getY(i) * 0.2); }
    g.deleteAttribute('normal'); const out = new Map(); { const key = (i) => `${q.getX(i).toFixed(3)},${q.getY(i).toFixed(3)},${q.getZ(i).toFixed(3)}`, a = V(0, 0), b = V(0, 0), c = V(0, 0), N = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i += 3) { a.fromBufferAttribute(q, i); b.fromBufferAttribute(q, i + 1).sub(a); c.fromBufferAttribute(q, i + 2).sub(a); b.cross(c); for (let j = i; j < i + 3; j++) { const o = out.get(key(j)) ?? V(0, 0); o.add(b); out.set(key(j), o); } } for (let i = 0; i < q.count; i++) out.get(key(i)).clone().normalize().toArray(N, 3 * i); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); } return g; };
  const LUMP = DIRT.clone(); LUMP.bumpScale = 3; LUMP.color.set('#ffffff').multiplyScalar(1.38); const tint = new THREE.Color(), KINDS = 3, lumps = Array.from({ length: KINDS }, (_, k) => { const o = new THREE.InstancedMesh(lump(k, phone ? 1 : 2), LUMP, Math.ceil(n / KINDS)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; group.add(o); return o; });
  const shade = (o, i, s) => { const l = 0.78 + 0.5 * hash(s, 7); o.setColorAt(i, tint.setRGB(l, l * (0.97 + 0.05 * hash(s, 8)), l * (0.93 + 0.1 * hash(s, 9)))); };
  // Crumbs: small bits that travel with each clod, tucked in while it is packed and shaken loose in the air
  const EACH = phone ? 5 : 12, REST = phone ? 2 : 4, bits = new THREE.InstancedMesh(lump(5, 0), LUMP, n * EACH); bits.castShadow = bits.receiveShadow = true; bits.frustumCulled = false; group.add(bits);
  for (let i = 0; i < n; i++) shade(lumps[i % KINDS], Math.floor(i / KINDS), i); for (let i = 0; i < n * EACH; i++) shade(bits, i, i + 0.5);
  const q0 = new THREE.Quaternion(), axis = V(0, 0), at = V(0, 0), big = V(0, 0), m = new THREE.Matrix4(), AX = Array.from({ length: n }, (_, i) => V(hash(i, 21) - 0.5 + 0.8, hash(i, 22) - 0.5, hash(i, 23) - 0.5).normalize());

  // The same earth laid on from three sides, so steep faces aren't streaky. It moves along with the soil under it
  const earth = () => { const m = DIRT.clone(), slide = { value: 0 }; m.bumpMap = null; m.customProgramCacheKey = () => 'tipper-earth'; m.onBeforeCompile = (s) => { s.uniforms.uSlide = slide; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt, vFace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vFace = normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nvarying vec3 vAt, vFace; uniform float uSlide; vec3 wSide;\nvec3 earthAt(vec3 p) { return texture2D(map, p.zy).rgb * wSide.x + texture2D(map, p.xz).rgb * wSide.y + texture2D(map, p.xy).rgb * wSide.z; }')
        .replace('#include <map_fragment>', 'vec3 eP = (vAt - vec3(0.0, 0.0, uSlide)) * 1.25; wSide = pow(abs(normalize(vFace)), vec3(4.0)); wSide /= wSide.x + wSide.y + wSide.z; diffuseColor.rgb *= 0.72 * earthAt(eP) + 0.36 * earthAt(eP * 3.7 + 0.31);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float lumpy = dot(earthAt(eP), vec3(1.0)) + 0.5 * dot(earthAt(eP * 3.7 + 0.31), vec3(1.0)); vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), R1 = cross(dy, normal), R2 = cross(normal, dx); float det = dot(dx, R1); vec3 g = sign(det) * (clamp(dFdx(lumpy), -0.3, 0.3) * R1 + clamp(dFdy(lumpy), -0.3, 0.3) * R2); normal = normalize(abs(det) * normal - 0.011 * g); }'); }; return { m, slide }; };
  // A skin of earth: heights over a grid, taken from the tops of the clods under it
  const skin = (nx, nz, x0, x1, z0, z1, floor, parent, face = false) => { const g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position, uv = g.attributes.uv, H = new Float32Array(p.count), T = new Float32Array(p.count), dx = (x1 - x0) / nx, dz = (z1 - z0) / nz, grit = new Float32Array(p.count), look = earth(), o = new THREE.Mesh(g, look.m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; parent.add(o);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i, x = x0 + i * dx, z = z0 + (face ? Math.min(j, nz - 1) : j) * dz; p.setXYZ(k, x, floor, z); uv.setXY(k, x * 1.2, z * 1.2); grit[k] = 0.02 * (fbm(x * 16 + 40, z * 16 + 40, 3) - 0.45); } g.setIndex(Array.from({ length: nx * nz }, (_, c) => { const a = Math.floor(c / nx) * (nx + 1) + c % nx, b = a + nx + 1; return [a, b, a + 1, b, b + 1, a + 1]; }).flat());
    return { o, slide: look.slide, clear: () => H.fill(floor), add: (x, y, z, r, w) => { const R = r * 2.1, i0 = Math.max(0, Math.ceil((x - R - x0) / dx)), i1 = Math.min(nx, Math.floor((x + R - x0) / dx)), j0 = Math.max(0, Math.ceil((z - R - z0) / dz)), j1 = Math.min(nz, Math.floor((z + R - z0) / dz)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const a = x0 + i * dx - x, b = z0 + j * dz - z, d = (a * a + b * b) / (R * R); if (d < 1) { const h = floor + (y + r * (1.15 * Math.sqrt(1 - d) - 0.8) - floor) * w, k = j * (nx + 1) + i; if (h > H[k]) H[k] = h; } } },
      done: () => { const row = nx + 1; for (let pass = 0; pass < 2; pass++) { for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const k = j * row + i, l = i ? k - 1 : k, r = i < nx ? k + 1 : k, u = j ? k - row : k, d = j < nz - face ? k + row : k; T[k] = (2 * H[k] + H[l] + H[r] + H[u] + H[d]) / 6; } H.set(T); } for (let k = 0; k < H.length; k++) p.setY(k, face && k >= nz * row ? floor : H[k] + grit[k] * clamp((H[k] - floor - 0.03) * 14)); p.needsUpdate = true; g.computeVertexNormals(); },
      height: (x, z) => { const i = Math.round((x - x0) / dx), j = Math.round((z - z0) / dz); return i < 0 || j < 0 || i > nx || j > nz ? floor : H[j * (nx + 1) + i]; } }; };
  const bed = new THREE.Group(); group.add(bed); const K = phone ? 0.6 : 1;
  const load = skin(Math.round(72 * K), Math.round(60 * K), tray.x - tray.wide / 2, tray.x + tray.wide / 2, -tray.deep, -0.022, 0.03, bed, true), heap = skin(Math.round(130 * K), Math.round(80 * K), tray.x - 1.5, tray.x + 1.5, tray.z - 0.02, tray.z + 1.75, -0.05, group);

  // A little dust where it lands, gone again in a couple of seconds
  const puff = stage.dust(group, SECONDS, '#a98a68', Array.from({ length: phone ? 12 : 22 }, (_, i) => [0.408 + 0.06 * hash(i, 61), tray.x + 1.2 * (hash(i, 62) - 0.5), 0.05 + 0.1 * hash(i, 63), tray.z + 0.25 + 0.55 * hash(i, 64), 0.3 + 0.3 * hash(i, 65), 0.1 + 0.1 * hash(i, 66)]));
  let had = null;
  // t: cycle time. tip: how far over the tray is, in radians
  return { group, draw: (t, tip) => { const key = t + ' ' + tip; if (key === had) return; had = key;
    const f = clamp((t - FROM) * SECONDS * FPS, 0, F - 1.001), f1 = Math.floor(f), u = f - f1, a = 3 * n * Math.max(0, f1 - 1), b = 3 * n * f1, c = 3 * n * (f1 + 1), d = 3 * n * Math.min(F - 1, f1 + 2), u2 = u * u, u3 = u2 * u, wa = (-u3 + 2 * u2 - u) / 2, wb = (3 * u3 - 5 * u2 + 2) / 2, wc = (-3 * u3 + 4 * u2 + u) / 2, wd = (u3 - u2) / 2, C = Math.cos(tip), S = Math.sin(tip);
    bed.position.set(0, tray.y, tray.z); bed.rotation.x = tip; load.clear(); heap.clear(); let inTray = 0, gone = 0; const low = [];
    for (let i = 0; i < n; i++) { const j = 3 * i; for (let k = j; k < j + 3; k++) P[k] = wa * pos[a + k] + wb * pos[b + k] + wc * pos[c + k] + wd * pos[d + k];
      SP[i] = Math.hypot(pos[c + j] - pos[b + j], pos[c + j + 1] - pos[b + j + 1], pos[c + j + 2] - pos[b + j + 2]) * FPS; const y = P[j + 1] - tray.y, z = P[j + 2] - tray.z, ly = y * C + z * S, lz = -y * S + z * C;
      if (lz < 0.05 && ly > -0.02) { loose[i] = 0; inTray++; load.add(P[j], ly, lz, size[i], 1); gone += lz; W[i] = 0; } else { loose[i] = 1; W[i] = step(SP[i], 0.9, 2.0); low.push(i); } }
    // the heap builds from the bottom: a clod only counts once something holds it up
    low.sort((p, q) => P[3 * p + 1] - P[3 * q + 1]); for (const i of low) { const j = 3 * i; if (P[j + 1] - Math.max(0, heap.height(P[j], P[j + 2])) < size[i] * 1.9) heap.add(P[j], P[j + 1] - 0.05 * (1 - step(P[j + 1], 0.03, 0.1)), P[j + 2], size[i], 1 - step(SP[i], 0.5, 1.6)); }
    load.o.visible = inTray > 0; if (inTray) { load.slide.value = gone / inTray + 0.5; load.done(); } heap.done(); let crumbs = 0; const count = [0, 0, 0];
    for (let i = 0; i < n; i++) { const j = 3 * i, r = size[i], x = P[j], y = P[j + 1], z = P[j + 2]; let over; if (loose[i]) over = y + r - heap.height(x, z); else { const py = y - tray.y, pz = z - tray.z; over = py * C + pz * S + r - load.height(x, -py * S + pz * C); }
      if (over < r * 0.1) continue; // buried
      const turn = (way[f1 * n + i] + (way[(f1 + 1) * n + i] - way[f1 * n + i]) * u) / r * 0.55 + i, k = i % KINDS; q0.setFromAxisAngle(AX[i], turn); const s = r * (1.1 + W[i] * (0.75 * hash(i, 41) ** 1.5 - 0.5)); m.compose(at.set(x, y, z), q0, big.set(s, s * (0.75 + 0.3 * hash(i, 3)), s * (0.8 + 0.35 * hash(i, 5)))); lumps[k].setMatrixAt(count[k]++, m);
      const fly = W[i], many = fly > 0.05 ? EACH : REST; for (let e = 0; e < many; e++) { const h = i * EACH + e, far = r * (1.0 + 3.4 * fly * hash(h, 33)), g1 = hash(h, 31) * 6.283, g2 = hash(h, 32) * 2 - 1, fl = Math.sqrt(1 - g2 * g2), sz = 0.003 + r * (0.2 + 0.3 * fly) * hash(h, 34) ** 2.4; m.compose(at.set(x + far * fl * Math.cos(g1), Math.max(sz * 0.5, y + far * g2), z + far * fl * Math.sin(g1)), q0, big.set(sz, sz, sz)); bits.setMatrixAt(crumbs++, m); } }
    lumps.forEach((o, k) => { o.count = count[k]; o.instanceMatrix.needsUpdate = true; }); bits.count = crumbs; bits.instanceMatrix.needsUpdate = true; puff(t); } };
}
