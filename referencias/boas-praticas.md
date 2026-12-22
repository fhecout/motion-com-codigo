# Boas práticas

**Ritmo.** Corte o que não acrescenta. Uma ideia por cena. A cena seguinte começa antes da frase terminar.

**Leitura.** Texto importante fica parado e nítido por pelo menos 0,5 s. Se a câmera viaja, prenda o texto na tela com `preso(x, y)`.

**Profundidade.** Tenha frente, meio e fundo. Deixe algo cortado pela borda. Desfoque só onde há velocidade ou onde o foco não está.

**Luz.** O brilho do metal vem do que ele reflete: mexa nos painéis de `estudio()` em `Palco.tsx`, não na cor da peça.

**Desempenho.** Peças repetidas em uma malha instanciada. Geometria criada uma vez, dentro de `useMemo`. Nada de criar objeto novo a cada quadro.

**Determinismo.** `sorte(i)` no lugar de `Math.random()`. `useAnimado((t) => ...)` recalcula tudo a partir de `t`.

**Honestidade.** Mostre bastidores de verdade. Avise na descrição quando a voz ou o vídeo foi feito com IA.

**Segurança.** Antes de compartilhar um projeto, procure chaves, senhas, caminhos do seu computador e material de clientes.
