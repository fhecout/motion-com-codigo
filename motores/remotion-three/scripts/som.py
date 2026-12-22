# som.py — trilha original e efeitos sintetizados (nenhuma amostra de terceiros), mixados com a narração.
# uso: python scripts/som.py   -> public/audio/{trilha,efeitos,mix,sem-narracao}.wav
# Se existir public/audio/voz-original.mp3 (ou .wav), ela entra na mixagem e a música abaixa sob a fala.
import numpy as np, subprocess, os, scipy.signal as ss
from scipy.io import wavfile
SR=48000; DUR=9.5; N=int(SR*DUR); R=np.random.default_rng(64); A='public/audio/'
def bp(x,lo,hi,o=2): return ss.sosfilt(ss.butter(o,[lo,min(hi,SR*.49)],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return ss.sosfilt(ss.butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return ss.sosfilt(ss.butter(o,f,'high',fs=SR,output='sos'),x)
T=lambda d: np.arange(int(SR*d))/SR
nz=lambda d: R.standard_normal(int(SR*d))
nm=lambda x: x/(np.abs(x).max()+1e-9)
# ---------- efeitos ----------
def whoosh(d=.45,pk=.6,lo=220,hi=4500):
    n=nz(d);t=np.linspace(0,1,len(n));e=np.exp(-((t-pk)/.2)**2);a=bp(n,min(lo,700),900)*(1-t)+bp(n,700,hi)*t*1.3;return nm(a*e*np.sin(np.pi*t)**.5)
def key(f=165,br=1): # tecla mecânica: clique + corpo grave curto
    t=T(.22);return nm(np.sin(2*np.pi*f*(1+.5*np.exp(-t/.008))*t)*np.exp(-t/.035)+br*.55*bp(nz(.22),1800,7000)*np.exp(-t/.006)+.3*bp(nz(.22),500,1500)*np.exp(-t/.018))
def click(f=2600): t=T(.05);return nm(bp(nz(.05),f*.6,f*1.8)*np.exp(-t/.004)+.4*np.sin(2*np.pi*f*t)*np.exp(-t/.006))
def tick(f=1900): t=T(.04);return nm((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*1.8*t))*np.exp(-t/.007))
def sub(f=48,d=.9): t=T(d);ph=2*np.pi*np.cumsum(f*(1+1.6*np.exp(-t/.035)))/SR;return nm(np.sin(ph)*np.exp(-t/(d*.3))+.12*lp(nz(d),900)*np.exp(-t/.03))
def hit(): t=T(1.8);return nm(np.pad(sub(44,1.6),(0,len(t)-int(SR*1.6)))+.35*bp(nz(1.8),150,5000)*np.exp(-t/.09)+.12*bp(nz(1.8),2500,9000)*np.exp(-t/.5))
def riser(d): t=T(d);q=t/d;f=140*2**(q*2.6);ph=2*np.pi*np.cumsum(f)/SR;return nm((.45*np.sin(ph)+.25*np.sin(2.01*ph)+.8*hp(nz(d),1500)*q)*q**2.4*(.75+.25*np.sin(2*np.pi*(4+10*q)*t)))
def grains(d,up=1): 
    o=np.zeros(int(SR*d)+2000)
    for i in range(int(d*110)): p=R.random();s=int(p*SR*d*.95);g=tick(2200+R.random()*4200)*(.15+.6*np.sin(np.pi*p))*R.random();o[s:s+len(g)]+=g[:len(o)-s]
    return nm(o)
def pop(f=560): t=T(.14);return nm(np.sin(2*np.pi*f*(1+.5*np.exp(-t/.02))*t)*np.exp(-t/.03))
def bell(f,d=.9): t=T(d);return nm(sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t/(d*c)) for m,a,c in [(1,1,.3),(2,.35,.18),(3.01,.15,.1)])*np.minimum(t/.004,1))
def metal(f,d=.5): # aro de metal: parciais inarmônicos
    t=T(d);return nm(sum(a*np.sin(2*np.pi*f*m*t+i)*np.exp(-t/(d*c)) for i,(m,a,c) in enumerate([(1,1,.22),(2.76,.6,.14),(5.4,.35,.09),(8.93,.2,.05)]))*np.minimum(t/.002,1))
fx=np.zeros((N+SR*3,2)); LOG=[]
def P(t,x,db,pan=0,nome='',anc=0): # anc: ponto do som (0 a 1) que cai no instante t
    s=int((t-anc*len(x)/SR)*SR); x=x[max(0,-s):]; s=max(0,s); x=x[:max(0,len(fx)-s)]; g=10**(db/20); a=(pan+1)*np.pi/4
    fx[s:s+len(x),0]+=x*g*np.cos(a)*1.41; fx[s:s+len(x),1]+=x*g*np.sin(a)*1.41; LOG.append((round(t,2),nome,db))
