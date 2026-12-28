/* Violino che si costruisce da solo: disegno su carta -> schizzo 3D -> legno -> montaggio.
   Misure in centimetri: x larghezza, y lunghezza (0 = fondo della cassa), z spessore verso chi guarda. */
(() => {
const T = window.THREE, stage = document.getElementById('scena');
if (!T || !stage) return;
let gl;
try { gl = new T.WebGLRenderer({ canvas: stage, antialias: true, alpha: true }); } catch { document.body.classList.add('senza3d'); return; }

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k), step = (t, a, b) => ease(cl((t - a) / (b - a)));
const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
let seed = 11; const R = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const small = matchMedia('(max-width:899px)').matches;

/* ---------- forma della cassa ---------- */
const bez = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(j => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * d[j]); });
const LOW = [...bez([0, 0], [5.6, 0], [10.4, 2.5], [10.4, 8], 34), ...bez([10.4, 8], [10.4, 11.2], [8.5, 12.3], [9.2, 14.1], 20).slice(1)];
const MID = [...bez([9.05, 14.6], [6.6, 14.5], [5.5, 16.2], [5.5, 18.6], 18), ...bez([5.5, 18.6], [5.5, 20.8], [6.1, 22.3], [7.6, 22.5], 16).slice(1)];
const UPP = [...bez([7.75, 23], [7.05, 24.7], [8.4, 25.6], [8.4, 28.4], 18), ...bez([8.4, 28.4], [8.4, 32.6], [5.2, 35.5], [0, 35.5], 30).slice(1)];
const HALF = [...LOW, ...MID, ...UPP], LOOP = [...HALF, ...HALF.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
const spine = y => 6 + y / 35.5 * 23;
const inset = ([x, y], d) => { const s = spine(y), dx = x, dy = y - s, l = Math.hypot(dx, dy) || 1; return [x - dx / l * d, y - dy / l * d]; };
const EFFE = [...bez([2.62, 19.65], [2.95, 20.75], [3.95, 20.3], [3.85, 18.6], 20), ...bez([3.85, 18.6], [3.78, 17.6], [3.95, 16.8], [4, 16], 14).slice(1)];
const EFFE2 = [...EFFE, ...EFFE.slice(0, -1).reverse().map(([x, y]) => [8 - x, 32 - y])];

/* ---------- legni disegnati ---------- */
const PX = small ? 32 : 50, TW = 22, TH = 36.5;
const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };
const tex = (c, col = true) => { const t = new T.CanvasTexture(c); if (col) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const cmSpace = (g, w, h) => { g.setTransform(w / TW, 0, 0, -h / TH, w / 2, h - .5 * h / TH); };
const trace = (g, p, close) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); close && g.closePath(); };
const purfle = g => { g.lineJoin = 'round'; const p = LOOP.map(q => inset(q, .48)); for (const [w, c] of [[.15, '#1c0f08'], [.06, '#d9ac6c']]) { g.strokeStyle = c; g.lineWidth = w; trace(g, p, 1); g.stroke(); } };
const wear = (g, w, h, a, b) => { const r = g.createRadialGradient(w / 2, h * .54, w * .08, w / 2, h * .54, h * .56); r.addColorStop(0, a); r.addColorStop(1, b); g.fillStyle = r; g.fillRect(0, 0, w, h); };
const spruce = (varn, bump) => canvas(TW * PX, TH * PX, (g, w, h) => {
  g.fillStyle = bump ? '#999' : varn ? '#c67a32' : '#e6c793'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w;) { const d = Math.abs(x / w - .5), gap = PX * (.05 + d * .13) * (.7 + R() * .6), k = R(), l = g.createLinearGradient(x, 0, x + gap, 0); const c = bump ? '0,0,0' : varn ? '88,38,10' : '150,100,48'; l.addColorStop(0, `rgba(${c},0)`); l.addColorStop(.8, `rgba(${c},${.2 + k * .34})`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.fillRect(x, 0, gap + 1, h); x += gap; }
  for (let i = 0; i < 9000; i++) { g.fillStyle = R() < .5 ? 'rgba(255,214,150,.07)' : 'rgba(70,28,8,.08)'; g.fillRect(R() * w, R() * h, 1, 14 + R() * 70); }
  if (varn && !bump) { wear(g, w, h, 'rgba(255,186,92,.30)', 'rgba(74,22,4,.46)'); cmSpace(g, w, h); purfle(g); g.strokeStyle = 'rgba(30,12,4,.5)'; g.lineWidth = .16; for (const s of [1, -1]) { trace(g, EFFE2.map(([x, y]) => [x * s, y])); g.stroke(); } }
});
const maple = (varn, bump) => canvas(TW * PX, TH * PX, (g, w, h) => {
  g.fillStyle = bump ? '#999' : varn ? '#ad5a26' : '#d9ae76'; g.fillRect(0, 0, w, h);
  // marezzatura: onde chiare e scure, a specchio rispetto alla giunta
  // disegnate in piccolo e ingrandite: i bordi vengono morbidi senza filtri
  g.imageSmoothingQuality = 'high'; g.drawImage(canvas(w / 8 | 0, h / 8 | 0, (q, a, b) => { const u = PX / 8; let y = -b * .1; while (y < b * 1.1) { const th = u * (.28 + R() * .5), tilt = u * 1.6, dark = R() < .5, al = .14 + R() * .34; for (const s of [-1, 1]) { q.fillStyle = bump ? `rgba(0,0,0,${al * .3})` : dark ? `rgba(66,20,4,${varn ? al : al * .4})` : `rgba(255,184,98,${al * .8})`; q.beginPath(); q.moveTo(a / 2, y); const n = 6; for (let i = 1; i <= n; i++) q.lineTo(a / 2 + s * a / 2 * i / n, y + tilt * i / n + (R() - .5) * u * .3); for (let i = n; i >= 0; i--) q.lineTo(a / 2 + s * a / 2 * i / n, y + th * (.5 + R()) + tilt * i / n); q.fill(); } y += th * 1.25; } }), 0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(60,20,5,${.06 + R() * .12})`; g.fillRect(R() * w, R() * h, 1, 4 + R() * 16); }
  if (varn && !bump) { wear(g, w, h, 'rgba(255,170,80,.22)', 'rgba(70,18,4,.42)'); g.fillStyle = 'rgba(50,14,4,.6)'; g.fillRect(w / 2 - 1, 0, 2, h); cmSpace(g, w, h); purfle(g); }
});
const ebony = canvas(512, 512, (g, w, h) => { g.fillStyle = '#1d1815'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = R() < .3 ? `rgba(120,88,62,${R() * .16})` : `rgba(0,0,0,${R() * .3})`; g.fillRect(R() * w, R() * h, 1 + R(), 40 + R() * 200); } });
const holes = canvas(TW * PX, TH * PX, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); cmSpace(g, w, h); g.fillStyle = '#000'; const n = EFFE2.length - 1; for (const s of [1, -1]) { EFFE2.forEach(([x, y], i) => { const r = .07 + .27 * Math.sin(PI * i / n) ** 1.3; g.beginPath(); g.arc(x * s, y, r, 0, 7); g.fill(); }); g.beginPath(); g.arc(2.5 * s, 19.35, .36, 0, 7); g.fill(); g.beginPath(); g.arc(5.5 * s, 12.65, .44, 0, 7); g.fill(); g.fillRect(4 * s - .5, 15.97, 1, .07); } });

/* ---------- materiali: ogni pezzo passa da carta a legno con una spazzata ---------- */
const sketch = (m, part) => { m.side = T.DoubleSide; m.onBeforeCompile = s => { s.uniforms.uR = part.uR; s.uniforms.uY = part.uY;
  s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
  s.fragmentShader = 'varying vec3 vP;uniform float uR;uniform vec2 uY;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
  if(uR<1.){float e=(vP.y-uY.x)/(uY.y-uY.x);e+=.05*sin(vP.x*2.3+vP.y*1.1)+.03*sin(vP.x*7.1-vP.z*5.);float f=uR*1.3-.14;
   float nv=abs(dot(normalize(vNormal),normalize(vViewPosition)));
   float hatch=step(fract((gl_FragCoord.x+gl_FragCoord.y)/9.),.13)*(1.-smoothstep(.45,.8,nv));
   vec3 pap=mix(vec3(1.05,1.03,.99),vec3(.2,.2,.22),max(1.-smoothstep(.1,.28,nv),hatch*.45));
   float k=1.-smoothstep(f-.05,f,e);float line=smoothstep(f-.09,f-.03,e)*(1.-smoothstep(f-.03,f+.02,e));
   gl_FragColor.rgb=mix(mix(pap,gl_FragColor.rgb,k),vec3(.16,.13,.11),line*.55);}`); }; m.customProgramCacheKey = () => 'schizzo'; return m; };
