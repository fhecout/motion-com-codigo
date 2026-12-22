# som.py — trilha original e efeitos sintetizados (sem amostras de terceiros).
# Gera audio/mix.wav (com audio/voz.wav, se existir) e audio/mix-sem-voz.wav.
import json, os, subprocess
import numpy as np, scipy.signal as ss
from scipy.io import wavfile
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SR = 48000; DUR = 8; N = int(SR * DUR); R = np.random.default_rng(56)
def filtro(x, f, k): return ss.sosfilt(ss.butter(2, f, k, fs=SR, output='sos'), x)
lp = lambda x, f: filtro(x, f, 'low'); hp = lambda x, f: filtro(x, f, 'high'); bp = lambda x, a, b: filtro(x, [a, b], 'band')
T = lambda d: np.arange(int(SR * d)) / SR
nz = lambda d: R.standard_normal(int(SR * d))
nm = lambda x: x / (np.abs(x).max() + 1e-9)
# ---------- efeitos ----------
def tecla(f=165, br=1): t = T(.22); return nm(np.sin(2 * np.pi * f * (1 + .5 * np.exp(-t / .008)) * t) * np.exp(-t / .035) + br * .6 * bp(nz(.22), 1800, 8000) * np.exp(-t / .006) + .3 * bp(nz(.22), 500, 1500) * np.exp(-t / .018))
def clique(f=2600): t = T(.05); return nm(bp(nz(.05), f * .6, f * 1.8) * np.exp(-t / .004) + .4 * np.sin(2 * np.pi * f * t) * np.exp(-t / .006))
def tique(f=1900): t = T(.04); return nm((np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 1.8 * t)) * np.exp(-t / .007))
def sub(f=48, d=.9): t = T(d); return nm(np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-t / .035))) / SR) * np.exp(-t / (d * .3)))
def impacto(d=1.8): t = T(d); return nm(sub(43, d) + .4 * bp(nz(d), 150, 4500) * np.exp(-t / .08) + .1 * hp(nz(d), 3000) * np.exp(-t / .45))
def ar(d=.45, pico=.6, a=300, b=5000): x = nz(d); t = np.linspace(0, 1, len(x)); return nm((bp(x, a, a * 3) * (1 - t) + bp(x, b * .3, b) * t) * np.exp(-((t - pico) / .2) ** 2) * np.sin(np.pi * t) ** .5)
def subida(d): t = T(d); q = t / d; return nm((.5 * np.sin(2 * np.pi * np.cumsum(120 * 2 ** (q * 2.5)) / SR) + .8 * hp(nz(d), 1800) * q) * q ** 2.3)
def sino(f, d=.9): t = T(d); return nm(sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (d * c)) for m, a, c in [(1, 1, .3), (2, .35, .18), (3.01, .15, .1)]) * np.minimum(t / .004, 1))
def graos(d):
    o = np.zeros(int(SR * d) + 2500)
    for _ in range(int(d * 120)): p = R.random(); s = int(p * SR * d * .95); g = tique(2200 + R.random() * 4200) * (.15 + .6 * np.sin(np.pi * p)) * R.random(); o[s:s + len(g)] += g
    return nm(o)
fx = np.zeros((N + SR * 4, 2)); mu = np.zeros_like(fx); LOG = []
def soma(m, t, x, g, pan=0):
    s = int(t * SR); x = x[max(0, -s):]; s = max(0, s); x = x[:max(0, len(m) - s)]; a = (pan + 1) * np.pi / 4
    m[s:s + len(x), 0] += x * g * np.cos(a) * 1.41; m[s:s + len(x), 1] += x * g * np.sin(a) * 1.41
def P(t, x, db, pan=0, nome='', anc=0): soma(fx, t - anc * len(x) / SR, x, 10 ** (db / 20), pan); LOG.append(dict(t=round(t, 2), som=nome, db=db))
def serie(a, b, n, f0, f1, db, nome, som=tique, pan=(-.4, .4)): [P(a + (b - a) * q, som(f0 + (f1 - f0) * q), db - R.random() * 2, pan[0] + (pan[1] - pan[0]) * q, nome) for q in np.linspace(0, 1, n)]
# eventos: P(tempo, som, volume em dB, lado, nome). Copie os tempos do filme.
P(.1, tecla(130), -11, 0, 'tecla'); P(.1, sub(50, .7), -13, 0, 'grave'); P(1.4, tecla(170), -15, 0, 'palavra'); P(2.55, ar(.45), -15, 0, 'saida', .6)
serie(2.9, 3.2, 7, 2400, 3300, -20, 'selecao', clique); P(3.5, clique(2600), -11, .3, 'clique'); P(3.75, ar(.55), -12, 0, 'caixa abre', .5); P(5.2, ar(.6), -14, .3, 'divide', .5)
P(6.3, impacto(1.4), -10, 0, 'final'); [P(6.4 + i * .08, tecla(150 + i * 22, 1.2), -10, -.5 + i * .33, 'teclas') for i in range(4)]

