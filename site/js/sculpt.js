// Sculpting: a shape is a function that gives the distance from any point to its surface (below 0 inside).
// Shapes blend into each other like clay, and sculpt() wraps the result in one smooth skin with soft shading in the hollows.
import * as THREE from 'three';

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, step = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); }, bell = (v, at, wide) => Math.exp(-(((v - at) / wide) ** 2));
export const join = (a, b, k) => { const h = k - Math.abs(a - b); return h > 0 ? Math.min(a, b) - h * h / (4 * k) : Math.min(a, b); }, carve = (a, b, k) => -join(-a, b, k), both = (a, b, k) => -join(-a, -b, k);
// A limb from a to b, thick at each end as given. An egg with its middle and three half-widths
export const limb = (ax, ay, az, r, bx, by, bz, s) => { const ux = bx - ax, uy = by - ay, uz = bz - az, l = 1 / (ux * ux + uy * uy + uz * uz); return (x, y, z) => { x -= ax; y -= ay; z -= az; const h = clamp((x * ux + y * uy + z * uz) * l); return Math.hypot(x - ux * h, y - uy * h, z - uz * h) - r - (s - r) * h; }; };
export const egg = (cx, cy, cz, a, b, c) => (x, y, z) => { x = (x - cx) / a; y = (y - cy) / b; z = (z - cz) / c; const k = Math.hypot(x, y, z); return k < 1e-4 ? -Math.min(a, b, c) : k * (k - 1) / Math.hypot(x / a, y / b, z / c); };
export const clay = (list) => { const n = list.length, f = list.map((l) => l[0]), k = list.map((l) => l[1] ?? 0.02); return (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < n; i++) d = join(d, f[i](x, y, z), k[i]); return d; }; };
const T = new Float32Array(4096); { let s = 7; for (let i = 0; i < 4096; i++) { s = (s * 16807) % 2147483647; T[i] = s / 2147483647; } }
const cell = (i, j, k) => T[(i * 73 + j * 157 + k * 1129) & 4095];
export const noise = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); x -= i; y -= j; z -= k; x *= x * (3 - 2 * x); y *= y * (3 - 2 * y); z *= z * (3 - 2 * z); const m = (a, b, t) => a + (b - a) * t; return m(m(m(cell(i, j, k), cell(i + 1, j, k), x), m(cell(i, j + 1, k), cell(i + 1, j + 1, k), x), y), m(m(cell(i, j, k + 1), cell(i + 1, j, k + 1), x), m(cell(i, j + 1, k + 1), cell(i + 1, j + 1, k + 1), x), y), z); };
export const crease = (x, y, z) => { const k = 2 * noise(x, y, z) - 1, n = 1.12 - Math.sqrt(k * k + 0.0144); return n * n; };