const TX = { sp: tex(spruce(1)), spB: tex(spruce(1, 1), false), mp: tex(maple(1)), mpB: tex(maple(1, 1), false), mr: tex(maple(0)), eb: tex(ebony), fo: tex(holes, false), sr: tex(spruce(0)) };
[TX.mp, TX.mpB, TX.mr, TX.eb, TX.sr].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; });
const MAT = {
  top: () => new T.MeshPhysicalMaterial({ map: TX.sp, bumpMap: TX.spB, bumpScale: .6, alphaMap: TX.fo, alphaTest: .5, roughness: .42, clearcoat: .75, clearcoatRoughness: .16 }),
  maple: () => new T.MeshPhysicalMaterial({ map: TX.mp, bumpMap: TX.mpB, bumpScale: .3, roughness: .36, clearcoat: .85, clearcoatRoughness: .14 }),
  raw: () => new T.MeshStandardMaterial({ map: TX.mr, roughness: .62 }),
  spruce: () => new T.MeshStandardMaterial({ map: TX.sr, roughness: .8 }),
  ebony: () => new T.MeshPhysicalMaterial({ map: TX.eb, roughness: .38, clearcoat: .35, clearcoatRoughness: .3 }),
  metal: () => new T.MeshStandardMaterial({ color: '#cfd0d2', metalness: 1, roughness: .24 }),
  brass: () => new T.MeshStandardMaterial({ color: '#d5a94e', metalness: 1, roughness: .28 })
};

/* ---------- geometria ---------- */
const skin = (rows, closed, flip) => { const n = rows[0].length, p = [], uv = [], ix = []; rows.forEach(r => r.forEach(([x, y, z]) => { p.push(x, y, z); uv.push((x + z * .35 + TW / 2) / TW, (y + .5) / TH); }));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < (closed ? n : n - 1); j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; flip ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
const plateUV = g => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + TW / 2) / TW, (p.getY(i) + .5) / TH); return g; };
const arch = s => s > .93 ? mix(.06, .15, (s - .93) / .07) : .06 + 1.42 * (.5 + .5 * Math.cos(PI * (s / .93) ** 1.12));
// la bombatura segue un contorno addolcito, così le punte non lasciano pieghe sulla tavola
const LEN = LOOP.map(([x, y]) => Math.hypot(x, y - spine(y))), SOFT = LEN.map((_, i) => { let a = 0, b = 0; for (let j = -34; j <= 34; j++) { const n = (i + j + LOOP.length) % LOOP.length, d = LOOP[n][1] - LOOP[i][1], e = LOOP[n][0] - LOOP[i][0], w = Math.exp(-(d * d + e * e * .3) / 9); a += w * LEN[n]; b += w; } return a / b; });
const plate = d => { const rows = [], at = (s, h, out = 0) => LOOP.map((q, i) => { const c = spine(q[1]), o = out ? inset(q, -out) : q, z = h.call ? h(mix(cl(s * LEN[i] / SOFT[i]), s, step(s, .82, 1))) : h; return [mix(0, o[0], s), mix(c, o[1], s), d * (1.9 + z)]; });
  for (let i = 0; i <= 26; i++) rows.push(at((i / 26) ** .85, arch));
  rows.push(at(1, .06, .07), at(1, -.13, .11), at(1, -.32, .07), at(1, -.4)); for (let i = 12; i >= 0; i--) rows.push(at(i / 12.6, s => Math.max(-.4, arch(s) - .42)));
  return plateUV(skin(rows, true, d < 0)); };
