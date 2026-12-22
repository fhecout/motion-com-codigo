// As formações: para onde cada uma das 64 linhas vai em cada momento.
// Uma formação é uma função (i, t) -> estado. O ROTEIRO, no fim do arquivo, diz quando cada uma entra.
import * as THREE from 'three';
import { C, TAU, em, limita, mistura, sorte } from './curvas';
import { T } from './tempos';

export type Linha = { x: number; y: number; z: number; q: THREE.Quaternion; L: number; dobra: number; w: number; h: number; canto: number; cor: number; metal: number; fosco: number; chapado: number; arco: number };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const giro = (x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const nova = (o: Partial<Linha>): Linha => ({ x: 0, y: 0, z: 0, q: giro(), L: 1, dobra: 0, w: 0.05, h: 0.05, canto: 1, cor: 0.9, metal: 1, fosco: 0.24, chapado: 0, arco: 0, ...o });
const some = (o: Partial<Linha> = {}) => nova({ L: 0.001, w: 0.0005, h: 0.0005, ...o });
const CROMO = { cor: 0.92, metal: 1, fosco: 0.16 }, GRAFITE = { cor: 0.2, metal: 1, fosco: 0.3 }, TINTA = { cor: 0.008, metal: 0, fosco: 0.42 };
function grupo(s: Linha, q: THREE.Quaternion, x = 0, y = 0, z = 0, k = 1) { const p = V(s.x, s.y, s.z).multiplyScalar(k).applyQuaternion(q); s.x = p.x + x; s.y = p.y + y; s.z = p.z + z; s.q = q.clone().multiply(s.q); s.L *= k; s.w *= k; s.h *= k; return s; }
const base = (X: THREE.Vector3, Y: THREE.Vector3) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, X.clone().cross(Y)));

// ---------- escultura de anéis: linha -> anel -> forma ----------
function anel(th: number, t: number, Rb: number, r: number, inc: number, o: Partial<Linha>) {
  const er = V(Math.cos(th), Math.sin(th), 0), q = base(er, V(0, 0, 1)).multiply(giro(0, inc, 0));
  return nova({ x: er.x * Rb, y: er.y * Rb, q, L: TAU * r, dobra: TAU, ...o });
}
export const estouro = (i: number, t: number) => {
  const a = i * 2.399963, R = 0.9 + 3.4 * Math.sqrt(i / 64), k = 1 + t * 0.8;
  return nova({ x: Math.cos(a) * R * k, y: 2.6 + Math.sin(a) * R * k, z: 9 - sorte(i) * 26 + t * 14, q: giro(0, Math.PI / 2, 0), L: 7 + 9 * sorte(i + 9), w: 0.07, h: 0.07, ...CROMO });
};
export const escultura = (i: number, t: number) => {
  const th = (i / 64) * TAU, r = 1.0 + 0.46 * Math.sin(3 * th - t * 2.4);
  const s = anel(th + t * 0.25, t, 2.3, r, 0.55 * Math.sin(2 * th + t * 1.7), { w: 0.075, h: 0.17, cor: 0.95, fosco: 0.17 });
  return grupo(s, giro(-0.95 + 0.25 * Math.sin(t * 0.8), 0.35 + t * 0.28, t * 0.12), 0, 3.2, 0, 1.1);
};
// ---------- campo 8 x 8 sobre fundo claro: cada peça obedece à mesma função ----------
export const campo = (i: number, t: number) => {
  const c = i % 8, l = Math.floor(i / 8), x = (c - 3.5) * 1.08, y = (l - 3.5) * 1.08, d = Math.hypot(x, y), f = em(t, T.campo + 0.5, 0.7, C.pico);
  return nova({ x, y: 3.3 + y, z: 0.3 + f * 0.7 * Math.sin(d * 0.9 - t * 6), q: giro(0, 0, f * Math.sin(d * 0.75 - (t - T.campo) * 5) * 1.2), L: 1.0, w: 0.26, h: 0.26, ...TINTA, cor: (c + l) % 2 ? 0.006 : 0.13 });
};
// ---------- uma linha cresce até cobrir a tela: é assim que o fundo troca sem corte ----------
export const cobre = (i: number, t: number) => (i || t > T.escuro + 0.005 ? some({ y: 2.7, cor: 0.3 }) : nova({ z: 3, q: giro(0, 0, Math.PI / 2), L: 24, w: 14, h: 0.05, cor: 0.0022, chapado: 1, metal: 0 }));
// ---------- duas geodésicas, uma dentro da outra ----------
const ICO = (() => { const g = (1 + Math.sqrt(5)) / 2, v = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map((a) => V(a[0], a[1], a[2]).normalize()), e: [THREE.Vector3, THREE.Vector3][] = []; for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) if (v[a].distanceTo(v[b]) < 1.1) e.push([v[a], v[b]]); return e; })();
export const geodesica = (i: number, t: number) => {
  if (i >= 60) return some({ y: 2.5, z: 0, cor: 0.0022, chapado: 1, metal: 0 }); const fora = i < 30, [a, b] = ICO[i % 30], R = fora ? 3.1 : 1.55, d = b.clone().sub(a), m = a.clone().add(b).multiplyScalar(R / 2), X = d.clone().normalize(), Y = m.clone().normalize();
  return grupo(nova({ x: m.x, y: m.y, z: m.z, q: base(X, Y), L: d.length() * R, w: fora ? 0.085 : 0.12, h: fora ? 0.085 : 0.12, ...(fora ? CROMO : { cor: 0.3, metal: 1, fosco: 0.22 }) }), giro(0.35 + t * 0.5 * (fora ? 1 : -1.6), t * 1.1 * (fora ? 1 : -1), 0.2), 0, 2.7, 0);
};
// ---------- molduras 9:16 em fila: quadros de vídeo ----------
function moldura(i: number, a: number, b: number, o: Partial<Linha>) { const l = i % 4, e = o.w ?? 0.05; return l < 2 ? nova({ y: l ? -b : b, L: 2 * a + e, ...o }) : nova({ x: l === 2 ? -a : a, q: giro(0, 0, Math.PI / 2), L: 2 * b + e, ...o }); }
export const quadros = (i: number, t: number) => {
  const k = Math.floor(i / 4), vez = 1 - limita(Math.abs(((t * 22) % 20) - k) / 1.6);
  return grupo(moldura(i, 1.75, 3.1, { z: (7.5 - k) * 0.62, w: 0.045 + vez * 0.05, h: 0.045 + vez * 0.05, cor: mistura(0.3, 1, vez), metal: 1 - vez, fosco: 0.25, chapado: vez }), giro(0.08, -0.78 + (t - T.quadros) * 0.2, 0), 0, 2.75, 0);
};
// ---------- onda de barras ----------
export const onda = (i: number, t: number) => { const x = (i - 31.5) * 0.148, v = Math.exp(-x * x * 0.09); return nova({ x, y: 3, q: giro(0, 0, Math.PI / 2), L: 0.25 + 3.2 * v * Math.abs(Math.sin(i * 0.33 - t * 6) * Math.sin(i * 0.11 + t * 2.3)), w: 0.075, h: 0.2, ...CROMO }); };
// ---------- as 64 viram um cursor só ----------
export const CURSOR = { x: 0, y: 0 }; // a composição preenche com o fim do nome
export const cursor = (i: number, t: number) => { const u = t - T.assinatura, on = u > 1.4 && (u - 1.4) % 1 > 0.55 ? 0 : 1; return nova({ x: mistura(-4.2, CURSOR.x + 0.22, em(t, T.assinatura + 0.4, 0.75, C.pico)), y: CURSOR.y + 0.57, z: 0.05 - i * 0.0005, q: giro(0, 0, Math.PI / 2), L: on ? 1.36 : 0.0001, w: on ? 0.2 : 0.0001, h: 0.05, canto: 0.15, cor: 0.95, metal: 0, chapado: 1 }); };

