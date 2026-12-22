# Instalação

## Dependências

| Precisa de | Para quê | Como conferir |
|---|---|---|
| Node 20 ou mais novo | os dois motores | `node -v` |
| FFmpeg | montar vídeo, som e pranchas | `ffmpeg -version` |
| Python 3 com `numpy` e `scipy` | trilha e efeitos | `python3 -c "import numpy, scipy"` |
| Chrome | só o `canvas-three` (o Remotion baixa o dele) | |
| `fonttools` e `uharfbuzz` | só para trocar a fonte do 3D | |
| `sherpa-onnx` e `soundfile` | só para medir narração | |

As versões do `remotion-three` estão fixas no `package.json`. Todos os pacotes do Remotion precisam ter a mesma versão.

## Motor Remotion + Three.js
```
cd motores/remotion-three
npm install
python3 scripts/som.py
npm run previa                                # abre o Remotion Studio
node scripts/render.mjs output/exemplo.mp4    # render final
```

## Motor Canvas + Three.js
Siga `motores/canvas-three/LEIA-ME.md`.

## Se der errado

- **Tela preta ou erro de WebGL no render:** o padrão é `swangle`, que roda sem placa de vídeo. Com placa, tente `GL=angle node scripts/render.mjs ...`.
- **Chrome não encontrado:** defina `CHROME_PATH` com o caminho do Chrome.
- **Render lento:** diminua as amostras (3º parâmetro) ou renderize só um trecho. Veja `referencias/render.md`.
- **Windows:** rode os arquivos `.sh` pelo Git Bash ou WSL.
