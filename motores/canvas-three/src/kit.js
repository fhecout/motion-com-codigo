// kit.js — peças de motion do Reel: fundo, texto cinético, teclas 3D, cursor, partículas, legendas
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, lerp, range, at, E, hash, noise1 } from './anim.js';
export const W = 1080, H = 1920, TAU = Math.PI * 2;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---------- fundos (desenhados uma vez) ----------
const BG = {};
function bgOf(light) {
  if (BG[light]) return BG[light];
  const c = mk(W, H), g = c.getContext('2d'), r = g.createRadialGradient(540, 800, 60, 540, 860, 1250);
  (light ? [[0, '#ffffff'], [.55, '#f5f5f4'], [1, '#dcdcda']] : [[0, '#222223'], [.45, '#161617'], [1, '#09090a']]).forEach(s => r.addColorStop(...s));
  g.fillStyle = r; g.fillRect(0, 0, W, H); return BG[light] = c;
}
export function bg(c, light, t) {
  c.drawImage(bgOf(light), 0, 0);
  // poeira em deriva: mantém a cena viva sem chamar atenção
  c.fillStyle = light ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.28)';
  for (let i = 0; i < 26; i++) { const z = .4 + hash(i) * .9, x = (hash(i + 40) * W + t * 14 * z + W) % W, y = (hash(i + 80) * H - t * 20 * z + H * 9) % H; c.globalAlpha = .35 + .5 * Math.sin(t * 1.3 + i) ** 2; c.beginPath(); c.arc(x, y, 1.1 * z + .4, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
}
export function orbit(c, x, y, r, t, a = 1, col = '255,255,255') { // órbitas finas com pontos 
  if (a <= 0) return; c.save(); c.lineWidth = 1.5;
  [1, 1.32].forEach((k, j) => { c.strokeStyle = `rgba(${col},${.10 * a})`; c.beginPath(); c.arc(x, y, r * k, 0, TAU); c.stroke();
    for (let i = 0; i < 2; i++) { const th = t * (j ? -.5 : .7) + i * 2.6 + j; c.strokeStyle = `rgba(${col},${.5 * a})`; c.beginPath(); c.arc(x, y, r * k, th - .16, th); c.stroke(); c.fillStyle = `rgba(${col},${.8 * a})`; c.beginPath(); c.arc(x + Math.cos(th) * r * k, y + Math.sin(th) * r * k, 4, 0, TAU); c.fill(); } });
  c.restore();
}
const GL = {};
export function glow(c, x, y, r, a, col = '255,255,255') {
  if (a <= .003) return; if (!GL[col]) { const s = mk(256, 256), g = s.getContext('2d'), q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, `rgba(${col},1)`); q.addColorStop(.35, `rgba(${col},.38)`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(0, 0, 256, 256); GL[col] = s; }
  c.save(); c.globalAlpha *= clamp(a); c.drawImage(GL[col], x - r, y - r, r * 2, r * 2); c.restore();
}

// ---------- texto cinético: letra a letra, sobe girando e assenta ----------
const MC = new Map();
export function font(c, size, weight = 800, track = weight > 600 ? -.062 : -.045) { c.font = `${weight} ${size}px Inter`; c.letterSpacing = `${track * size}px`; }
function layout(c, s, size, weight, track) {
  const k = `${s}|${size}|${weight}|${track}`; if (MC.has(k)) return MC.get(k); font(c, size, weight, track);
  const p = []; for (let i = 0; i < s.length; i++) p.push(c.measureText(s.slice(0, i)).width); const o = { p, w: c.measureText(s).width - (track ?? (weight > 600 ? -.062 : -.045)) * size }; MC.set(k, o); return o;
}
export const width = (c, s, size, weight = 800, track) => layout(c, s, size, weight, track).w;
export function text(c, t, s, x, y, { size = 100, weight = 800, col = '#fff', t0 = 0, out = 1e9, st = .022, d = .42, align = 'center', track, alpha = 1, rise = .5, outDy = -70 } = {}) {
  const q = E.exit(range(t, out, out + .24)); if (t < t0 || q >= 1) return; const L = layout(c, s, size, weight, track); const x0 = align === 'center' ? x - L.w / 2 : align === 'right' ? x - L.w : x;
  c.save(); c.textBaseline = 'alphabetic'; c.fillStyle = col; c.translate(0, q * outDy); c.globalAlpha *= alpha * (1 - q); if (q > 0) c.filter = `blur(${(q * 9).toFixed(1)}px)`; font(c, size, weight, track);
  const end = t0 + s.length * st + d; if (t >= end) { c.fillText(s, x0, y); c.restore(); return; }
  const ga = c.globalAlpha;
  for (let i = 0; i < s.length; i++) { const p = at(t, t0 + i * st, d, E.fast); if (p <= 0 || s[i] === ' ') continue; const u = 1 - p; c.save(); c.globalAlpha = ga * clamp(p * 1.25); if (u > .08) c.filter = `blur(${(u * size * .07).toFixed(1)}px)`; c.translate(x0 + L.p[i], y + u * size * rise); c.rotate(u * .5); c.fillText(s[i], 0, 0); c.restore(); }
  c.restore();
}
export function label(c, s, x, y, { size = 34, weight = 500, col = '#fff', alpha = 1, align = 'center', track = -.01 } = {}) { if (alpha <= 0) return; c.save(); font(c, size, weight, track); c.fillStyle = col; c.globalAlpha *= clamp(alpha); c.textAlign = 'left'; const w = layout(c, s, size, weight, track).w; font(c, size, weight, track); c.fillText(s, align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, y); c.restore(); }
export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); }

