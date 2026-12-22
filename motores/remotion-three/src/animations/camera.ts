// Câmera: lista de movimentos. Cada um leva da pose atual até a próxima com curva própria.
import { C, em, mistura, ruido } from './curvas';
import { T } from './tempos';
type P3 = [number, number, number];
/** p posição, a alvo, giro (rolagem), fov, lente (abertura; 0 = tudo nítido), foco (distância), brilho e luzY do fundo */
export type Olhar = { p: P3; a: P3; giro: number; fov: number; lente: number; foco: number; brilho: number; luzY: number };
const FOV = 39.15; // com esta lente, a 27 de distância, 1 unidade = 100 px
const base: Olhar = { p: [0, 0, 27], a: [0, 0, 0], giro: 0, fov: FOV, lente: 0, foco: 27, brilho: 1, luzY: 0.62 };
type Mov = { t: number; d: number; c?: (x: number) => number; para: Partial<Olhar> };
const FRENTE: Partial<Olhar> = { p: [0, 0, 27], a: [0, 0, 0], giro: 0, lente: 0, foco: 27, fov: FOV };
/** Movimentos prontos. Cada um devolve entradas para a lista MOV. */
export const PRESETS = {
  volta: (t: number, d = 0.8): Mov => ({ t, d, c: C.pico, para: { ...FRENTE } }),
  corta: (t: number, p: P3): Mov => ({ t, d: 0, para: { ...FRENTE, p } }), // use só com a tela coberta
  chega: (t: number, d = 0.9): Mov => ({ t, d, c: C.chega, para: { p: [0, 0, 27] } }),
  orbita: (t: number, d = 0.8, lado = 1): Mov => ({ t, d, c: C.pico, para: { p: [17 * lado, 6, 19], a: [0, 0.5, 0], giro: 0.06 * lado } }),
  rasante: (t: number, d = 1, lado = 1): Mov => ({ t, d, c: C.pico, para: { p: [-7 * lado, -3.5, 22], a: [0.2, 0.6, 0], giro: -0.06 * lado } }),
  mergulha: (t: number, y = 2.7, d = 0.45): Mov => ({ t, d, c: C.sai, para: { p: [0, y, 1.2], a: [0, y, 0] } }),
  focoCurto: (t: number, foco: number, lente = 0.3, d = 0.5): Mov => ({ t, d, c: C.pico, para: { foco, lente } }),
};
const MOV: Mov[] = [
  PRESETS.volta(-0.35, 1.6),
  PRESETS.rasante(T.campo - 0.45, 1.05),
  PRESETS.volta(T.escuro - 1.1, 0.95),
  PRESETS.corta(T.escuro, [0, 0, 21]), PRESETS.chega(T.escuro),
  PRESETS.orbita(T.quadros - 0.2, 0.9, -0.35),
  PRESETS.volta(T.assinatura - 0.35, 0.7),
];
export function camera(t: number): Olhar {
  const o: any = { ...base, p: [5.5, -7.5, 11.5], a: [0, 2.8, 0], giro: 0.35, lente: 0, foco: 12 };
  for (const m of MOV) { if (t < m.t) break; const p = m.d ? em(t, m.t, m.d, m.c) : 1; for (const [k, v] of Object.entries(m.para)) o[k] = Array.isArray(v) ? v.map((x, i) => mistura(o[k][i], x, p)) : mistura(o[k], v as number, p); }
  const r = t > T.assinatura ? 0.25 : 1; o.p = [o.p[0] + ruido(t * 0.7) * 0.22 * r, o.p[1] + ruido(t * 0.6, 3) * 0.16 * r, o.p[2]]; // respiração mínima
  if (o.lente < 0.01) o.lente = 0;
  return o;
}
