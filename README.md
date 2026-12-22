# Motion com código

Skill para criar vídeos verticais com código: 3D, texto cinético, câmera, transições contínuas e som sintetizado. Funciona com o
Claude (como skill) ou sozinha (são dois projetos comuns de JavaScript).

## Baixar

**[Baixar a skill (ZIP)](https://github.com/fhecout/motion-com-codigo/raw/main/motion-com-codigo.zip)**

No Claude, abra Configurações, vá na parte de Skills e envie esse ZIP do jeito que ele veio, sem descompactar.

Feito por [@versaonaofinalizada](https://www.instagram.com/versaonaofinalizada/). Se criar alguma coisa, me marca lá.

## O que vem aqui

- `SKILL.md`: o método, em 5 passos.
- `motores/remotion-three/`: Remotion, Three.js, React Three Fiber e GLSL, com exemplo de 9,5 s.
- `motores/canvas-three/`: Canvas 2D e Three.js, com exemplo de 8 s.
- `referencias/`: presets de curva, câmera e material; transições; som; render; boas práticas.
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

Não há vozes, músicas, logos nem imagens de terceiros aqui. Os sons são gerados por `som.py`.