// ---------- cursor ----------
export function cursor(c, x, y, s = 1, { col = '#fff', edge = '#111', rot = 0, a = 1, press = 0 } = {}) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s * (1 - press * .16), s * (1 - press * .16)); c.beginPath(); [[0, 0], [0, 62], [15, 48], [26, 74], [39, 68], [28, 43], [48, 42]].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = edge; c.stroke(); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = col; c.stroke(); c.restore();
}

// ---------- ícones das teclas (traço) ----------
export const LOGO = {}; // seus ícones: Path2D em caixa 24x24
export async function loadLogos(nomes = []) { for (const n of nomes) { const s = await (await fetch(`assets/${n}.svg`)).text(); LOGO[n] = new Path2D(s.match(/ d="([^"]+)"/)[1]); } }
export function logo(c, n, x, y, s, col) { c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 24, s / 24); c.fillStyle = col; c.fill(LOGO[n], 'evenodd'); c.restore(); }
export function icon(c, n, x, y, s, col, lw = .09) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  if (n === 'play') { c.moveTo(-.26, -.36); c.lineTo(.38, 0); c.lineTo(-.26, .36); c.closePath(); c.fill(); c.stroke(); }
  if (n === 'wave') { [.16, .42, .7, .34, .55, .2].forEach((h, i) => { const X = -.4 + i * .16; c.moveTo(X, -h / 2); c.lineTo(X, h / 2); }); c.stroke(); }
  if (n === 'flask') { c.moveTo(-.13, -.42); c.lineTo(.13, -.42); c.moveTo(-.08, -.42); c.lineTo(-.08, -.1); c.lineTo(-.34, .32); c.quadraticCurveTo(-.38, .42, -.26, .42); c.lineTo(.26, .42); c.quadraticCurveTo(.38, .42, .34, .32); c.lineTo(.08, -.1); c.lineTo(.08, -.42); c.moveTo(-.2, .16); c.lineTo(.2, .16); c.stroke(); }
  if (n === 'code') { c.moveTo(-.2, -.24); c.lineTo(-.44, 0); c.lineTo(-.2, .24); c.moveTo(.2, -.24); c.lineTo(.44, 0); c.lineTo(.2, .24); c.moveTo(.07, -.34); c.lineTo(-.07, .34); c.stroke(); }
  if (n === 'pause') { c.lineWidth = .17; c.moveTo(-.16, -.28); c.lineTo(-.16, .28); c.moveTo(.16, -.28); c.lineTo(.16, .28); c.stroke(); }
  if (n === 'user') { c.arc(0, -.17, .18, 0, TAU); c.moveTo(-.34, .4); c.bezierCurveTo(-.34, .02, .34, .02, .34, .4); c.stroke(); }
  if (n === 'check') { c.moveTo(-.3, .02); c.lineTo(-.08, .24); c.lineTo(.32, -.22); c.stroke(); }
  c.restore();
}