const rib = (pts, sx) => { const q = pts.map(p => inset(p, .3)); return skin([-1.52, -.5, .5, 1.52].map(z => q.map(([x, y]) => [x * sx, y, z])), false, sx < 0); };
const box = (w, h, d, x, y, z, rz = 0) => new T.BoxGeometry(w, h, d).rotateZ(rz).translate(x, y, z);
const rod = (a, b, r0, r1 = r0, seg = 14) => { const d = b.clone().sub(a), g = new T.CylinderGeometry(r1, r0, d.length(), seg); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); const m = a.clone().add(b).multiplyScalar(.5); return g.translate(m.x, m.y, m.z); };
const crown = y => 2.95 + (48.5 - y) * 2 / 27;
const ys = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
const cap = r => { const c = [0, 1, 2].map(j => r.reduce((s, p) => s + p[j], 0) / r.length); return r.map(() => c); };
const neck = () => { const rows = ys(35.15, 48.7, 40).map(y => { const u = cl((y - 35.15) / 3.4), w = mix(1.75, 1.22, cl((y - 35.15) / 13)), top = crown(y) - .9, d = mix(1.65, 1.35, u) + 3.25 * (1 - u) ** 2.3, r = [[-w, y, top], [w, y, top], [w, y, top]]; for (let i = 1; i < 18; i++) { const a = PI * i / 18; r.push([Math.cos(a) * w * (1 - .18 * (1 - u) * Math.sin(a)), y, top - Math.sin(a) ** .8 * d]); } r.push([-w, y, top]); return r; }); return skin([cap(rows[0]), ...rows, cap(rows.at(-1))], true); };
const board = () => { const rows = ys(21.5, 48.5, 20).map(y => { const w = mix(2.1, 1.2, (y - 21.5) / 27), c = crown(y), r = []; for (let i = 0; i <= 14; i++) { const x = mix(-w, w, i / 14); r.push([x, y, c - x * x / 8.4]); } const e = c - w * w / 8.4; r.push([w, y, e], [w, y, c - .9], [w, y, c - .9], [-w, y, c - .9], [-w, y, c - .9], [-w, y, e]); return r; }); return skin([cap(rows[0]), rows[0], ...rows, rows.at(-1), cap(rows.at(-1))], true, true); };
const pegbox = () => skin(ys(48.5, 55.3, 26).map(y => { const u = (y - 48.5) / 6.8, w = mix(1.24, .84, u), t = w - .4, f = mix(2.15, 1, u), b = .72 - 1.95 * u ** 1.6, fl = Math.min(f, b + .55 + (u > .86 ? (u - .86) * 14 : 0) + (u < .08 ? 2 * (1 - u / .08) : 0)); return [[-w, y, f], [-w, y, b + .3], [-w * .8, y, b + .06], [0, y, b - .04], [w * .8, y, b + .06], [w, y, b + .3], [w, y, f], [w, y, f], [t, y, f], [t, y, f], [t, y, fl], [t, y, fl], [-t, y, fl], [-t, y, fl], [-t, y, f], [-t, y, f], [-w, y, f]]; }), true, true);
const VC = [56.6, .55], volR = a => 2.34 * Math.exp(-.118 * a);
const volute = () => { const n = 170, A = 2.55 * 2 * PI, rows = []; for (let i = 0; i <= n; i++) { const a = A * i / n, f = a + PI * 1.25, r = volR(a), ri = r * .5, w = mix(.84, 2, (i / n) ** .85), P = (q, x) => [x, VC[0] + Math.cos(f) * q, VC[1] + Math.sin(f) * q]; rows.push([P(ri, -w), P(r - .13, -w), P(r - .13, -w), P(r, -w + .13), P(r, -w + .13), P(r - .1 * r / 2.3, -w * .5), P(r, 0), P(r - .1 * r / 2.3, w * .5), P(r, w - .13), P(r, w - .13), P(r - .13, w), P(r - .13, w), P(ri, w), P(ri, w)]); } return skin(rows, true); };
const pegGeo = (y, z, s) => { const p = [[.0, -1.7], [.25, -1.7], [.33, 1.3], [.33, 1.75], [.47, 1.8], [.5, 1.92], [.42, 2.05], [.27, 2.2], [.24, 2.5]].map(([a, b]) => new T.Vector2(a, b)); const g = new T.LatheGeometry(p, 20), h = new T.SphereGeometry(1, 24, 16); h.scale(.32, .82, .98).translate(0, 3.15, 0); return [g, h].map(q => q.rotateZ(-s * PI / 2).translate(0, y, z)); };
const tail = () => { const rows = ys(1, 10.6, 24).map(y => { const u = (y - 1) / 9.6, w = mix(.95, 2.15, u ** .8), c = mix(3.35, 5.4, u), r = []; for (let i = 0; i <= 12; i++) { const x = mix(-w, w, i / 12); r.push([x, y, c - x * x / 5.6]); } const e = c - w * w / 5.6; r.push([w, y, e], [w, y, e - .3], [w, y, e - .3], [-w, y, e - .3], [-w, y, e - .3], [-w, y, e]); return r; }); return skin([cap(rows[0]), rows[0], ...rows, rows.at(-1), cap(rows.at(-1))], true, true); };
const bridge = () => { const s = new T.Shape(); s.moveTo(-2.15, 0); s.lineTo(-2.12, .22); s.quadraticCurveTo(-1.45, .4, -1.3, .95); s.quadraticCurveTo(-1.3, 1.35, -1.95, 1.55); s.quadraticCurveTo(-2.2, 1.75, -1.95, 2.05); s.quadraticCurveTo(-1.7, 2.4, -1.78, 3.1); s.quadraticCurveTo(0, 3.92, 1.78, 3.1); s.quadraticCurveTo(1.7, 2.4, 1.95, 2.05); s.quadraticCurveTo(2.2, 1.75, 1.95, 1.55); s.quadraticCurveTo(1.3, 1.35, 1.3, .95); s.quadraticCurveTo(1.45, .4, 2.12, .22); s.lineTo(2.15, 0); s.lineTo(1.1, 0); s.quadraticCurveTo(.85, .75, 0, .78); s.quadraticCurveTo(-.85, .75, -1.1, 0); s.closePath();
  const h = new T.Path(); h.moveTo(0, 1.35); h.bezierCurveTo(-.75, 1.9, -.5, 2.5, 0, 2.15); h.bezierCurveTo(.5, 2.5, .75, 1.9, 0, 1.35); s.holes.push(h);
  for (const d of [-1, 1]) { const k = new T.Path(); k.absellipse(d * 1.25, 2, .42, .2, 0, 2 * PI, false, d * .5); s.holes.push(k); }
  const g = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .035, bevelThickness: .05, bevelSegments: 2, curveSegments: 14 }); g.applyMatrix4(new T.Matrix4().set(1, 0, 0, 0, 0, 0, -1, 16.15, 0, 1, 0, 2.98, 0, 0, 0, 1)); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / TW, p.getZ(i) / TH); return g; };
const chin = () => { const g = new T.SphereGeometry(1, 48, 28), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i), r2 = x * x + y * y; const bean = 1 - .2 * Math.max(0, x) * Math.max(0, y); p.setXYZ(i, -5.3 + x * 3.9 * bean, 3.7 + y * 2.9 * bean, 3.55 + z * .55 - (z > 0 ? .55 * Math.max(0, 1 - r2) ** 1.2 : 0) + r2 * .35); } g.computeVertexNormals(); return g; };
const SX = [[-.8, -1.7, .055], [-.27, -.57, .048], [.27, .57, .04], [.8, 1.7, .03]], NY = 48.75, BY = 16, nz = x => 3.12 - x * x / 8.4, bz = x => 6.58 - x * x / 8.4;
const PEG = [[53.6, .1, -1], [50.2, 1, -1], [51.4, .72, 1], [52.6, .42, 1]];

/* ---------- pezzi ---------- */
const scene = new T.Scene(), rig = new T.Group(), body = new T.Group(); scene.add(rig); rig.position.set(0, 27.5, 0); rig.add(body); body.position.y = -27.5;
const P = [];
/* via: posizione nell'esploso; turno: ordine di montaggio; presa: dove afferra il braccio */
const add = (nome, nota, turno, via, presa, list, giro = 0) => { const p = { nome, nota, turno, via: V(...via), presa: V(...presa), giro, g: new T.Group(), uR: { value: 0 }, uY: { value: new T.Vector2(1e9, -1e9) }, lines: new T.LineBasicMaterial({ color: '#2c2d31', transparent: true }) };
  for (const [mat, geo] of list) { geo.computeBoundingBox(); p.uY.value.x = Math.min(p.uY.value.x, geo.boundingBox.min.y); p.uY.value.y = Math.max(p.uY.value.y, geo.boundingBox.max.y); const m = new T.Mesh(geo, sketch(MAT[mat](), p)); m.castShadow = m.receiveShadow = true; m.userData.p = p; p.g.add(m); if (mat !== 'metal') p.g.add(new T.LineSegments(new T.EdgesGeometry(geo, 32), p.lines)); }
  if (p.uY.value.y - p.uY.value.x < .2) p.uY.value.y += .2; body.add(p.g); P.push(p); return p; };
