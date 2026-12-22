# Mede o tempo de cada palavra da narração (sherpa-onnx + parakeet-tdt-0.6b-v3-int8).
# uso: python scripts/transcrever.py <pasta-do-modelo> voz16k.wav palavras.json
import sherpa_onnx, soundfile as sf, json, sys
D=sys.argv[1].rstrip('/')+'/'
r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=D+'encoder.int8.onnx',decoder=D+'decoder.int8.onnx',joiner=D+'joiner.int8.onnx',tokens=D+'tokens.txt',num_threads=4,model_type='nemo_transducer')
x,sr=sf.read(sys.argv[2]); s=r.create_stream(); s.accept_waveform(sr,x); r.decode_stream(s); W=[]
for t,ts in zip(s.result.tokens,s.result.timestamps):
    if t.startswith((' ','▁')) or not W: W.append([t.strip(' ▁'),round(ts,2)])
    else: W[-1][0]+=t
json.dump(W,open(sys.argv[3],'w'),ensure_ascii=False); print(' '.join(f'{w}@{t}' for w,t in W))
