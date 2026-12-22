import { init3d, loadLogos, W, H } from './kit.js'; import { draw, overlay, prepara, LOGOS, capa, FAST, DUR } from './filme.js';
const cv = document.getElementById('c'), c = cv.getContext('2d'); const sub = document.createElement('canvas'); sub.width = W; sub.height = H; const g = sub.getContext('2d');
await document.fonts.load('800 50px Inter'); await document.fonts.load('400 50px Inter'); await document.fonts.load('500 30px Mono'); await loadLogos(LOGOS); await prepara(); init3d();
window.DUR = DUR; window.frame = (t, mb = 1) => { const f = mb && FAST.find(([a, b]) => t >= a && t < b); if (!f) draw(c, t); else { const n = f[2]; for (let i = 0; i < n; i++) { draw(g, t + ((i + .5) / n - .5) * .55 / 60); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1 / (i + 1); c.drawImage(sub, 0, 0); } c.globalAlpha = 1; } overlay(c, t); };
window.shot = (t, mb, q = .95) => { window.frame(t, mb); return cv.toDataURL('image/jpeg', q); }; window.capa = n => { capa(c, n); return cv.toDataURL('image/png'); }; frame(0, 0); window.ready = true;
if (!new URLSearchParams(location.search).has('r')) { // prévia no navegador: espaço toca e pausa
  const au = new Audio('audio/mix.wav'); let on = false; onkeydown = e => { if (e.code === 'Space') { on = !on; on ? au.play() : au.pause(); } }; (function loop() { if (on) frame(au.currentTime, 0); requestAnimationFrame(loop); })(); }
