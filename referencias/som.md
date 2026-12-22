# Som

`scripts/som.py` sintetiza tudo com numpy. Não usa banco de sons.

Instrumentos: `whoosh`, `key` (tecla), `click`, `tick`, `sub` (grave), `hit` (impacto), `riser` (subida), `grains`, `pop`, `bell`, `metal`.

Partitura: `P(instante, som, volume_dB, lado, nome, ancora)`. A âncora (0 a 1) é o ponto do som que cai no instante; num `whoosh`, use 0,6
para o pico bater com o pico do movimento.

- Cada som corresponde a algo visível. Detalhes entre -24 e -29 dB, acentos entre -13 e -18, impactos entre -3 e -10.
- Silêncio de 0,1 a 0,5 s antes do momento mais importante vale mais que um som maior.
- A trilha abaixa sozinha quando há voz.
- Saída: mixagem em -14 LUFS e versão sem narração em -15 LUFS, pico máximo de -1,2 dBTP.
- Narração: coloque o arquivo da pessoa em `public/audio/voz-original.wav` ou `.mp3`. Tenha o direito de uso da voz.