# ---------- trilha: ré menor, 124,8 bpm ----------
BAR = 25 / 13; B = BAR / 4; off = 6.3 - 3 * BAR
AC = [(36.71, [293.66, 349.23, 440]), (58.27, [233.08, 293.66, 349.23]), (43.65, [261.63, 349.23, 440]), (49.0, [293.66, 392, 466.16])]
serra = lambda f, t: 2 * ((f * t) % 1) - 1
def nivel(t): return (1, 1, .8) if t < 7.4 else (.4, .5, .3)  # (bateria, baixo, sequencia); mude por trecho
for b in range(-1, int(DUR / BAR) + 1):
    raiz, ac = AC[(b // 2) % 4]; t0 = off + b * BAR; d = BAR + .4; t = T(d); env = np.minimum(t / .2, 1) * np.minimum((d - t) / .4, 1)
    for i, f in enumerate(ac): soma(mu, t0, lp(sum(serra(f / 2 * k, t) for k in (.997, 1.003)), 650 + 250 * (b % 3)) * env, .024, -.5 + i * .5)
    for i in range(16):
        x = t0 + i * B / 4; dr, bx, mb = nivel(x)
        if x < 0: continue
        if dr and i % 4 == 0: soma(mu, x, sub(47, .32), .2 * dr)
        if dr and i % 4 == 2: h = T(.07); soma(mu, x, hp(nz(.07), 7500) * np.exp(-h / .02), .024 * dr, .25)
        if dr and i in (4, 12): h = T(.16); soma(mu, x, bp(nz(.16), 1200, 6000) * np.exp(-h / .032), .035 * dr)
        if bx and i % 2 == 0: h = T(.24); soma(mu, x, lp(np.sin(2 * np.pi * raiz * h) + .4 * serra(raiz * 2, h), 420) * np.minimum(h / .005, 1) * np.exp(-h / .12), (.15 if i % 4 == 0 else .1) * bx)
        if mb and (i + b) % 3 != 1 and i % 2 == 0: h = T(.4); f = ac[(i // 2 * 2 + b) % 3] * 2; soma(mu, x, np.sin(2 * np.pi * f * h + 1.2 * np.sin(4 * np.pi * f * h) * np.exp(-h / .05)) * np.exp(-h / .09), .028 * mb, .6 * np.sin(i * 2.1))
t = np.arange(len(mu)) / SR; g = np.clip((DUR - t) / .8, 0, 1)
mu *= ss.sosfiltfilt(ss.butter(1, 14, fs=SR, output='sos'), g)[:, None]
# ---------- mixagem ----------
v = wavfile.read('audio/voz.wav')[1].astype(float) / 32768 if os.path.exists('audio/voz.wav') else np.zeros(1); v = v if v.ndim == 1 else v[:, 0]; V = np.zeros(len(mu)); V[:len(v)] = v[:len(V)]
e = np.clip(ss.sosfiltfilt(ss.butter(1, 5, fs=SR, output='sos'), np.abs(V)) / .06, 0, 1); fim = np.clip((DUR - t) / .25, 0, 1)[:, None]
def grava(nome, x, lufs):
    wavfile.write('audio/pre.wav', SR, (np.tanh(x[:N] * fim[:N]) * 32767).astype(np.int16)); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/pre.wav', '-af', f'loudnorm=I={lufs}:TP=-1.5:LRA=9', '-ar', '48000', f'audio/{nome}.wav'], check=True); os.remove('audio/pre.wav')
M = mu * 1.2; Ms = M * (1 - .45 * e)[:, None]; F = fx * 1.25; Fs = F * (1 - .25 * e)[:, None]
grava('mix', V[:, None] + Ms + Fs, -14); grava('mix-sem-voz', (M + F) * 1.3, -15)
print('eventos', len(LOG))
json.dump(sorted(LOG, key=lambda x: x['t']), open('audio/eventos.json', 'w'), ensure_ascii=False, indent=0)