// ---------- teclas 3D (Three.js): 1 unidade = 1 px no plano z=0 ----------
let R, SC, CAM; const D = 2700;
export function init3d() {
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true }); R.setSize(W, H, false); R.setClearColor(0, 0); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
  SC = new THREE.Scene(); const pm = new THREE.PMREMGenerator(R); SC.environment = pm.fromScene(new RoomEnvironment(), .04).texture; SC.environmentIntensity = .34;
  CAM = new THREE.PerspectiveCamera(2 * Math.atan(H / 2 / D) * 180 / Math.PI, W / H, 100, 6000); CAM.position.set(0, 0, D);
  const k = new THREE.DirectionalLight(0xffffff, 2.3); k.position.set(-500, 900, 900); const f = new THREE.DirectionalLight(0xffffff, 1.5); f.position.set(900, 500, -120); const l = new THREE.DirectionalLight(0xffffff, .5); l.position.set(200, -700, 600); const rim = new THREE.DirectionalLight(0xffffff, 1.7); rim.position.set(-250, -900, 420); SC.add(k, f, l, rim);
}
const MESH = new Map();
function build(id, { w, h, white, draw }) {
  const dep = 92, rad = Math.min(40, h * .2), b = 9, s = new THREE.Shape(), X = w / 2 - b, Y = h / 2 - b, r = rad;
  s.moveTo(-X + r, -Y); s.lineTo(X - r, -Y); s.quadraticCurveTo(X, -Y, X, -Y + r); s.lineTo(X, Y - r); s.quadraticCurveTo(X, Y, X - r, Y); s.lineTo(-X + r, Y); s.quadraticCurveTo(-X, Y, -X, Y - r); s.lineTo(-X, -Y + r); s.quadraticCurveTo(-X, -Y, -X + r, -Y);
  const g = new THREE.ExtrudeGeometry(s, { depth: dep, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 10 }); const p = g.attributes.position; const taper = 46;
  for (let i = 0; i < p.count; i++) { const q = clamp((p.getZ(i) + b) / (dep + 2 * b)); p.setX(i, p.getX(i) * (1 - q * taper / w)); p.setY(i, p.getY(i) * (1 - q * taper / h)); } g.computeVertexNormals(); g.translate(0, 0, -dep / 2);
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: white ? 0xf4f4f2 : 0x202022, roughness: white ? .5 : .56, metalness: 0, envMapIntensity: white ? 1 : .7, clearcoat: white ? .15 : .16, clearcoatRoughness: .3, specularIntensity: white ? 1 : .34 }));
  const k = 2, cv = mk(w * k, h * k), x = cv.getContext('2d'); x.scale(k, k); x.translate(w / 2, h / 2); draw(x, white ? '#0c0c0d' : '#ffffff'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.generateMipmaps = true;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(w - taper, h - taper), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false })); pl.position.z = dep / 2 + b + .8; pl.renderOrder = 2;
  const G = new THREE.Group(); G.add(m, pl); G.userData = { m, pl }; SC.add(G); MESH.set(id, G); return G;
}
export const DEF = {};
export function keys3d(c, list, light) {
  for (const g of MESH.values()) g.visible = false; let any = false;
  for (const k of list) { const a = k.a ?? 1; if (!k || a <= .004) continue; const d = DEF[k.id]; const g = MESH.get(k.id) || build(k.id, d); any = true; g.visible = true; g.position.set(k.x - W / 2, H / 2 - k.y, k.z || 0); g.rotation.set(k.rx || 0, k.ry || 0, k.rz || 0, 'ZXY'); g.scale.setScalar(k.s ?? 1);
    const { m, pl } = g.userData; m.material.transparent = pl.material.transparent = true; m.material.opacity = pl.material.opacity = a; const v = k.dim ?? 1; m.material.color.setHex(d.white ? 0xf4f4f2 : 0x202022).multiplyScalar(v); pl.material.opacity = a * (k.dim ? lerp(.35, 1, k.dim) : 1);
    if (k.sh !== 0) { const s = k.s ?? 1; c.save(); c.translate(k.x, k.y + d.h * s * .52 + 30 * s); c.scale(1, .34); glow(c, 0, 0, d.w * s * .72, (light ? .34 : .75) * a, '0,0,0'); c.restore(); } }
  if (!any) return; R.render(SC, CAM); c.drawImage(R.domElement, 0, 0);
}

