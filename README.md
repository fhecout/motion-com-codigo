# Motion com código

Skill para criar vídeos verticais com código: 3D, texto cinético, câmera, transições contínuas e som sintetizado. Funciona com o
Claude (como skill) ou sozinha (são dois projetos comuns de JavaScript).

## Baixar

**[Baixar a skill (ZIP)](https://github.com/fhecout/motion-com-codigo/raw/main/motion-com-codigo.zip)**

No Claude, abra Configurações, vá na parte de Skills e envie esse ZIP do jeito que ele veio, sem descompactar.

Feito por [@versaonaofinalizada](https://www.instagram.com/versaonaofinalizada/). Se criar alguma coisa, me marca lá.

## Dica: sempre mande um vídeo de referência

O resultado fica muito melhor quando o Claude vê o que você quer. Para testar, use o próprio vídeo que me trouxe até aqui:

1. [Baixe o vídeo de referência](https://github.com/fhecout/motion-com-codigo/raw/main/exemplos/video-de-referencia.mp4) (3 MB).
2. Anexe na conversa com o Claude, com a skill instalada.
3. Cole este pedido:

> Use a skill motion-com-codigo. O vídeo em anexo é a minha referência. Analise o ritmo, as passagens, a letra e a câmera, e crie um vídeo de 20 segundos com o mesmo estilo sobre [seu tema]. Antes de animar, me mostre o storyboard.

Para renderizar o vídeo, use o Claude em um lugar em que ele possa rodar código, como o Claude Code.

## O que vem aqui

- `SKILL.md`: o método, em 5 passos.
- `motores/remotion-three/`: Remotion, Three.js, React Three Fiber e GLSL, com exemplo de 9,5 s.
- `motores/canvas-three/`: Canvas 2D e Three.js, com exemplo de 8 s.
- `referencias/`: presets de curva, câmera e material; transições; som; render; boas práticas.
- `exemplos/video-de-referencia.mp4`: o vídeo para você usar no primeiro teste.
- `modelos/`: roteiro e storyboard para preencher.

## Começar

**No Claude:** em Configurações, na parte de Skills, envie o ZIP. Depois peça: "faça um reel de 20 segundos sobre X com a skill motion-com-codigo".

**Sem o Claude:**
```
cd motores/remotion-three
npm install
npm run previa
```
Detalhes em `INSTALACAO.md`.

## Pedidos que funcionam bem

- "Crie um vídeo de 15 s apresentando meu app. As linhas viram a tela dele."
- "Aqui está minha narração. Meça a voz e monte o storyboard antes de animar."
- "Troque a assinatura do exemplo pelo meu nome e perfil."

## Licenças

Código e textos desta skill: MIT (`LICENSE`). Three.js, React e React Three Fiber: MIT. Inter, Geist Mono e JetBrains Mono: OFL (textos nas
pastas de fontes). **Remotion tem licença própria:** é grátis para pessoas e empresas de até 3 funcionários; acima disso é preciso
licença paga. Confira em https://www.remotion.dev/license. O motor `canvas-three` não usa Remotion.

Os sons dos motores são gerados por `som.py`. O vídeo de referência fica fora da licença MIT: ele tem narração de IA e mostra marcas que
pertencem aos donos delas. Use para estudar e recriar o estilo, com seus textos, sua marca e sua voz.