add('Il fondo', 'acero marezzato, due metà a specchio', 0, [-3, 0, -15], [0, 17, -3.4], [['maple', plate(-1)]]);
[[LOW, 1, 9, -5], [LOW, -1, -9, -5], [MID, 1, 9, 0], [MID, -1, -9, 0], [UPP, 1, 8, 6], [UPP, -1, -8, 6]].forEach(([q, s, x, y], i) => add('Le fasce', 'sei strisce di acero piegate a caldo', 1 + i * .09, [x, y, -7], [q[16][0] * s, q[16][1], 0], [['maple', rib(q, s)]]));
add('Zocchetti', 'abete, tengono insieme gli angoli', 1.9, [0, 0, -2], [0, 1.2, 0], [['spruce', box(5, 1.5, 3, 0, 34.2, 0)], ['spruce', box(4.4, 1.4, 3, 0, 1.2, 0)], ...[[7.35, 13.1, .15], [6.15, 23.8, -.1]].flatMap(([x, y, r]) => [1, -1].map(s => ['spruce', box(1.15, 1.05, 3, x * s, y, 0, r * s)]))]);
add('L\'anima', 'il cilindretto nascosto che gli dà la voce', 2.7, [13, 0, 4], [2, 14.8, 1], [['spruce', new T.CylinderGeometry(.32, .32, 5.5, 18).rotateX(PI / 2).translate(2, 14.8, 0)]]);
add('La catena', 'abete, sostiene le note gravi', 3.2, [-12, 0, 6], [-1.9, 18, 2.6], [['spruce', box(.55, 25, .8, -1.9, 17.5, 2.45)]]);
const TOP = add('La tavola', 'abete rosso con i due fori a effe', 4, [0, 0, 9], [0, 24, 3.3], [['top', plate(1)]]);
add('Manico e riccio', 'acero scolpito a mano', 5, [0, 10, 2], [0, 43, 1], [['raw', neck()], ['maple', pegbox()], ['maple', volute()], ['maple', new T.CylinderGeometry(.42, .42, 4.15, 24).rotateZ(PI / 2).translate(0, ...VC)]]);
add('La tastiera', 'ebano', 6, [0, 5, 15], [0, 34, 4.2], [['ebony', board()], ['ebony', box(2.36, .5, 1.15, 0, 48.75, 2.52)]]);
PEG.forEach(([y, z, s], i) => add('I piroli', 'ebano, si avvitano per accordare', 7 + i * .16, [s * 9, 2, 3], [s * 3, y, z], pegGeo(y, z, s).map(g => ['ebony', g]), s * 9));
add('La cordiera', 'ebano, con il bottone', 8, [0, -7, 13], [0, 7, 5], [['ebony', tail()], ['ebony', box(3.2, .6, .5, 0, .25, 2.15)], ['ebony', new T.LatheGeometry([[0, .4], [.36, .4], [.36, -.5], [.55, -.7], [.6, -1], [.42, -1.25], [0, -1.3]].map(q => new T.Vector2(...q)), 24)], ['ebony', rod(V(.45, 1.4, 3), V(.42, .05, 2.45), .09)], ['ebony', rod(V(-.45, 1.4, 3), V(-.42, .05, 2.45), .09)], ['ebony', rod(V(.42, .05, 2.45), V(.3, -.55, .1), .09)], ['ebony', rod(V(-.42, .05, 2.45), V(-.3, -.55, .1), .09)], ['brass', new T.CylinderGeometry(.24, .24, .5, 20).rotateX(PI / 2).translate(1.45, 9.4, 5.15)]]);
add('Il ponticello', 'acero, porta la vibrazione alla cassa', 9, [0, -1, 19], [0, 16, 6], [['raw', bridge()]]);
// buio dentro la cassa, visibile dalle effe quando la tavola è chiusa
const dark = new T.Mesh(new T.ShapeGeometry(new T.Shape(LOOP.map(q => new T.Vector2(...inset(q, .7))))), new T.MeshBasicMaterial({ color: '#1b0e07' })); dark.position.z = 1.45; body.add(dark);
const STR = [];
const strings = add('Le corde', 'Sol, Re, La, Mi: ora puoi suonarle', 10, [0, 0, 24], [0, 32, 6], SX.flatMap(([a, b, r], i) => { const main = rod(V(a, NY, nz(a)), V(b, BY, bz(b)), r, r, 6), g = new T.CylinderGeometry(r, r, 1, 6, 36), len = V(a, NY, nz(a)).distanceTo(V(b, BY, bz(b))); g.scale(1, len, 1); main.dispose(); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(a - b, NY - BY, nz(a) - bz(b)).normalize())).translate((a + b) / 2, (NY + BY) / 2, (nz(a) + bz(b)) / 2); STR.push({ g, base: g.attributes.position.array.slice(), a: 0, t: 0, i }); return [['metal', g], ['metal', rod(V(b, BY, bz(b)), V(b * .86, 10.2, 5.35 - b * b * .13), r, r, 6)], ['metal', rod(V(a, NY, nz(a)), V(a * .55, PEG[i][0], PEG[i][1] + .33), r, r, 6)]]; }));
add('La mentoniera', 'ebano, per appoggiarci il viso', 11, [-9, -6, 9], [-5.3, 3.5, 4], [['ebony', chin()], ['ebony', box(2.6, 1, .35, -2.4, .5, 2.5)], ['metal', rod(V(-3.2, -.28, -2), V(-3.2, -.28, 2.4), .16)], ['metal', rod(V(-1.7, -.28, -2), V(-1.7, -.28, 2.4), .16)], ['metal', box(2.3, .7, .18, -2.45, 0, -2.15)]]);
const LAST = 11;
/* archetto: scorre lungo x, il punto di contatto è l'origine */
const BOW = new T.Group(), stick = new T.Group(); BOW.visible = false; BOW.add(stick); body.add(BOW);
{ const L = 27, w = new T.MeshPhysicalMaterial({ color: '#5a2310', roughness: .35, clearcoat: .7, clearcoatRoughness: .2 }), k = new T.MeshPhysicalMaterial({ map: TX.eb, roughness: .35, clearcoat: .4 }), c = (g, m) => { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; stick.add(q); };
  c(new T.TubeGeometry(new T.CatmullRomCurve3([V(-L - .6, 0, 1.9), V(-L * .5, 0, 1.35), V(0, 0, 1.15), V(L * .5, 0, 1.45), V(L + 3.5, 0, 1.95)]), 60, .33, 12), w); c(new T.BoxGeometry(2 * L - 1, .85, .07).translate(0, 0, .04), new T.MeshStandardMaterial({ color: '#efe9da', roughness: .75 }));
  c(new T.BoxGeometry(3.6, .95, 1.5).translate(L - .6, 0, .85), k); c(new T.BoxGeometry(.8, .8, 1.9).translate(-L - .1, 0, .95), w); c(new T.BoxGeometry(.9, .82, .18).translate(-L - .1, 0, -.02), new T.MeshStandardMaterial({ color: '#f3efe6', roughness: .5 })); c(rod(V(L + 3.5, 0, 1.95), V(L + 5, 0, 2), .42), new T.MeshStandardMaterial({ color: '#cfd0d2', metalness: 1, roughness: .25 })); }

