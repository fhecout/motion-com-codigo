import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { Palco } from '../three/Palco';
import { Linhas } from '../three/Linhas';
import { Legendas, FONTES } from '../components/Legendas';
import { fimDoNome } from '../components/Assinatura';
import { CURSOR } from '../animations/formacoes';
import { Exemplo } from '../scenes/Exemplo';
Object.assign(CURSOR, fimDoNome());
/** amostras: 1 na prévia, 6 no render. Mais amostras deixam o desfoque mais liso e o render mais lento. */
export const Filme: React.FC<{ amostras: number; legendas: boolean; som: string | null }> = ({ amostras, legendas, som }) => (
  <AbsoluteFill style={{ backgroundColor: '#0c0c0d' }}>
    <style>{FONTES}</style>
    <ThreeCanvas width={1080} height={1920} dpr={1} gl={{ antialias: false, alpha: false, preserveDrawingBuffer: true }} camera={{ near: 0.5, far: 200 }}>
      <Palco amostras={amostras}><Linhas /><Exemplo /></Palco>
    </ThreeCanvas>
    {legendas ? <Legendas /> : null}
    {som ? <Audio src={staticFile(som)} /> : null}
  </AbsoluteFill>
);