// ---------- partículas: texto A se desfaz e vira texto B ----------
const PT = new Map();
function pts(s, size, n) { const k = s + size + n; if (PT.has(k)) return PT.get(k); const c = mk(W, 300), g = c.getContext('2d', { willReadFrequently: true }); g.textBaseline = 'alphabetic'; font(g, size); g.fillStyle = '#fff'; const w = g.measureText(s).width; g.fillText(s, 540 - w / 2, 200); const d = g.getImageData(0, 0, W, 300).data, L = []; for (let y = 0; y < 300; y += 3) for (let x = 0; x < W; x += 3) if (d[(y * W + x) * 4 + 3] > 128) L.push([x, y - 200]); const o = []; for (let i = 0; i < n; i++) o.push(L[Math.floor(hash(i * 1.7 + 3) * L.length)]); o.sort((a, b) => a[0] - b[0]); PT.set(k, o); return o; }
export function morph(c, t, A, ya, sa, B, yb, sb, t0, t1, n = 1500) {
  const a = pts(A, sa, n), b = pts(B, sb, n); c.fillStyle = '#fff';
  for (let i = 0; i < n; i++) { const de = a[i][0] / W * .28, q = E.cine(range(t, t0 + de, t1 - .28 + de)); const u = Math.sin(Math.PI * q), th = hash(i) * TAU, r = (90 + hash(i + 9) * 380) * u; const x = lerp(a[i][0], b[i][0], q) + Math.cos(th + q * 2.2) * r, y = lerp(ya + a[i][1], yb + b[i][1], q) + Math.sin(th + q * 2.2) * r * .8; const s = 3.2 - u * .8 + hash(i + 5) * u * 2.4; c.globalAlpha = 1 - u * .35; c.fillRect(x - s / 2, y - s / 2, s, s); }
  c.globalAlpha = 1;
}
// camada: desenha num quadro à parte e compõe com zoom, giro, desfoque e transparência (é assim que as cenas saem)
const LY = mk(W, H), LG = LY.getContext('2d');
export function camada(c, { z = 1, zy = null, rot = 0, a = 1, blur = 0, dx = 0, dy = 0, cx = 540, cy = 900 } = {}, fn) {
  if (a <= .004) return; const simples = a > .995 && blur < .3; const g = simples ? c : LG;
  if (!simples) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.clearRect(0, 0, W, H); }
  g.save(); g.translate(cx + dx, cy + dy); g.rotate(rot); g.scale(z, zy ?? z); g.translate(-cx, -cy); fn(g); g.restore();
  if (!simples) { c.save(); c.globalAlpha *= a; if (blur > .3) c.filter = `blur(${blur.toFixed(1)}px)`; c.drawImage(LY, 0, 0); c.restore(); }
}
// seleção: a caixa branca varre a palavra, como texto marcado pelo cursor
export function marcado(c, s, x, y, size, q, { col = '#fff', ink = '#0c0c0d', weight = 800, alcas = 0, pad = .16 } = {}) {
  const w = width(c, s, size, weight), X = x - w / 2 - size * pad, Y = y - size * .9, Wd = w + size * pad * 2, Hh = size * 1.2;
  label(c, s, x, y, { size, weight, col, track: -.062, alpha: .35 }); c.save(); c.beginPath(); c.rect(X, Y, Wd * q, Hh); c.clip(); c.fillStyle = col; c.fillRect(X, Y, Wd, Hh); label(c, s, x, y, { size, weight, col: ink, track: -.062 }); c.restore();
  if (alcas > 0) { c.save(); c.globalAlpha *= alcas; c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(X - 14, Y - 14, Wd + 28, Hh + 28); c.fillStyle = col; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => c.fillRect(X - 19 + i * (Wd + 28), Y - 19 + j * (Hh + 28), 10, 10)); c.restore(); }
  return [X, Y, Wd, Hh];
}
export { clamp, lerp, range, at, E, hash, noise1 };