# ---------- partitura: P(instante, som, volume em dB, lado, nome, âncora). Use os mesmos tempos de src/animations/tempos.ts ----------
P(0,sub(52,.8),-10,0,'abertura'); P(.05,whoosh(.9,.35,300,6000),-14,-.2,'linhas em voo',.35)
for i in range(26): P(.12+i*.034,metal(620+R.random()*1500,.22),-29+R.random()*4,R.random()*1.6-.8,'anel se fecha')
P(.52,key(150),-15,0,'código'); P(.52,sub(50,.6),-14,0,'código')
P(2.35,whoosh(.6,.6,150,3500),-13,.3,'ponto vira fundo',.6); P(2.62,sub(48,.7),-11,0,'fundo claro')
for i in range(16): P(2.5+i*.03,tick(1000+i*45),-26,-.7+i*.09,'grade encaixa')
P(3.2,key(140),-14,0,'move tudo'); P(4.85,whoosh(.55,.85,120,1800),-13,0,'cobre a tela',.85); P(4.92,hit(),-8,0,'escuro')
for i in range(10): P(4.95+i*.035,metal(900+i*130,.2),-26,-.6+i*.13,'geodésica')
P(6.0,whoosh(.4),-18,.3,'quadros',.6)
for i in range(16): P(6.05+i*.045,tick(1300+(i%4)*220),-25,-.7+i*.09,'quadro passa')
P(7.25,whoosh(.6),-15,0,'viram cursor',.6); P(7.32,key(130),-13,-.3,'nome'); P(7.5,key(120,1.2),-12,0,'nome'); P(7.6,sub(46,.9),-11,0,'assinatura')
for i in range(14): P(8.25+i*.02,click(2600+R.random()*900),-27,-.2,'perfil')
# ---------- trilha: baixo e acordes em lá menor, 112 bpm ----------
B=60/112; mu=np.zeros((N+SR*3,2)); saw=lambda f,t: 2*((f*t)%1)-1
def add(t,x,g):
    s=int(t*SR); x=x[:max(0,len(mu)-s)]; mu[s:s+len(x)]+=(x*g)[:,None]
for n in range(5):
    t0=n*4*B; root,ch=[(55.0,[261.63,329.63,392.0]),(43.65,[261.63,329.63,440.0])][n%2]; d=4*B+.5; t=T(d); env=np.minimum(t/.3,1)*np.minimum((d-t)/.6,1)
    if t0>DUR: break
    for f in ch: add(t0,lp(sum(saw(f/2*k,t) for k in (.996,1.0,1.004)),620)*env,.022)
    for i in (0,3,6,8,11,14):
        h=T(B*.42)
        if 2.6<t0+i*B/4<7.2: add(t0+i*B/4,lp(np.sin(2*np.pi*root*h)+.4*saw(root*2,h),520)*np.exp(-h/.11),.17)
mu*=np.clip((DUR-np.arange(len(mu))/SR)/1.0,0,1)[:,None]
# ---------- voz (opcional) e mixagem ----------
V=np.zeros(len(mu)); voz=next((A+f for f in ('voz-original.wav','voz-original.mp3') if os.path.exists(A+f)),None)
if voz:
    subprocess.run(['ffmpeg','-v','error','-y','-i',voz,'-af','highpass=f=75,acompressor=threshold=-20dB:ratio=2.6:attack=8:release=120,loudnorm=I=-15.5:TP=-2:LRA=7','-ar',str(SR),'-ac','1',A+'voz.wav'],check=True)
    v=wavfile.read(A+'voz.wav')[1].astype(float)/32768; V[:min(len(v),len(V))]=v[:len(V)]
du=np.clip(ss.sosfiltfilt(ss.butter(1,5,fs=SR,output='sos'),np.abs(V))/.06,0,1)[:,None]
def w(n,x): wavfile.write(A+n,SR,(np.clip(x[:N],-1,1)*32767).astype(np.int16))
def master(n,x,I):
    w('pre.wav',np.tanh(x*1.02)/1.02); subprocess.run(['ffmpeg','-v','error','-y','-i',A+'pre.wav','-af',f'loudnorm=I={I}:TP=-1.2:LRA=9','-ar',str(SR),A+n],check=True); os.remove(A+'pre.wav')
w('trilha.wav',mu); w('efeitos.wav',fx); master('mix.wav',V[:,None]+mu*(1-.45*du)+fx*(1-.2*du),-14); master('sem-narracao.wav',mu*1.5+fx*1.3,-15)
print(len(LOG),'sons;','com voz' if voz else 'sem voz')
