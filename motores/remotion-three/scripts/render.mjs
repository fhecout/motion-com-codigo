// Render do filme: node scripts/render.mjs saida.mp4 [composição=Filme] [amostras=6] [de] [ate] [props json]
import { bundle } from '@remotion/bundler'; import { selectComposition, renderMedia } from '@remotion/renderer'; import path from 'node:path';
const [, , saida, id = 'Filme', am = '6', de, ate, extra = '{}'] = process.argv, t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public') });
const op = { chromiumOptions: { gl: process.env.GL || 'swangle' }, browserExecutable: process.env.CHROME_PATH || null }, inputProps = { amostras: +am, legendas: false, som: 'audio/mix.wav', ...JSON.parse(extra) };
const composition = await selectComposition({ serveUrl, id, inputProps, ...op }); let ult = 0;
await renderMedia({ serveUrl, composition, inputProps, codec: 'h264', outputLocation: saida, crf: +(process.env.CRF || 14), x264Preset: 'medium', pixelFormat: 'yuv420p', colorSpace: 'bt709', imageFormat: 'jpeg', jpegQuality: 96, concurrency: +(process.env.TAREFAS || 4), timeoutInMilliseconds: 180000, frameRange: de ? [Math.round(de * 60), Math.min(composition.durationInFrames, Math.round(ate * 60)) - 1] : null, audioCodec: 'aac', audioBitrate: '256k', ...op,
  onProgress: ({ renderedFrames }) => { if (renderedFrames - ult >= 120) { ult = renderedFrames; console.log(renderedFrames, 'quadros', Math.round((Date.now() - t0) / 1000) + 's'); } } });
console.log('pronto', saida, Math.round((Date.now() - t0) / 1000) + 's'); process.exit(0);