/** t início, d duração, atraso por linha, curva e arco (quanto a linha vem para a frente no caminho). */
type Entrada = { t: number; d: number; forma: (i: number, t: number) => Linha; atraso?: (i: number) => number; curva?: (x: number) => number; arco?: number };
export const ROTEIRO: Entrada[] = [
  { t: -9, d: 0.1, forma: estouro },
  { t: -0.2, d: 1.0, forma: escultura, atraso: (i) => i * 0.0055 },
  { t: T.campo - 0.5, d: 0.8, forma: campo, atraso: (i) => sorte(i) * 0.14, arco: 1.6 },
  { t: T.escuro - 0.45, d: 0.43, forma: cobre },
  { t: T.escuro, d: 0.62, forma: geodesica, atraso: (i) => (i % 30) * 0.004, curva: C.chega },
  { t: T.quadros - 0.2, d: 0.62, forma: quadros, atraso: (i) => Math.floor(i / 4) * 0.012, arco: 0.8 },
  { t: T.assinatura - 0.3, d: 0.6, forma: cursor, atraso: (i) => sorte(i) * 0.1, arco: 1.2 },
];
for (const g of ROTEIRO) if (g.arco) { const f = g.forma, a = g.arco; g.forma = (i, t) => { const s = f(i, t); s.arco = a; return s; }; }
const passo = (g: Entrada, i: number, t: number) => { const x = (t - g.t - (g.atraso?.(i) ?? 0)) / g.d; return x <= 0 ? 0 : x >= 1 ? 1 : Math.max(1e-6, (g.curva ?? C.pico)(x)); };
function junta(a: Linha, b: Linha, p: number): Linha {
  const o = { ...a, q: a.q.clone().slerp(b.q, limita(p)) } as any;
  for (const k of ['x', 'y', 'z', 'L', 'dobra', 'w', 'h', 'canto', 'cor', 'metal', 'fosco', 'chapado']) o[k] = mistura((a as any)[k], (b as any)[k], p);
  o.L = Math.max(o.L, 0.0005); o.w = Math.max(o.w, 0.0003); o.h = Math.max(o.h, 0.0003); o.z += Math.sin(Math.PI * limita(p)) * b.arco; return o;
}
export function linha(i, t) {
  let s = ROTEIRO[0].forma(i, t);
  for (const g of ROTEIRO) {
    const p = passo(g, i, t);
    if (p <= 0) break;
    const alvo = g.forma(i, t);
    s = p < 1 ? junta(s, alvo, p) : alvo;
  }
  return s;
}
