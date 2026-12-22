# Converte TTF em contornos (JSON) para o texto 3D: python scripts/fontes.py entrada.ttf saida.json
import sys, json, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
CH=[chr(c) for c in range(32,127)]+list("áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ→·×•—“”…↳│")
f=TTFont(sys.argv[1]); cm=f.getBestCmap(); gs=f.getGlyphSet(); U=f['head'].unitsPerEm; G={}
for c in CH:
    if ord(c) not in cm: continue
    p=DecomposingRecordingPen(gs); gs[cm[ord(c)]].draw(p); o=[]
    for op,a in p.value:
        if op=='moveTo': o.append(['M',*a[0]])
        elif op=='lineTo': o.append(['L',*a[0]])
        elif op=='qCurveTo':
            for i in range(len(a)-1):
                q=a[i]; e=a[i+1] if i==len(a)-2 else ((a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2); o.append(['Q',*q,*e])
        elif op=='curveTo': o.append(['C',*a[0],*a[1],*a[2]])
    G[c]={'a':gs[cm[ord(c)]].width/U,'d':[[x[0]]+[round(v/U,4) for v in x[1:]] for x in o]}
font=hb.Font(hb.Face(hb.Blob.from_file_path(sys.argv[1])))
def adv(s):
    b=hb.Buffer(); b.add_str(s); b.guess_segment_properties(); hb.shape(font,b,{'kern':True,'liga':False,'calt':False,'clig':False}); return sum(p.x_advance for p in b.glyph_positions)
A={c:adv(c) for c in G}; K={}
if 'Mono' not in sys.argv[1]:
    for a in G:
        for b in G:
            k=adv(a+b)-A[a]-A[b]
            if k: K[a+b]=round(k/U,4)
json.dump({'g':G,'k':K},open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':')); print(sys.argv[2],len(G),len(K))
