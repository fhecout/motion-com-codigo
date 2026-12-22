// Quadros parados: node scripts/quadros.mjs 0.5,1.2,3 pasta [amostras=1] [escala=1] [props json] [composição=Filme]
import { bundle } from '@remotion/bundler'; import { selectComposition, renderStill, openBrowser } from '@remotion/renderer'; import fs from 'node:fs'; import path from 'node:path';
const [, , ts, pasta, am = '1', esc = '1', extra = '{}', id = 'Filme'] = process.argv; fs.mkdirSync(pasta, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public') });
const op = { chromiumOptions: { gl: process.env.GL || 'swangle' }, browserExecutable: process.env.CHROME_PATH || null }; const inputProps = { amostras: +am, legendas: false, som: null, ...JSON.parse(extra) };
const L = ts.split(',').map(Number); await Promise.all([0, 1, 2, 3].filter((k) => k < L.length).map(async (k) => {
  const b = await openBrowser('chrome', op), composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: b, ...op });
  for (let i = k; i < L.length; i += 4) await renderStill({ serveUrl, composition, inputProps, frame: Math.round(L[i] * 60), output: path.join(pasta, L[i].toFixed(2).padStart(5, '0') + '.jpg'), imageFormat: 'jpeg', jpegQuality: 92, scale: +esc, puppeteerInstance: b, timeoutInMilliseconds: 120000, onBrowserLog: (l) => /error/i.test(l.type) && console.log(l.text), ...op });
  await b.close({ silent: true });
})); process.exit(0);