// size: how fine the skin is, in metres. hollow: what shades it (itself unless given). tag: two numbers to keep for each point
export function sculpt(f, [x0, y0, z0], [x1, y1, z1], size, { hollow = f, deep = 1, fine = size * 0.4, tag, tint } = {}) {
  const nx = Math.ceil((x1 - x0) / size) + 1, ny = Math.ceil((y1 - y0) / size) + 1, nz = Math.ceil((z1 - z0) / size) + 1, D = new Float32Array(nx * ny * nz), B = 6, far = size * B * 1.25, at = (i, j, k) => i + nx * (j + ny * k);
  for (let c = 0; c < nz; c += B) for (let b = 0; b < ny; b += B) for (let a = 0; a < nx; a += B) { const d = f(x0 + (a + B / 2) * size, y0 + (b + B / 2) * size, z0 + (c + B / 2) * size), skip = Math.abs(d) > far; for (let k = c; k < Math.min(nz, c + B); k++) for (let j = b; j < Math.min(ny, b + B); j++) for (let i = a; i < Math.min(nx, a + B); i++) D[at(i, j, k)] = skip ? d : f(x0 + i * size, y0 + j * size, z0 + k * size); }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let m = 0; for (let c = 0; c < 8; c++) { v[c] = D[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v[c] < 0) m |= 1 << c; } if (!m || m === 255) continue; let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; } id[at(i, j, k)] = P.length / 3; P.push(x0 + (i + x / n) * size, y0 + (j + y / n) * size, z0 + (k + z / n) * size); }
  const quad = (a, b, c, d, flip) => flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const d = D[at(i, j, k)] < 0; if (d !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !d); if (d !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !d); if (d !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !d); }
  const n = P.length / 3, N = new Float32Array(3 * n), C = new Float32Array(3 * n), A = tag && new Float32Array(2 * n);
  for (let i = 0; i < n; i++) { let x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2], d = f(x, y, z), a = f(x + fine, y, z) - d, b = f(x, y + fine, z) - d, c = f(x, y, z + fine) - d, l = Math.hypot(a, b, c) || 1; const go = clamp(d * fine / l, -size, size); x -= go * a / l; y -= go * b / l; z -= go * c / l;
    a = f(x + fine, y, z) - f(x - fine, y, z); b = f(x, y + fine, z) - f(x, y - fine, z); c = f(x, y, z + fine) - f(x, y, z - fine); l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; P[3 * i] = x; P[3 * i + 1] = y; P[3 * i + 2] = z; N[3 * i] = a; N[3 * i + 1] = b; N[3 * i + 2] = c;
    let dark = 0; for (const [h, w] of [[0.006, 0.5], [0.018, 0.3], [0.045, 0.24], [0.1, 0.16]]) dark += w * clamp((h - hollow(x + a * h, y + b * h, z + c * h)) / h); const s = clamp(1 - deep * dark, 0.12, 1), t = tint ? tint(x, y, z) : 1; C[3 * i] = s * t; C[3 * i + 1] = s ** 1.08 * t; C[3 * i + 2] = s ** 1.14 * t; if (tag) { const q = tag(x, y, z); A[2 * i] = q[0]; A[2 * i + 1] = q[1]; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); if (tag) g.setAttribute('aTag', new THREE.BufferAttribute(A, 2)); g.setIndex(I); return g;
}

// A surface whose colour, roughness and fine bumps are worked out from where each dot sits. paint is a few lines of GLSL that may
// change: c (colour), rough, and h (height of the fine texture, in metres). p is the point and tag its two kept numbers
export const painted = (colour, rough, paint, more = {}) => { const { tagged, ...rest } = more, m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: rough, vertexColors: true, specularIntensity: 0.4, ...rest }), k = new THREE.Color(colour); m.customProgramCacheKey = () => paint + !!tagged;
  m.onBeforeCompile = (s) => { s.uniforms.uBase = { value: k };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; varying vec2 vTag; ${tagged ? 'attribute vec2 aTag;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvAt = position; vTag = ${tagged ? 'aTag' : 'vec2(0.0)'};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vAt; varying vec2 vTag; uniform vec3 uBase; float gRough, gH;
      float ha(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float no(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(ha(i), ha(i + vec3(1,0,0)), f.x), mix(ha(i + vec3(0,1,0)), ha(i + vec3(1,1,0)), f.x), f.y), mix(mix(ha(i + vec3(0,0,1)), ha(i + vec3(1,0,1)), f.x), mix(ha(i + vec3(0,1,1)), ha(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float st(float a, float b, float v) { return smoothstep(a, b, v); }
      float ln(float v, float at, float w) { float e = fwidth(v); return 1.0 - smoothstep(w - e, w + e, abs(v - at)); }
      float bd(float v, float a, float b) { float e = fwidth(v) * 0.7; return smoothstep(a - e, a + e, v) - smoothstep(b - e, b + e, v); }`)
    .replace('#include <color_fragment>', `vec3 p = vAt + 20.0, q = vAt, c = uBase; float near = clamp(1.5 - 1300.0 * length(fwidth(vAt)), 0.0, 1.0); // the finest texture only shows close up, or it would shimmer
       vec2 tag = vTag; float rough = roughness, h = 0.0; ${paint}\n gRough = rough; gH = h; diffuseColor.rgb = c;\n#ifdef USE_COLOR\n diffuseColor.rgb *= vColor;\n#endif`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1), keep = clamp(0.0009 / max(length(fwidth(vAt)), 1e-6), 0.0, 1.0); vec3 g = sign(det) * (dFdx(gH) * r1 + dFdy(gH) * r2); normal = normalize(abs(det) * normal - keep * g); }`); };
  return m; };