/* ---------- foglio con il disegno tecnico, in scala 1:1 dietro al violino ---------- */
const PW = 46, PH = 72, DS = small ? 18 : 24, sheet = document.createElement('canvas'); sheet.width = PW * DS; sheet.height = PH * DS; const sg = sheet.getContext('2d', { willReadFrequently: true }), sheetT = tex(sheet);
const INK = '#2a2c31', PEN = '#8b8d92', S = []; // tratti: [punti, spessore, colore, tratteggio, inizio, fine]
const st = (p, w, c, a, b, dash) => S.push({ p, w, c, a, b, dash });
const arc = (x, y, r, a = 0, b = 2 * PI) => Array.from({ length: 61 }, (_, i) => [x + Math.cos(mix(a, b, i / 60)) * r, y + Math.sin(mix(a, b, i / 60)) * r]);
const mirror = p => p.map(([x, y]) => [-x, y]);
st([[0, -4], [0, 61]], .05, PEN, 0, .12, [1.2, .3, .2, .3]);
[[0, 10.4, 10.4], [0, 27.1, 8.4]].forEach(([x, y, r], i) => st(arc(x, y, r), .035, '#b9bac0', .02 + i * .05, .2 + i * .05));
[[9.9, 18.6, 4.4], [-9.9, 18.6, 4.4]].forEach(([x, y, r]) => st(arc(x, y, r), .035, '#b9bac0', .1, .26));
for (const f of [p => p, mirror]) { st(f(HALF), .13, INK, .1, .42); st(f(HALF.map(q => inset(q, .48))), .05, INK, .3, .5); st(f(EFFE2), .2, INK, .42, .56); st(f(arc(2.5, 19.35, .36)), .08, INK, .5, .56); st(f(arc(5.5, 12.65, .44)), .08, INK, .5, .56); st(f([[2.1, 21.5], [1.2, 48.5]]), .08, INK, .46, .6); st(f([[1.24, 48.5], [.86, 54.6], [1.2, 55.6], [2, 56.6], [1.6, 57.4], [.9, 58.6], [0, 58.95]]), .1, INK, .55, .72); st(f([[0, 1], [.95, 1.1], [2.15, 10.6], [0, 10.7]]), .08, INK, .55, .68); st(f([[0, 16.2], [2.1, 16.2], [2.1, 15.75], [0, 15.75]]), .06, INK, .62, .7); }
st([[-2.1, 21.5], [2.1, 21.5]], .08, INK, .5, .56);
SX.forEach(([a, b], i) => st([[a, NY], [b, BY], [b * .86, 10.2]], .035, INK, .68 + i * .02, .8 + i * .02)); PEG.forEach(([y, , s]) => st([[s, y + .3], [s * 2, y + .4], [s * 2.6, y + .9], [s * 4, y + .7], [s * 4, y - .7], [s * 2.6, y - .9], [s * 2, y - .4], [s, y - .3]], .07, INK, .62, .74));
st(Array.from({ length: 120 }, (_, i) => { const a = 16 * i / 119, r = 3.1 * Math.exp(-.118 * a); return [16 + Math.cos(a + 3.9) * r, 49 + Math.sin(a + 3.9) * r]; }), .09, INK, .5, .78);
st(LOOP.length ? ys(0, 1, 40).map(u => [11.8 + u * 8.4, -1 + arch(Math.abs(u * 2 - 1)) * 1.2]) : [], .09, INK, .6, .78); st([[11.8, -1], [20.2, -1]], .05, INK, .6, .7);
const dims = []; const dim = (x0, y0, x1, y1, txt, a, gap = 0) => { st([[x0, y0], [x1, y1]], .035, PEN, a, a + .1); const v = x0 === x1, k = .35; for (const [x, y] of [[x0, y0], [x1, y1]]) st(v ? [[x - k, y - k], [x + k, y + k]] : [[x - k, y - k], [x + k, y + k]], .07, INK, a, a + .05); dims.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, txt, v, a: a + .06 }); };
dim(-14, 0, -14, 35.5, '355', .5); dim(-17.5, BY, -17.5, NY, '327', .6); dim(-10.4, -2.2, 10.4, -2.2, '208', .56); dim(-5.5, 18.6, 5.5, 18.6, '110', .62); dim(-8.4, 37.4, 8.4, 37.4, '168', .6); dim(14, 0, 14, 16, '160', .66);
const paint = k => { const g = sg; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#f7f6f2'; g.fillRect(0, 0, sheet.width, sheet.height); g.setTransform(DS, 0, 0, -DS, PW / 2 * DS, (PH / 2 + 27.5) * DS); g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = '#e3e4e4'; g.lineWidth = .025; g.beginPath(); for (let x = -22; x <= 22; x++) { g.moveTo(x, -8); g.lineTo(x, 63); } for (let y = -8; y <= 63; y++) { g.moveTo(-22, y); g.lineTo(22, y); } g.stroke(); g.strokeStyle = '#a9abaf'; g.lineWidth = .06; g.strokeRect(-22, -7.5, 44, 70);
  for (const s of S) { const u = cl((k - s.a) / (s.b - s.a)); if (!u) continue; const n = u * (s.p.length - 1), m = Math.floor(n), q = s.p.slice(0, m + 1); if (m < s.p.length - 1) q.push([0, 1].map(j => mix(s.p[m][j], s.p[m + 1][j], n - m))); g.strokeStyle = s.c; g.lineWidth = s.w; g.setLineDash(s.dash || []); trace(g, q); g.stroke(); } g.setLineDash([]);
  const say = (t, x, y, sz, r, a, al = 'center') => { g.save(); g.globalAlpha = cl((k - a) * 12); g.translate(x, y); g.scale(1, -1); g.rotate(r); g.fillStyle = INK; g.font = `500 ${sz}px "Hanken Grotesk",sans-serif`; g.textAlign = al; g.fillText(t, 0, 0); g.restore(); };
  dims.forEach(d => d.v ? say(d.txt, d.x - .5, d.y, 1.15, -PI / 2, d.a) : say(d.txt, d.x, d.y + .45, 1.15, 0, d.a));
  say('Riccio', 16, 43.8, 1.05, 0, .7); say('Bombatura', 16, -3, 1.05, 0, .72); say('Violino', -20.8, 60.2, 1.7, 0, .05, 'left'); say('scala 1:1, misure in mm', -20.8, 58.4, 1.05, 0, .1, 'left'); sheetT.needsUpdate = true; };
const WALL = -9, paper = new T.Mesh(new T.PlaneGeometry(PW, PH), new T.MeshBasicMaterial({ map: sheetT, transparent: true, toneMapped: false })); paper.position.set(0, 27.5, WALL - .1); scene.add(paper);
const wall = new T.Mesh(new T.PlaneGeometry(500, 300), new T.ShadowMaterial({ opacity: .17 })); wall.position.set(0, 27.5, WALL); wall.receiveShadow = true; wall.renderOrder = 1; scene.add(wall);

/* ---------- due bracci su guida lineare ---------- */
const aM = new T.MeshStandardMaterial({ color: '#e4e5e6', roughness: .38, metalness: .15 }), dM = new T.MeshStandardMaterial({ color: '#33363b', roughness: .42, metalness: .55 }), sM = new T.MeshStandardMaterial({ color: '#b9bcc0', roughness: .25, metalness: 1 });
const me = (geo, mat, par) => { const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
const L1 = 25, L2 = 23, arm = side => { const a = { side, root: new T.Group(), car: new T.Group(), up: new T.Group(), fo: new T.Group(), el: new T.Group(), wr: new T.Group(), hand: new T.Group(), pos: V(side * 20, 30, 16), grip: 0 }; scene.add(a.root); a.root.add(a.car, a.up, a.fo, a.el, a.wr);
  me(box(3.4, 110, 1.6, 0, 27, -7.4), aM, a.root); for (const x of [-1, 1]) me(box(.5, 110, .6, x, 27, -6.4), sM, a.root);
  me(box(5, 7, 2, 0, 0, -5.4), dM, a.car); me(new T.CylinderGeometry(2.5, 2.8, 4, 32).rotateX(PI / 2).translate(0, 0, -2.6), aM, a.car); me(new T.SphereGeometry(2.3, 28, 20), dM, a.car);
  const link = (g, L, r0, r1) => { me(new T.CylinderGeometry(r1, r0, L - 2.4, 28).translate(0, L / 2, 0), aM, g); me(new T.CylinderGeometry(r0 * 1.06, r0 * 1.06, .7, 28).translate(0, 2, 0), dM, g); me(new T.CylinderGeometry(r1 * 1.08, r1 * 1.08, .7, 28).translate(0, L - 2, 0), dM, g); };
  link(a.up, L1, 1.75, 1.45); link(a.fo, L2, 1.4, 1); me(new T.SphereGeometry(1.95, 28, 20), dM, a.el); me(new T.SphereGeometry(1.3, 24, 18), dM, a.wr); a.fo.add(a.hand); a.hand.position.y = L2;
  me(box(2.8, .9, 1.5, 0, 1.4, 0), dM, a.hand); a.f = [-1, 1].map(s => { const f = me(box(.38, 2.8, .9, 0, 3.1, 0), sM, a.hand); f.userData.s = s; return f; }); return a; };
const ARMS = [arm(-1), arm(1)], up = V(0, 1, 0);
const reach = (a, target, out) => { const go = a.side * out * 130; a.root.position.set(a.side * 33, go, 0); target = target.clone(); const sh = V(a.root.position.x, mix(27.5, target.y, .6), 0); a.car.position.set(0, sh.y, 0); sh.y += go; target.y += go;
  const wrist = target.clone(), dir = wrist.clone().sub(sh).normalize(); wrist.addScaledVector(dir, -3.6); const d = wrist.clone().sub(sh), D = Math.min(d.length(), L1 + L2 - .5); d.normalize(); const w = sh.clone().addScaledVector(d, D), c = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), h = L1 * Math.sqrt(Math.max(0, 1 - c * c)), pole = V(a.side * .5, -.75, .9); pole.addScaledVector(d, -pole.dot(d)).normalize(); const e = sh.clone().addScaledVector(d, L1 * c).addScaledVector(pole, h);
  const loc = v => v.clone().sub(a.root.position); a.up.position.copy(loc(sh)); a.up.quaternion.setFromUnitVectors(up, e.clone().sub(sh).normalize()); a.fo.position.copy(loc(e)); a.el.position.copy(loc(e)); a.fo.quaternion.setFromUnitVectors(up, w.clone().sub(e).normalize()); a.wr.position.copy(loc(w)); a.f.forEach(f => { f.position.x = f.userData.s * mix(1.15, .45, a.grip); }); };

