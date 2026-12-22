// Legenda palavra por palavra. Os tempos vêm da narração; o texto, deste arquivo.
import React from 'react';
import { useCurrentFrame, staticFile } from 'remotion';
import palavras from '../palavras.json';
import { DUR, FPS, CLARO_LEGENDA } from '../animations/tempos';
import { em } from '../animations/curvas';

// Correções do que o reconhecedor de voz escreveu errado.
const TROCA: Record<string, string> = { '3.js': 'Three.js' };
type P = { s: string; t: number };
export const BLOCOS: { de: number; ate: number; p: P[] }[] = (() => {
  const W = (palavras as [string, number][]).map(([s, t]) => ({ s: TROCA[s] ?? s, t })), B: P[][] = []; let b: P[] = [];
  W.forEach((w, i) => { b.push(w); const n = b.map((x) => x.s).join(' ').length, prox = W[i + 1]?.s.length ?? 0; if (/[.?]$/.test(w.s) || (/,$/.test(w.s) ? n > 7 : n + prox > 23)) { B.push(b); b = []; } }); if (b.length) B.push(b);
  return B.map((p, i) => ({ de: p[0].t - 0.04, ate: Math.min((B[i + 1]?.[0].t ?? DUR) - 0.04, p[p.length - 1].t + 1.0), p }));
})();
export const Legendas: React.FC = () => {
  const t = useCurrentFrame() / FPS, b = BLOCOS.find((x) => t >= x.de && t < x.ate); if (!b) return null;
  const luz = CLARO_LEGENDA.some(([a, z]) => t >= a && t < z), halo = luz ? '240,240,240' : '10,10,11';
  const tinta = CLARO_LEGENDA.some(([a, z]) => t >= a && t < z) ? '12,12,13' : '255,255,255';
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 1488, textAlign: 'center', fontFamily: 'Legenda', fontWeight: 600, fontSize: 45, letterSpacing: '-0.02em', lineHeight: 1.15, whiteSpace: 'nowrap', textShadow: `0 0 14px rgba(${halo},.95), 0 0 26px rgba(${halo},.9), 0 0 40px rgba(${halo},.8)` }}>
      <span>{b.p.map((w, i) => { const p = em(t, w.t - 0.05, 0.16); return <span key={i} style={{ color: `rgba(${tinta},${0.3 + 0.7 * p})` }}>{w.s}{i < b.p.length - 1 ? ' ' : ''}</span>; })}</span>
    </div>
  );
};
export const FONTES = `@font-face{font-family:Legenda;font-weight:600;src:url(${staticFile('fontes/InterDisplay-SemiBold.ttf')})}`;
