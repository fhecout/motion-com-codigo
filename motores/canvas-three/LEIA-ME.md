# Motor Canvas + Three.js

Vídeo vertical 1080 × 1920, 60 fps, em preto e branco, com teclas 3D e texto cinético. Cada quadro é função do tempo, então o resultado é sempre igual.

## Preparar
Precisa de Node 20+, Chrome, FFmpeg e Python 3 com numpy e scipy.

```
npm install
python3 audio/som.py
node render.mjs video output/mudo.mp4 4
ffmpeg -i output/mudo.mp4 -i audio/mix-sem-voz.wav -c:v copy -c:a aac -b:a 256k -shortest output/final.mp4
```

O Chrome é encontrado sozinho no Mac, no Windows e no Linux. Se estiver em outro lugar, defina `CHROME_PATH`.
Para olhar quadros antes de renderizar tudo: `node render.mjs stills 0.5,1.8,3.7,6.8 output/quadros mb`.
Para refazer só alguns segundos: `node render.mjs trechos output/mudo.mp4 4 2-4`.

## Arquivos
- `src/filme.js`: cenas, textos e tempos. É o arquivo que você edita.
- `src/kit.js`: peças prontas. `text` (letra a letra), `keys3d` (teclas), `camada` (saída com zoom e desfoque), `marcado` (seleção), `cursor`, `orbit`, `morph` (texto vira partículas e vira outro texto), `glow`, `bg`.
- `src/pecas.js`: cenas prontas para copiar. `medidor`, `dividida` (tela clara e escura) e `linhaDoTempo`.
- `src/anim.js`: curvas, molas e chaves.
- `audio/som.py`: trilha e efeitos sintetizados. Se houver `audio/voz.wav`, mistura a narração e abaixa a música sob a fala.

## Fazer um vídeo com narração
1. Grave ou gere a voz, corte as pausas e salve como `audio/voz.wav`.
2. Transcreva com o tempo de cada palavra.
3. Em `filme.js`, use esses tempos em `t0`: a palavra aparece quando é falada.
4. Ponha os mesmos tempos em `som.py` e mude `DUR` nos dois arquivos e o tempo final em `render.mjs`.

## Regras do estilo
- Uma linha fina (peso 360) em cima, uma palavra pesada (peso 800) embaixo, espaço vazio em volta.
- Algo novo a cada 1 a 1,5 segundo.
- O fim de uma cena é o começo da outra: a caixa vira fundo, a linha vira tecla.
- Só preto, branco e cinza.
- Crie os seus textos e objetos. Não copie o vídeo de outra pessoa.

## Licenças
Código: MIT. Inter e Geist Mono: OFL (textos em `fonts/`). three.js: MIT. Não há logos, vozes nem músicas de terceiros aqui.