/* ---------- luci ---------- */
gl.outputColorSpace = T.SRGBColorSpace; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
{ const r = new T.Scene(), b = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); r.add(m); }; r.background = new T.Color('#75767a'); b('#fff', 7, -7, 6, 5, 5, 7); b('#fff4e6', 4, 8, 2, 4, 2, 9); b('#fff', 3, 0, 9, 0, 8, 4); b('#dfe8f5', 2, 0, -2, 9, 1.2, 9); b('#222', 1, 0, -9, 0, 14, 14); const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(r, .03).texture; pm.dispose(); }
const sun = new T.DirectionalLight('#fff3e2', 2.4); sun.position.set(-32, 74, 70); sun.target.position.set(0, 27, 0); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 10, far: 190 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; sun.shadow.radius = 5; scene.add(sun, sun.target);

/* ---------- tempi ---------- */
const DRAW = 3.2, ASM = 7.4, SLOT = .78, END = ASM + (LAST + 1.6) * SLOT + .9, cam = new T.PerspectiveCamera(24, 1, 20, 500);
const lift = p => DRAW + (p.turno / LAST) * 1.1, wood = p => DRAW + 1.7 + (p.turno / LAST) * 1.3, seat = p => ASM + p.turno * SLOT, seatK = (p, t) => step(t, seat(p), seat(p) + 1.05);
let t = 0, yaw = 0, pitch = 0, vy = 0, px = 0, py = 0, W = 1, H = 1, cx = .5, drawn = -1;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const tmp = V(0, 0, 0);
const pose = (now) => {
  const k = Math.ceil(cl(t / DRAW) * 70) / 70; if (k !== drawn) { drawn = k; paint(k); }
  const ex = step(t, DRAW, DRAW + 2.4) * (1 - step(t, ASM + 1, END - 1)), done = step(t, END - 1.4, END);
  paper.material.opacity = mix(1, .34, step(t, DRAW + .6, DRAW + 3)); 
  for (const p of P) { const a = step(t, lift(p), lift(p) + 1.3), b = seatK(p, t); p.g.visible = t > lift(p); p.uR.value = cl((t - wood(p)) / 1.5); p.lines.opacity = .8 * (1 - cl((t - wood(p) - .5) / .9)); p.lines.visible = p.lines.opacity > .01;
    p.g.position.copy(p.via).multiplyScalar(a * (1 - b)); p.g.position.z += (1 - a) * (WALL + .3); p.g.scale.z = mix(.02, 1, a); const flo = a * (1 - b); p.g.position.y += Math.sin(now * 1.3 + p.turno * 2) * .35 * flo;
    p.g.rotation.x = 0; if (p.giro) { const r = p.giro * (1 - b); p.g.rotation.x = r; const [y, z] = [p.presa.y, p.presa.z], c = Math.cos(r), s = Math.sin(r); p.g.position.y += y - (y * c - z * s); p.g.position.z += z - (y * s + z * c); } }
  dark.visible = t > seat(TOP) + .85;
  const auto = K(t, DRAW, 0, DRAW + 2.6, -.62, ASM + 4, -.5, ASM + 7.5, .45, END, -.32);
  rig.rotation.y = auto + (still ? 0 : done * .16 * Math.sin(now * .45)) + yaw + px * .16 * step(t, DRAW, DRAW + 1); rig.rotation.x = .1 * step(t, DRAW, DRAW + 2) + pitch + py * .07 * step(t, DRAW, DRAW + 1); rig.rotation.z = -.1 * done; rig.updateMatrixWorld(true);
  // bracci: ognuno prende un pezzo sì e uno no
  const out = 1 - step(t, ASM - 1.7, ASM - .2) * (1 - step(t, END - 1.3, END - .1));
  ARMS.forEach((a, i) => { a.root.visible = out < .995; if (!a.root.visible) return; const mine = JOBS.filter(p => Math.floor(p.turno) % 2 === i), cur = mine.find(p => t < seat(p) + 1.15) || mine.at(-1), ix = mine.indexOf(cur), prev = mine[ix - 1]; const at = p => p.g.localToWorld(tmp.copy(p.presa)).clone().add(V(a.side * 1.2, 0, 1.6)); const go = at(cur); if (prev) { const s0 = seat(prev) + 1.15, q = step(t, s0, Math.max(s0 + .25, seat(cur) + .05)); go.lerpVectors(at(prev), go, q); go.z += Math.sin(PI * q) * 7; go.x += a.side * Math.sin(PI * q) * 5; } a.grip = step(t, seat(cur) - .12, seat(cur) + .05) * (1 - step(t, seat(cur) + 1, seat(cur) + 1.15)); reach(a, go, out); });
  const dist = mix(1, 1.13, ex), need = (PH + 1) * H / (H - 96), fit = Math.max(need, (small || W < 900 ? 43 : 50) / (W / H)) / 2 / Math.tan(cam.fov * PI / 360) * dist * mix(1, .87, done); cam.position.set(0, 27.5, fit); cam.lookAt(0, 27.5, 0); cam.aspect = W / H; cam.setViewOffset(W, H, (.5 - cx) * W, 34, W, H); cam.updateProjectionMatrix();
};
const K = (t, ...k) => { if (t <= k[0]) return k[1]; for (let i = 2; i < k.length; i += 2) if (t < k[i]) return mix(k[i - 1], k[i + 1], ease((t - k[i - 2]) / (k[i] - k[i - 2]))); return k.at(-1); };
const JOBS = P.filter((p, i) => P.findIndex(q => q.nome === p.nome) === i && !['Zocchetti', 'La catena'].includes(p.nome));

/* ---------- corde che suonano ---------- */
let ac; const FREQ = [196, 293.66, 440, 659.26], buf = {};
const pluck = (i, v = 1, f = FREQ[i], when = 0) => { STR[i].a = .34 * v; STR[i].t = 0; if (!ac || ac.state !== 'running') return; const sr = ac.sampleRate, key = f | 0; if (!buf[key]) { const n = sr * 2.4 | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), N = Math.floor(sr / f); let q = 0; for (let j = 0; j < N; j++) { q = q * .45 + (Math.random() * 2 - 1) * .55; d[j] = q; } for (let j = N; j < n; j++) d[j] = .4982 * (d[j - N] + d[j - N + 1]); for (let j = 0; j < n; j++) d[j] *= Math.min(1, (n - j) / (sr * .3)); buf[key] = b; }
  const s = ac.createBufferSource(), g = ac.createGain(), b1 = ac.createBiquadFilter(), b2 = ac.createBiquadFilter(); s.buffer = buf[key]; s.playbackRate.value = f * (Math.floor(sr / f) - .5) / sr; b1.type = b2.type = 'peaking'; b1.frequency.value = 280; b1.gain.value = 6; b2.frequency.value = 480; b2.gain.value = 5; g.gain.value = .5 * v; s.connect(b1).connect(b2).connect(g).connect(ac.destination); g.connect(uscita()); s.start(ac.currentTime + when); };
