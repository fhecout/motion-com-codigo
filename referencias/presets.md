# Presets

## Curvas (`C` em `src/animations/curvas.ts`)

| Nome | cubic-bezier | Quando usar | Duração |
|---|---|---|---|
| `chega` | 0.16, 1, 0.3, 1 | texto e peças que entram e assentam | 0,35 a 0,6 s |
| `pico` | 0.7, 0, 0.3, 1 | câmera e metamorfose, pico de velocidade no meio | 0,5 a 1 s |
| `sai` | 0.7, 0, 0.84, 0 | saída, mergulho | 0,3 a 0,45 s |
| `antecipa` | 0.55, -0.18, 0.2, 1 | recua antes de ir: encaixe, contração | 0,4 a 0,75 s |
| `passa` | 0.3, 1.35, 0.45, 1 | passa do ponto e volta: detalhes pequenos | 0,2 a 0,3 s |
| `mola(t, 190, 15)` | mola | objeto que nasce | assenta em cerca de 0,6 s |

Uso: `em(t, inicio, duracao, C.pico)` devolve de 0 a 1.

## Câmera (`PRESETS` em `src/animations/camera.ts`)

| Preset | Faz |
|---|---|
| `volta(t)` | retorna à pose frontal, onde 1 unidade = 100 px |
| `rasante(t, d, lado)` | desce e inclina, bom para superfícies em fundo claro |
| `orbita(t, d, lado)` | dá a volta no objeto |
| `mergulha(t, y)` | entra na peça até ela cobrir a tela |
| `corta(t, p)` + `chega(t)` | troca de lugar com a tela coberta e assenta |
| `focoCurto(t, foco)` | abre a lente: só o que está na distância `foco` fica nítido |

## Materiais (`src/animations/formacoes.ts`)

| Nome | Cor | Metal | Rugosidade | Onde |
|---|---|---|---|---|
| `CROMO` | 0,92 | 1 | 0,16 | herói em fundo escuro |
| `GRAFITE` | 0,2 | 1 | 0,3 | apoio, contraste com o cromo |
| `TINTA` | 0,008 | 0 | 0,42 | peças em fundo claro, com sombra |
| `chapado: 1` | qualquer | 0 | | cor pura, sem luz: peças que viram fundo |

## Formações
`estouro`, `escultura`, `campo`, `cobre`, `geodesica`, `quadros`, `onda`, `cursor`. Para criar outra, escreva uma função `(i, t)` que
devolve `nova({ x, y, z, q, L, dobra, w, h, ... })` e coloque no `ROTEIRO`. `dobra` em radianos: 0 é reta, `TAU` fecha um anel.

## Texto (`<Texto>`)
`fonte`: `forte`, `leve`, `mono`, `monoForte`. `modo`: `sobe` (letra a letra, girando atrás da máscara) ou `digita`.
Par padrão: linha leve com tamanho de 0,95 a 1,1 e palavra forte de 1,5 a 3, com `passo` de 0,016 a 0,03 s por letra.
