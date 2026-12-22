---
name: motion-com-codigo
description: Cria vídeos verticais de motion design por código (3D, texto cinético, câmera, som) com Remotion e Three.js ou com Canvas e Three.js. Use para reels, aberturas, vinhetas e vídeos de produto feitos sem editor.
---

# Motion com código

Entrada: um tema, um roteiro ou uma narração. Saída: MP4 pronto, projeto editável e som.

Se a pasta `motores/` não estiver junto deste arquivo, peça o ZIP completo da skill: sem ela não dá para renderizar.

## Antes de tudo: peça um vídeo de referência

Sempre que a pessoa não mandar um, pergunte: "Tem algum vídeo de referência? Pode ser um reel de que você gostou." O resultado chega
muito mais perto do que ela imagina. Se ela não tiver, ofereça `exemplos/video-de-referencia.mp4` (51 s, vertical, preto e branco,
teclas 3D, palavras no ritmo da fala), feito com o motor `canvas-three`.

Com a referência em mãos, não adivinhe: tire um quadro por segundo e olhe.
```
mkdir -p output && ffmpeg -i referencia.mp4 -vf "fps=1,scale=216:-1,tile=10x6" -frames:v 1 output/referencia.jpg
```
Anote ritmo, passagens, letra, cor e câmera, e só depois escreva o storyboard. O vídeo de exemplo pode ser recriado quase igual,
trocando tema, textos, números, marca e voz pelos da pessoa. Com vídeo de terceiros, vale a regra das referências lá embaixo.

## Os 5 passos

### 1. Meça a voz
Se há narração, ela manda no tempo. Transcreva com o tempo de cada palavra (`scripts/transcrever.py`) e anote os instantes
em `src/animations/tempos.ts`. A palavra na tela aparece quando é falada, até 0,06 s antes. Sem narração, escreva o mapa de
tempos antes de animar. Não gere nem clone voz sem a pessoa pedir.

### 2. Desenhe as passagens
Antes das cenas, escreva como uma vira a outra: "o ponto final cresce e vira o fundo", "os anéis se abrem em barras".
Nada some para outra coisa aparecer. O fundo só troca com a tela coberta por uma peça da cena.
Modelo em `modelos/storyboard.md`. Repertório em `referencias/transicoes.md`.

### 3. Tudo é função de t
Cada posição, cor e câmera sai de uma função do tempo. Sem estado guardado entre quadros, sem `Math.random()`, sem relógio.
É isso que faz a prévia ser igual ao render e permite refazer só um trecho.

### 4. Revise em pranchas
Tire quadros parados de cada cena e de cada passagem, monte uma prancha e olhe de verdade. Corrija e repita.
```
node scripts/quadros.mjs 0.3,1.2,2.4,2.6 output/q 2 0.4 && bash scripts/prancha.sh output/q output/prancha.jpg 4 300
```
Procure: texto fora da margem ou coberto, peça que surge do nada, tela que pula de cor, texto borrado na hora da leitura.

### 5. Só então renderize
Render final com desfoque, conferência do arquivo inteiro e som. Confira duração, tamanho, quadros por segundo e volume.

## Qual motor usar

| | `motores/remotion-three` | `motores/canvas-three` |
|---|---|---|
| Base | React, TypeScript, Remotion, React Three Fiber, GLSL | JavaScript puro, Canvas 2D, Three.js |
| Melhor para | cenas 3D contínuas, metal, câmera livre, metamorfose | texto cinético, teclas 3D, interface, render rápido |
| Prévia | `npm run previa` (Remotion Studio) | `index.html` no navegador |
| Desfoque | média de subquadros, com foco de lente | média de subquadros |
| Exemplo | 9,5 s | 8 s |

Para o visual preto e branco com teclas 3D e palavras no ritmo da fala, use o `canvas-three`. Para cena 3D contínua, use o `remotion-three`. Leia o `LEIA-ME.md` do motor antes de editar.

## Como criar um vídeo novo

1. Copie a pasta do motor para o projeto da pessoa. Não edite dentro da skill.
2. Instale e rode o exemplo sem mudar nada. Se ele não sair certo, resolva isso antes (`INSTALACAO.md`).
3. Troque `tempos.ts`, depois `formacoes.ts` (o que as linhas viram), depois `camera.ts`, depois os textos da cena.
4. Escreva a partitura de som com os mesmos instantes.
5. Passos 4 e 5 acima.

## Regras de direção

- Um assunto por vez, no centro. Uma linha leve e uma palavra pesada; espaço vazio em volta.
- Algo novo a cada 1 a 1,5 s. Depois de um impacto, uma pausa curta.
- Nada anda em velocidade constante. Curvas em `referencias/presets.md`.
- Cada efeito visual e cada som precisa de um motivo. Se tirar não faz falta, tire.
- Código que aparece na tela tem que ser o código que roda. Se não for, não mostre.
- Margens seguras em 1080 x 1920: textos entre x 90 e 990 e entre y 220 e 1560.
- Não use fusão entre cenas, neon, partícula solta, cubo girando nem interface falsa.
- Referência serve para estudar tempo, curva e composição. Não copie cenas, marca, voz nem música de terceiros.

## O que esta skill não faz

Não filma pessoas, não gera imagem realista, não gera voz e não publica. Ela não ouve o resultado: volume e clareza são
medidos por número, então peça para a pessoa escutar antes de publicar.

## Outros arquivos
`INSTALACAO.md` · `referencias/presets.md` · `referencias/transicoes.md` · `referencias/som.md` · `referencias/boas-praticas.md` ·
`referencias/render.md` · `modelos/storyboard.md` · `modelos/roteiro.md` · `exemplos/video-de-referencia.mp4`