/* I brani: nota:durata in quarti, "-" è una pausa.
   fata: Čajkovskij, Lo schiaccianoci, Danza della Fata Confetto, tutto il primo tema (celesta, due ottave sotto).
   ave:  Schubert, Ave Maria D 839, prima frase del canto. */
const NOMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = n => 12 * (+n.at(-1) + 1) + NOMI[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0);
const leggi = s => s.split(' ').map(x => { const [n, d] = x.split(':'); return { m: n === '-' ? 0 : midi(n), d: +d }; });
const BRANI = {
  fata: { quarto: 660, arco: false, note: leggi('G5:.25 E5:.25 G5:.5 F#5:.5 D#5:.5 E5:.5 D5:.25 D5:.25 D5:.5 C#5:.25 C#5:.25 C#5:.5 C5:.25 C5:.25 C5:.5 B4:.25 E5:.25 C5:.25 E5:.25 B4:1.5 G4:.25 E4:.25 G4:.5 F#4:.5 C5:.5 B4:.5 G5:.25 G5:.25 G5:.5 F#5:.25 F#5:.25 F#5:.5 E5:.25 E5:.25 E5:.5 D#5:.25 F#5:.25 E5:.25 F#5:.25 D#5:1.5 G5:.25 E5:.25 G5:.5 F#5:.5 D#5:.5 E5:.5 D5:.25 D5:.25 D5:.5 C#5:.25 C#5:.25 C#5:.5 C5:.25 C5:.25 C5:.5 B4:.25 E5:.25 C5:.25 E5:.25 B4:1.5 E5:.25 C#5:.25 E5:.5 D#5:1 D5:.25 B4:.25 D5:.5 C#5:1 C5:.25 A4:.25 C5:.5 B4:1 B4:.125 D#5:.125 F#5:.125 B5:.125 E5:2') },
  ave: { quarto: 1150, arco: true, note: leggi('Bb4:1.5 A4:.25 Bb4:.25 D5:1.75 C5:.25 Bb4:1 -:1 C5:1 Bb4:.25 A4:.25 G4:.25 A4:.25 Bb4:1 -:.5 D5:.5 D5:.75 C5:.125 Bb4:.125 A4:.25 G4:.25 D5:.25 E5:.25 D5:1 C#5:.75 A4:.25 C5:.75 Bb4:.25 A4:.1667 C5:.1667 D5:.1667 Eb5:.1667 C5:.1667 A4:.1667 Bb4:2') }
};
const hz = m => 440 * 2 ** ((m - 69) / 12), corda = m => m >= 76 ? 3 : m >= 69 ? 2 : m >= 62 ? 1 : 0;
let brano = 'fata', turno = 0, coda = [], suonando = '', archi = [];
const bow = { k: 0, x: 0, a: 0, b: 0, t: 1, d: 1, dir: 1, s: 2, tilt: 0 };
// riverbero di una piccola sala
let sala; const uscita = () => { if (!sala) { const n = ac.sampleRate * 1.9 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let q = 0; for (let i = 0; i < n; i++) { q = q * .6 + (Math.random() * 2 - 1) * .4; d[i] = q * (1 - i / n) ** 3.2; } } sala = ac.createConvolver(); sala.buffer = b; const g = ac.createGain(); g.gain.value = .32; sala.connect(g).connect(ac.destination); } return sala; };
const strofina = (m, sec) => { const i = corda(m), f = hz(m); STR[i].hold = sec; STR[i].t = 0; bow.dir *= -1; Object.assign(bow, { a: bow.x, b: bow.dir * Math.min(15, 4 + sec * 7), t: 0, d: sec, s: i });
  if (!ac || ac.state !== 'running') return; const n = ac.currentTime, e = ac.createGain(), end = n + sec + .06; e.gain.setValueAtTime(0, n); e.gain.linearRampToValueAtTime(.075, n + Math.min(.12, sec * .4)); e.gain.linearRampToValueAtTime(.1, n + sec * .55); e.gain.linearRampToValueAtTime(.07, n + sec * .92); e.gain.linearRampToValueAtTime(0, end + .1);
  const lfo = ac.createOscillator(), dep = ac.createGain(); lfo.frequency.value = 5.6; dep.gain.setValueAtTime(0, n); dep.gain.linearRampToValueAtTime(sec > .4 ? f * .006 : 0, n + Math.min(.5, sec * .6)); lfo.connect(dep);
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400; lp.Q.value = .4; let node = lp; for (const [q, db, w] of [[290, 5, 1.6], [500, 4, 1.8], [1150, -4, 1], [2500, 6, 1.1]]) { const z = ac.createBiquadFilter(); z.type = 'peaking'; z.frequency.value = q; z.gain.value = db; z.Q.value = w; node = node.connect(z); }
  const os = [0, 3].map(c => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; dep.connect(o.frequency); o.connect(lp); return o; }); node.connect(e); e.connect(ac.destination); e.connect(uscita()); for (const o of [...os, lfo]) { o.start(n); o.stop(end + .15); } archi.push(e); if (archi.length > 6) archi.shift(); };
