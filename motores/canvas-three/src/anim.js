// anim.js — sistema de animação determinístico. Tudo é função do tempo t (segundos) da linha do tempo.
// Regra de ouro: nada de Date.now, Math.random, setTimeout ou requestAnimationFrame decidindo o quadro.

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, q) => a + (b - a) * q;
export const range = (t, a, b) => (b === a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a))); // 0..1 entre a e b
export const smoothstep = (a, b, x) => { const q = range(x, a, b); return q * q * (3 - 2 * q); };
export const mixArr = (a, b, q) => a.map((v, i) => lerp(v, b[i], q));

// Curva cúbica de Bézier com a mesma definição do CSS cubic-bezier(), resolvida por Newton + bisseção.
export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t;
  const dx = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { const e = sx(t) - x; if (Math.abs(e) < 1e-6) return sy(t); const d = dx(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
    let lo = 0, hi = 1; t = x;
    for (let i = 0; i < 30; i++) { const v = sx(t); if (Math.abs(v - x) < 1e-6) break; if (x > v) lo = t; else hi = t; t = (lo + hi) / 2; }
    return sy(t);
  };
}

// Biblioteca de curvas. Uma curva por TIPO de comportamento; não use a mesma em tudo.
export const CURVES = {
  reveal: [0.22, 1, 0.36, 1],     // revelar suave (texto, cartões entrando)
  fast: [0.16, 1, 0.3, 1],        // entrada rápida com chegada longa (premium)
  enter: [0.2, 0.8, 0.2, 1],      // resposta de interface
  cine: [0.65, 0, 0.35, 1],       // movimento de câmera
  slide: [0.76, 0, 0.24, 1],      // deslize editorial, troca de bloco
  exit: [0.7, 0, 0.84, 0],        // saída seca (acelera e some)
  soft: [0.33, 0, 0.2, 1],        // ajuste discreto
  standard: [0.4, 0, 0.2, 1],     // Material standard (produto)
  decel: [0, 0, 0.2, 1],          // Material decelerate
  accel: [0.4, 0, 1, 1],          // Material accelerate
  ios: [0.25, 0.1, 0.25, 1],      // ease do CSS / sensação iOS padrão
};
export const E = Object.fromEntries(Object.entries(CURVES).map(([k, v]) => [k, bezier(...v)]));
E.linear = x => x;
// aliases dos projetos anteriores
E.smooth = E.reveal; E.premium = E.fast; E.cinematic = E.slide; E.inOut = E.cine;

// Ultrapassagem controlada: chega além e assenta (k 0 = nenhuma; 1.2–1.8 = contida; >2.5 = desenho animado)
export const overshoot = (x, k = 1.5) => { x = clamp(x); const u = x - 1; return 1 + (k + 1) * u * u * u + k * u * u; };
E.over = x => overshoot(x, 1.5);
// Antecipação: recua um pouco antes de ir (k = profundidade do recuo)
export const anticipate = (x, k = 1.2) => { x = clamp(x); return x * x * ((k + 1) * x - k); };

// Mola amortecida analítica (0 → 1, velocidade inicial 0). Igual à física do Framer Motion / Reanimated.
export function spring(t, { mass = 1, damping = 22, stiffness = 180 } = {}) {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(stiffness / mass), z = damping / (2 * Math.sqrt(stiffness * mass));
  if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t)); }
  if (z === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const r1 = -w0 * (z - Math.sqrt(z * z - 1)), r2 = -w0 * (z + Math.sqrt(z * z - 1));
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}
export const sp = (t, t0, cfg) => spring(t - t0, cfg);
export const SPR = {
  ui: { mass: 1, damping: 22, stiffness: 180 },      // componente de interface
  snappy: { mass: 1, damping: 26, stiffness: 320 },  // toque, toggle, chip
  bouncy: { mass: 1, damping: 14, stiffness: 220 },  // carimbo, conquista (use pouco)
  heavy: { mass: 2.2, damping: 34, stiffness: 120 }, // objeto grande (aparelho, painel)
  soft: { mass: 1, damping: 30, stiffness: 90 },     // ajuste lento
};

// Progresso com curva entre a e a+d: at(t, 1.2, .5, E.reveal)
export const at = (t, a, d, ease = E.reveal) => ease(range(t, a, a + d));

// Chaves: ks = [[t, valor (número ou array), curvaAteEsteValor?], ...]
export function keys(t, ks, ease = E.cine) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [t1, v1, e] = ks[i], [t0, v0] = ks[i - 1];
    if (t <= t1) { const q = (typeof e === 'function' ? e : E[e] || ease)(range(t, t0, t1)); return Array.isArray(v0) ? mixArr(v0, v1, q) : lerp(v0, v1, q); }
  }
  return ks[ks.length - 1][1];
}

// Defasagem (stagger): início do item i de n espalhados em 'spread' segundos, com curva na distribuição
export const stagger = (i, n, spread, from = 'start', ease = E.linear) => {
  const k = n <= 1 ? 0 : from === 'center' ? Math.abs(i - (n - 1) / 2) / ((n - 1) / 2) : from === 'end' ? (n - 1 - i) / (n - 1) : i / (n - 1);
  return ease(k) * spread;
};

// Pseudoaleatório determinístico (xorshift) e ruído suave 1D para tremidas de câmera e variações orgânicas
export function rng(seed = 1) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
export const hash = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 101) * 2 - 1, hash(i + 1 + seed * 101) * 2 - 1, u); }
// tremida de câmera na mão: amplitude a, frequência f (Hz), por eixo
export const handheld = (t, a = 1, f = 0.6, seed = 0) => [noise1(t * f, seed) * a, noise1(t * f, seed + 7) * a, noise1(t * f * 0.7, seed + 13) * a * 0.3];

// Pulso 0→1→0 (toques, destaques)
export const pulse = (t, a, d) => { const q = range(t, a, a + d); return Math.sin(Math.PI * q); };

// Ritmo de digitação humano: devolve os instantes de cada caractere (irregular, pausas em espaço e pontuação)
export function typingTimes(str, t0, step = 0.034, seed = 3) {
  const out = []; let t = t0;
  for (let i = 0; i < str.length; i++) { out.push(t); const c = str[i]; t += step * (0.7 + hash(i + seed) * 0.7) + (c === ' ' ? step * 0.5 : 0) + (/[.,!?;:]/.test(c) ? step * 3 : 0); }
  out.end = t; return out;
}
export const typedCount = (times, t) => { let n = 0; while (n < times.length && times[n] <= t) n++; return n; };

// Tabela de obturador: [[a partir de t, obturador (0.5 = 180°), amostras], ...] → [obturador, amostras]
export const shutterAt = (table, t) => { let s = table[0]; for (const k of table) if (t >= k[0]) s = k; return [s[1], s[2]]; };

// Conversões úteis
export const frames = (n, fps = 60) => n / fps;      // quadros → segundos
export const toFrame = (t, fps = 60) => Math.round(t * fps);
