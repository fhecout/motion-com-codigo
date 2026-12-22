// pecas.js — cenas prontas para copiar para o filme. Todas recebem o contexto, o tempo e o instante inicial t0.
import { H, TAU, bg, glow, label, rr, clamp, lerp, range, at, E } from './kit.js';
const INK = '#0c0c0d', BR = '#fff';

// medidor: ponteiro sobe até o valor (0 a 100), com o número no centro
export function medidor(c, t, { t0 = 0, valor = 50, y = 720, sufixo = '%', col = BR } = {}) {
  const a0 = Math.PI * .75, aw = Math.PI * 1.5, op = at(t, t0, .5, E.fast), v = valor * at(t, t0 + .3, .9, E.fast); if (op <= 0) return;
  c.save(); c.translate(540, y); c.scale(lerp(.6, 1, op), lerp(.6, 1, op)); c.globalAlpha *= clamp(op);
  for (let i = 0; i <= 80; i++) { const g = i % 10 === 0; c.save(); c.rotate(a0 + aw * i / 80); c.fillStyle = col; c.globalAlpha *= i / .8 <= v ? 1 : .28; c.fillRect(292 - (g ? 48 : 28), -2, g ? 48 : 28, g ? 6 : 3.5); c.restore(); }
  const th = a0 + aw * v / 100, x = Math.cos(th) * 222, yy = Math.sin(th) * 222; if (col === BR) glow(c, x, yy, 140, .6); c.fillStyle = col; c.beginPath(); c.arc(x, yy, 13, 0, TAU); c.fill();
  label(c, Math.round(v) + sufixo, 0, 54, { size: 160, weight: 850, col, track: -.07 }); c.restore();
}
// dividida: metade clara, metade escura. desenha(ctx, cor, escuro) é chamada uma vez para cada lado
export function dividida(c, t, { t0 = 0, x = 540 } = {}, desenha) {
  const q = E.cine(range(t, t0, t0 + .5)), d = lerp(1260, x, q), i = 170 * (1 - q) + 130 * Math.sin(Math.PI * q); bg(c, true, t); desenha(c, INK, false);
  c.save(); c.beginPath(); c.moveTo(d + i, 0); c.lineTo(1600, 0); c.lineTo(1600, H); c.lineTo(d - i, H); c.closePath(); c.clip(); bg(c, false, t); desenha(c, BR, true); c.restore();
}
// linha do tempo: uma barra por etapa e um ponteiro que anda. etapas = [inícios em segundos]
export function linhaDoTempo(c, t, { etapas, fim, y = 850, col = BR } = {}) {
  const X = q => lerp(100, 980, clamp((q - etapas[0]) / (fim - etapas[0]))); c.save();
  for (let i = 0; i <= 44; i++) { const h = i % 5 ? 10 : 20; c.globalAlpha = .45; c.fillStyle = col; c.fillRect(100 + i * 20, y - h, 2, h); } c.globalAlpha = 1;
  etapas.forEach((a, i) => { const b = etapas[i + 1] ?? fim, w = X(b) - X(a) - 4, Y = y + 24 + i * 40; c.fillStyle = col; c.globalAlpha = .12; c.fillRect(X(a), Y, w, 32); c.globalAlpha = 1 - i * .16; c.fillRect(X(a), Y, w * clamp((t - a) / (b - a)), 32); });
  c.globalAlpha = 1; c.fillStyle = col; c.fillRect(X(t) - 1.5, y - 26, 3, 50 + etapas.length * 40); c.beginPath(); c.arc(X(t), y - 28, 8, 0, TAU); c.fill(); c.restore();
}
