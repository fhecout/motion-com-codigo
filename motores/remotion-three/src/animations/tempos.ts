// O mapa do vídeo, em segundos. Com narração, troque estes números pelos tempos medidos na voz.
export const FPS = 60;
export const DUR = 9.5;
export const QUADROS = Math.round(FPS * DUR);
export const T = { titulo: 0.15, campo: 2.6, escuro: 4.9, quadros: 6.0, assinatura: 7.3 };
export const MARCA = { linhas: ['SEU', 'NOME'], perfil: '@seuperfil' };
/** Trechos com fundo claro. A troca só acontece com a tela inteira coberta por uma peça da cena. */
export const CLARO: [number, number][] = [[T.campo, T.escuro]];
/** A legenda troca de cor quando a peça que cobre a tela passa por ela. */
export const CLARO_LEGENDA: [number, number][] = [[T.campo - 0.3, T.escuro - 0.22]];
/** 0 no instante da troca, 1 depois de 0,4 s: o fundo começa liso, igual à peça que cobriu a tela. */
export const desdeTroca = (t: number) => Math.min(1, ...CLARO.flat().map((x) => (t < x ? 1 : (t - x) / 0.4)));
export const claro = (t: number) => CLARO.some(([a, b]) => t >= a && t < b);
