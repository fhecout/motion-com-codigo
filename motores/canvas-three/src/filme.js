// filme.js — exemplo de 8 s com os quatro movimentos principais. Troque textos, teclas e tempos pelos seus.
// Regra: nada de Date.now nem Math.random. Todo quadro é função de t (segundos).
import { W, H, bg, orbit, glow, text, cursor, keys3d, DEF, font, camada, marcado, label, rr, clamp, lerp, range, at, E } from './kit.js';
export const DUR = 8, LOGOS = []; // LOGOS: nomes de SVGs em assets/ que você tem o direito de usar
export async function prepara() {}
const INK = '#0c0c0d', BR = '#fff';
const letra = (s, size) => (c, k) => { font(c, size, 800); c.textBaseline = 'middle'; c.fillStyle = k; c.fillText(s, -c.measureText(s).width / 2, 6); };
DEF.marca = { w: 800, h: 290, draw: letra('sua ideia', 120) };
'FEITO'.split('').forEach((s, i) => DEF['f' + i] = { w: 200, h: 226, white: true, draw: letra(s, 130) });

const deriva = t => ({ rot: Math.sin(t * .8) * .014, dy: Math.sin(t * 1.15) * 5 });
const sai = (t, t0, d = .34) => { const q = E.exit(range(t, t0, t0 + d)); return { z: 1 + .42 * q, rot: Math.sin(t * .8) * .014 - .11 * q, a: 1 - q, blur: 18 * q }; };
function par(c, t, y, fina, tf, forte, tp, col = BR) { text(c, t, fina, 540, y, { size: 80, weight: 360, col, t0: tf, st: .014 }); text(c, t, forte, 540, y + 144, { size: 156, col, t0: tp }); }
function placa(c, q, y, w, h) { const Wd = lerp(w, 1500, q), Hh = lerp(h, 2700, q); c.save(); c.translate(540, lerp(y, 960, q)); c.rotate(-.03 * (1 - q)); c.fillStyle = '#9b9b9b'; c.fillRect(-Wd / 2, -Hh / 2 - 20, Wd, Hh + 40); c.fillStyle = '#f4f4f3'; rr(c, -Wd / 2, -Hh / 2, Wd, Hh, 24 * (1 - q)); c.fill(); c.restore(); }

function abertura(c, t) { // tecla gigante encolhe e abre espaço para a frase
  const s = E.cine(range(t, .6, 1.2)); camada(c, sai(t, 2.4), g => { glow(g, 540, 800, 620, .1); orbit(g, 540, 860, 330, t, at(t, .9, .6)); keys3d(g, [{ id: 'marca', x: 540, y: lerp(890, 720, s), s: lerp(1.16, .5, s), rx: lerp(-.16, -.4, s), ry: lerp(-.3, .12, s), rz: lerp(.16, -.05, s) }]); par(g, t, 965, 'vira um vídeo', .9, 'em código', 1.35); });
}
function caixa(c, t) { // o cursor marca a palavra e a caixa vira o fundo da próxima cena
  const q = E.cine(range(t, 2.88, 3.25)), ex = E.slide(range(t, 3.5, 3.9)); if (t < 3.95) camada(c, deriva(t), g => { text(g, t, 'cada cena', 540, 830, { size: 84, weight: 360, t0: 2.65 }); marcado(g, 'puxa', 540, 1010, 180, q, { alcas: 1 - range(t, 3.4, 3.5) }); });
  if (ex > 0) { if (ex < 1) placa(c, ex, 950, 520, 216); else bg(c, true, t); camada(c, deriva(t), g => { label(g, 'puxa', 540, 1010, { size: 180, weight: 800, col: INK, track: -.062, alpha: 1 - range(t, 4.1, 4.3) }); par(g, t, 860, 'a próxima', 4.3, 'sem corte', 4.6, INK); }); }
  cursor(c, 290 + 520 * q, 1090, 1.15, { col: t > 3.65 ? INK : BR, edge: t > 3.65 ? BR : '#111', press: Math.exp(-(((t - 3.5) * 16) ** 2)), a: range(t, 2.7, 2.85) * (1 - range(t, 4.1, 4.3)) });
}
function divide(c, t) { // corte diagonal e teclas finais
  const q = E.cine(range(t, 5.0, 5.5)), x = lerp(1300, -200, q); c.save(); c.beginPath(); c.moveTo(x + 150, 0); c.lineTo(1600, 0); c.lineTo(1600, H); c.lineTo(x - 150, H); c.clip(); bg(c, false, t);
  camada(c, deriva(t), g => { glow(g, 540, 760, 640, .15); const ks = []; for (let i = 0; i < 5; i++) { const p = at(t, 5.5 + i * .08, .36, E.fast); if (p > 0) ks.push({ id: 'f' + i, x: 170 + i * 185, y: lerp(1050, 760, p) + Math.sin(t * 1.7 + i) * 5, s: .94, rx: -.42, ry: (2 - i) * .07, rz: .03, a: clamp(p * 1.6) }); } keys3d(g, ks); par(g, t, 1090, 'quadro a quadro', 6.0, 'por você', 6.4); }); c.restore();
}
export function draw(c, t) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; bg(c, false, t); if (t < 2.8) abertura(c, t); if (t > 2.6 && t < 5.55) caixa(c, t); if (t >= 5) divide(c, t); }
export function overlay() {}
export const FAST = [[.55, 1.3, 5], [2.4, 2.9, 5], [3.5, 3.95, 12], [5.0, 5.55, 12], [5.55, 6.3, 5]]; // [início, fim, amostras] do desfoque de movimento
export function capa(c) { draw(c, 7.4); }
