# Motor Remotion + Three.js

Vídeo vertical 1080 x 1920, 60 quadros por segundo. Uma malha instanciada de 64 linhas muda de forma do começo ao fim. O exemplo dura 9,5 s.

```
npm install
python3 scripts/som.py
npm run previa
node scripts/render.mjs output/exemplo.mp4
```

## Onde mexer

| Arquivo | O que tem |
|---|---|
| `src/animations/tempos.ts` | duração, instantes, trechos claros, nome e perfil da assinatura |
| `src/animations/formacoes.ts` | o que as linhas viram e o `ROTEIRO` com a ordem |
| `src/animations/camera.ts` | movimentos de câmera e presets |
| `src/scenes/Exemplo.tsx` | textos e peças |
| `scripts/som.py` | trilha e efeitos |
| `src/three/Palco.tsx` | luz, foco, desfoque, fundo e grão |
| `src/three/Linhas.tsx` | a barra que dobra no shader |
| `src/components/` | assinatura, legendas, cartão, disco, chave extrudada, esfera líquida, sombra |

Medidas: na pose frontal, 1 unidade = 100 px e o centro da tela é (0, 0). A tela vai de -5,4 a 5,4 e de -9,6 a 9,6.

## Legendas
Troque `src/palavras.json` pelo resultado de `scripts/transcrever.py` e renderize com `'{"legendas":true}'` no último parâmetro.

## Trocar a fonte do 3D
`python3 scripts/fontes.py MinhaFonte.ttf src/typography/inter-ExtraBold.json`. Confira a licença da fonte.
