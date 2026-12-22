# Render

```
node scripts/render.mjs saida.mp4 [composição=Filme] [amostras=6] [de] [ate] [props]
```

- `amostras`: subquadros mínimos por quadro. O motor aumenta sozinho até 5 vezes quando há movimento rápido ou foco curto. Prévia 1, revisão 2, final 6.
- Só um trecho: `node scripts/render.mjs output/t.mp4 Filme 6 2.4 3.0`.
- `TAREFAS=4` controla quantas abas renderizam ao mesmo tempo. `CRF=14` controla a qualidade (menor é melhor e mais pesado).
- Sem placa de vídeo, em 4 núcleos, conte com 35 a 50 s de render por segundo de vídeo. Com placa e `GL=angle` tende a ser bem mais rápido.
- Saída: H.264, 1080 x 1920, 60 quadros por segundo, bt709, AAC 256 kb/s. Serve para Reels, Shorts e TikTok.

Conferência antes de entregar:
```
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of default=nw=1 saida.mp4
ffmpeg -i saida.mp4 -af ebur128 -f null - 2>&1 | tail -12
ffmpeg -i saida.mp4 -vf "fps=4,scale=216:-2,tile=10x4" output/prancha-%02d.jpg
```
