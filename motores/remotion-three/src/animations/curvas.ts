// Curvas de movimento. Cada comportamento tem a sua; nada anda em velocidade constante.
export const TAU = Math.PI * 2;
export const limita = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mistura = (a: number, b: number, p: number) => a + (b - a) * p;
export const faixa = (t: number, a: number, b: number) => limita((t - a) / (b - a));

export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const f = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, s = x;
    for (let i = 0; i < 22; i++) { f(x1, x2, s) < x ? (lo = s) : (hi = s); s = (lo + hi) / 2; }
    return f(y1, y2, s);
  };
}
export const C = {
  chega: bezier(0.16, 1, 0.3, 1),        // entra rápido e assenta: textos e peças pequenas
  pico: bezier(0.7, 0, 0.3, 1),          // pico no meio: câmera e metamorfoses
  sai: bezier(0.7, 0, 0.84, 0),          // acelera e vai embora
  antecipa: bezier(0.55, -0.18, 0.2, 1), // recua um pouco antes de ir
  passa: bezier(0.3, 1.35, 0.45, 1),     // passa do ponto e volta
};
export const em = (t: number, t0: number, d: number, c = C.chega) => c(faixa(t, t0, t0 + d));

/** Mola amortecida que parte de 0 e assenta em 1. */
export function mola(t: number, rigidez = 170, atrito = 16) {
  if (t <= 0) return 0;
  const w = Math.sqrt(rigidez), z = Math.min(0.999, atrito / (2 * w)), wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}
/** Sorteio repetível: o mesmo i dá sempre o mesmo número (preview = render). */
export const sorte = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Ruído suave de 1 dimensão, usado na respiração da câmera. */
export const ruido = (x: number, k = 0) => Math.sin(x * 1.3 + k) * 0.5 + Math.sin(x * 2.17 + k * 2.3) * 0.3 + Math.sin(x * 0.61 + k * 4.1) * 0.2;