const chips = document.querySelectorAll('#brani button');
const segna = () => chips.forEach(b => { b.setAttribute('aria-pressed', b.dataset.brano === suonando); });
const zitto = () => { coda.forEach(clearTimeout); coda = []; suonando = ''; STR.forEach(s => { s.hold = 0; }); if (ac) archi.forEach(e => { e.gain.cancelScheduledValues(ac.currentTime); e.gain.setTargetAtTime(0, ac.currentTime, .05); }); archi = []; segna(); };
const suona = (b = brano) => { zitto(); brano = suonando = b; turno = 0; segna(); const B = BRANI[b]; let q = B.arco ? 700 : 0; for (const { m, d } of B.note) { const ms = d * B.quarto; if (m) coda.push(setTimeout(() => B.arco ? strofina(m, ms / 1000) : pluck(corda(m), .85, hz(m)), q)); q += ms; } coda.push(setTimeout(zitto, q + 300)); };
chips.forEach(b => { b.onclick = () => { wake(); suonando === b.dataset.brano ? zitto() : suona(b.dataset.brano); }; });
// sfiorando le corde si suona lo stesso brano, una nota alla volta
const nota1 = (i, v) => { zitto(); const n = BRANI[brano].note.filter(x => x.m); pluck(i, v, hz(n[turno % n.length].m)); turno = (turno + 1) % n.length; };
const wake = () => { try { ac ??= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch {} };
const vibrate = dt => { bow.k = cl(bow.k + (suonando === 'ave' ? dt : -dt) / .7); bow.t += dt; bow.x = mix(bow.a, bow.b, cl(bow.t / bow.d));
  if ((BOW.visible = bow.k > 0)) { const o = 1 - ease(bow.k), i = bow.s, u = (18.7 - BY) / (NY - BY), x = mix(SX[i][1], SX[i][0], u), z = mix(bz(SX[i][1]), nz(SX[i][0]), u) + .08; BOW.userData.x = mix(BOW.userData.x ?? x, x, cl(dt * 14)); BOW.userData.z = mix(BOW.userData.z ?? z, z, cl(dt * 14)); bow.tilt = mix(bow.tilt, Math.atan(SX[i][1] / 4.2), cl(dt * 14)); BOW.position.set(BOW.userData.x + o * 55, 18.7 - o * 6, BOW.userData.z + o * 12); BOW.rotation.y = bow.tilt; BOW.children[0].position.x = bow.x; }
  for (const s of STR) { if (s.hold > 0) { s.hold -= dt; s.a = Math.max(s.a, mix(s.a, .15, dt * 14)); } if (s.a < .003 && !(s.hold > 0)) { if (s.a) { s.g.attributes.position.array.set(s.base); s.g.attributes.position.needsUpdate = true; s.a = 0; } continue; } s.t += dt; s.a *= Math.exp(-dt * 2.1); const p = s.g.attributes.position.array, w = Math.cos(s.t * (62 + s.i * 9)) * s.a; for (let i = 0; i < p.length; i += 3) p[i] = s.base[i] + w * Math.sin(PI * cl((s.base[i + 1] - BY) / (NY - BY))); s.g.attributes.position.needsUpdate = true; } };

/* ---------- comandi ---------- */
const $ = i => document.getElementById(i), bar = $('tempo'), nome = $('nome'), nota = $('nota'), play = $('via'), tip = $('pezzo'); let run = true, dir = 1, last = 0, told = '';
bar.max = END; bar.step = .01;
const tell = (a, b) => { if (told !== a) { told = a; nome.textContent = a; nota.textContent = b; } };
const caption = () => { if (t < END - .3 && document.body.classList.contains('finito')) { document.body.classList.remove('finito'); zitto(); } if (t < DRAW) return tell('Il disegno', 'tutto comincia da un foglio di carta'); if (t < DRAW + 1.8) return tell('I pezzi', 'si staccano dal foglio'); if (t < ASM) return tell('Il legno', 'la matita diventa abete, acero ed ebano'); document.body.classList.toggle('finito', t >= END - .3); if (t >= END - .3) return tell('Suona', ''); let c = P[0]; for (const p of P) if (t >= seat(p) - .1) c = p; tell(c.nome, c.nota); };
const ui = () => { bar.value = t; bar.style.setProperty('--p', t / END * 100 + '%'); play.dataset.s = run ? 'pausa' : t >= END ? 'smonta' : 'via'; play.setAttribute('aria-label', run ? 'Pausa' : t >= END ? 'Rivedi dall\'inizio' : 'Riprendi'); };
play.onclick = () => { wake(); if (!run && t >= END) { dir = -3.2; run = true; } else run = !run; ui(); };
bar.oninput = () => { run = false; dir = 1; t = +bar.value; ui(); };
const rect = () => stage.getBoundingClientRect(); let drag = null, lp = null;
const strum = (x, y) => { const now = [x, y]; if (lp && t >= END - .3) STR.forEach((s, i) => { const [a, b] = SX[i], q = [[a, NY, nz(a)], [b, BY, bz(b)]].map(v => { const u = strings.g.localToWorld(V(...v)).project(cam); return [(u.x + 1) / 2 * W, (1 - u.y) / 2 * H]; }), side = p => (q[1][0] - q[0][0]) * (p[1] - q[0][1]) - (q[1][1] - q[0][1]) * (p[0] - q[0][0]), k = (y - q[0][1]) / (q[1][1] - q[0][1]); if (k > .02 && k < .98 && side(lp) * side(now) < 0) nota1(i, cl(.45 + Math.hypot(x - lp[0], y - lp[1]) / 90, .45, 1)); }); lp = now; };
const ray = new T.Raycaster(), hit = (x, y) => { ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam); const h = ray.intersectObjects(P.filter(p => p.g.visible).flatMap(p => p.g.children.filter(c => c.isMesh)), false)[0]; return h && h.object.userData.p; };
let lastTip = 0; const point = (x, y, n) => { if (n - lastTip < 90) return; lastTip = n; const p = t > DRAW + 1 && !drag ? hit(x, y) : null; tip.hidden = !p; if (p) { tip.textContent = p.nome; tip.style.transform = `translate(${Math.min(x + 16, W - 150)}px,${y + 14}px)`; } stage.style.cursor = drag ? 'grabbing' : p ? 'grab' : ''; };
stage.addEventListener('pointerdown', e => { wake(); drag = [e.clientX, e.clientY]; drag.da = [e.clientX, e.clientY]; const r = rect(); lp = [e.clientX - r.left, e.clientY - r.top]; tip.hidden = true; const near = t >= END - .3 && hit(...lp); drag.str = near && ['Le corde', 'La tastiera', 'Il ponticello'].includes(near.nome); try { stage.setPointerCapture(e.pointerId); } catch {} });
addEventListener('pointermove', e => { const r = rect(), x = e.clientX - r.left, y = e.clientY - r.top; px = cl(x / W * 2 - 1, -1, 1); py = cl(y / H * 2 - 1, -1, 1); if (drag && !drag.str) { const d = e.clientX - drag[0]; yaw += d * .008; vy = d * .008; pitch = cl(pitch + (e.clientY - drag[1]) * .004, -.6, .6); drag[0] = e.clientX; drag[1] = e.clientY; } else if (e.target === stage || drag) { strum(x, y); if (e.pointerType === 'mouse') point(x, y, performance.now()); } else { lp = null; tip.hidden = true; } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (n === 'pointerup' && drag && t >= END - .3 && Math.hypot(e.clientX - drag.da[0], e.clientY - drag.da[1]) < 7) { const r = rect(); if (hit(e.clientX - r.left, e.clientY - r.top)) suonando ? zitto() : suona(); } drag = null; lp = null; });
stage.addEventListener('keydown', e => { const d = { ArrowLeft: -.15, ArrowRight: .15 }[e.key]; if (d) { yaw += d; e.preventDefault(); } const i = '1234'.indexOf(e.key); if (i >= 0 && t >= END - .3) { wake(); nota1(i, .8); } if (e.key === 'Enter' && t >= END - .3) { wake(); suonando ? zitto() : suona(); } });

let qual = 1, slow = 0; const size = () => { W = stage.clientWidth; H = stage.clientHeight; gl.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.75 : 2) * qual); gl.setSize(W, H, false); const s = $('regali'); cx = innerWidth >= 900 ? (s.getBoundingClientRect().right / W + 1) / 2 : .5; };
addEventListener('resize', size); document.fonts?.ready.then(() => { drawn = -1; });
const frame = n => { const dt = Math.min(.05, (n - last) / 1000); last = n; const was = t;
  // dispositivo lento: meno pixel, stessa scena
  slow = dt > .03 ? slow + dt : Math.max(0, slow - dt * .5); if (slow > 1.2 && qual > .55) { qual *= .75; slow = 0; size(); }
  if (run) { t += dt * dir; if (t <= 0 && dir < 0) { t = 0; dir = 1; } if (t >= END) { t = END; run = false; } ui(); }
  if (was < END - .5 && t >= END - .5 && dir > 0) suona('fata');
  if (!drag) { yaw += vy; vy *= .94; if (!still && Math.abs(vy) < .0005) { const turn = Math.round(yaw / (2 * PI)) * 2 * PI; yaw = mix(yaw, turn, dt * .25); pitch = mix(pitch, 0, dt * .4); } }
  caption(); vibrate(dt); pose(n / 1000); gl.render(scene, cam); requestAnimationFrame(frame); };
let seen; try { seen = sessionStorage.getItem('violino'); sessionStorage.setItem('violino', 1); } catch {}
if (still || seen) { t = END; run = false; }
window.violino = { note: () => [suonando, coda.length, turno], suona, pose: () => { vibrate(.016); pose(0); gl.render(scene, cam); }, vibra: () => STR.filter(s => s.a > .003).length, vai: v => { run = false; t = v; ui(); caption(); pose(0); gl.render(scene, cam); }, fine: END, accordo: () => { wake(); STR.forEach((s, i) => pluck(i, .8, FREQ[i], i * .05)); }, gira: v => { yaw = v; } };
size(); ui(); document.body.classList.add('pronto'); if (!window.PROVA) requestAnimationFrame(n => { last = n; frame(n); });
})();
