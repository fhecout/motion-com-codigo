// Exemplo completo de 9,5 s. As mesmas 64 linhas viram escultura, campo, geodésica, quadros e cursor.
import { Texto, medir } from '../typography/Texto';
import { Disco, Sombra } from '../components/Pecas';
import { Assinatura } from '../components/Assinatura';
import { T } from '../animations/tempos';
import { C, em, mistura } from '../animations/curvas';
import { preso } from '../animations/preso';
const TINTA = 0.0035, TAM = 2.5, Y = -4.3, m = medir('código.', TAM), PONTO = { x: -m.w / 2 + m.x[6] + 0.145 * TAM, y: Y + 0.075 * TAM };
export const Exemplo = () => (
  <>
    <Texto s="isto é" tam={1.1} fonte="leve" y={-1.7} de={T.titulo} ate={T.campo - 0.5} />
    <Texto s="código." tam={TAM} y={Y} de={T.titulo + 0.35} passo={0.03} anima={(t, o) => { o.visible = o.visible && t < T.campo; }} />
    {/* o ponto final cresce e vira o fundo claro */}
    <Disco cor={0.93} anima={(t, d) => { const a = T.campo - 0.54; d.visible = t > a && t < T.campo + 0.02; const p = em(t, a, 0.54, C.pico); d.position.set(mistura(PONTO.x, 0, p), mistura(PONTO.y, 0, p), mistura(0.02, -3.2, em(t, a, 0.16))); d.scale.setScalar(mistura(0.075 * TAM, 17, p)); }} />
    <Sombra z={-1} de={T.campo} ate={T.escuro} />
    <Texto s="uma função" tam={1.0} fonte="leve" cor={TINTA} de={T.campo + 0.35} ate={T.escuro - 0.85} frente anima={preso(0, -3.0)} />
    <Texto s="move tudo" tam={1.95} cor={TINTA} de={T.campo + 0.6} ate={T.escuro - 0.83} frente anima={preso(0, -4.8)} />
    <Texto s="muda a forma" tam={1.45} y={-3.4} de={T.escuro + 0.1} ate={T.quadros - 0.1} frente />
    <Texto s="muda o vídeo" tam={1.45} de={T.quadros + 0.1} ate={T.assinatura - 0.42} frente anima={preso(0, -4.6)} />
    <Assinatura de={T.assinatura} />
  </>
);
