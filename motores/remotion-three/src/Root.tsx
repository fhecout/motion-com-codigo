import React from 'react';
import { Composition } from 'remotion';
import { Filme } from './compositions/Filme';
import { FPS, QUADROS } from './animations/tempos';
export const Root: React.FC = () => <Composition id="Filme" component={Filme as any} durationInFrames={QUADROS} fps={FPS} width={1080} height={1920} defaultProps={{ amostras: 1, legendas: false, som: 'audio/mix.wav' }} />;
