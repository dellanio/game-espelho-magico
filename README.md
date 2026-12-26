# Espelho Mágico

Jogo de câmera para crianças autistas de 2 a 10 anos, com um adulto por perto. Na primeira brincadeira, **Bolhas**, a criança se vê num espelho e pode estourar uma bolha com a mão aberta ou fechada. Pode também observar no próprio ritmo. Não há pontos, relógio ou derrota.

![Tela de entrada do Espelho Mágico](docs/previas/inicio.jpg)

## Jogar no computador

Use Node 24 e uma versão atual do Chrome ou Edge. Na pasta do projeto, execute

```sh
npm ci
npm run dev
```

Abra [o jogo local](http://localhost:5175/). O comando prepara o modelo original da mão na primeira vez, compila o jogo e serve os arquivos locais. Para ver uma alteração no código, interrompa o comando com Ctrl+C e execute-o novamente.

- **Com câmera** — ajuste o volume do equipamento, escolha **Jogar** e permita somente o vídeo. O primeiro carregamento pode levar alguns instantes.
- **Sem câmera** — abra a [simulação](http://localhost:5175/?simulado) ou marque **Testar sem câmera** em **Ajustes** antes de jogar. Mova o mouse ou toque na tela.
- **Ajustes** — escolha silêncio, volume, movimento reduzido ou posição central fixa. O som começa em 10% do controle do jogo. As preferências valem enquanto a página estiver aberta.
- **Pausa e fim** — use os controles no canto superior esquerdo. Esc também pausa. A câmera é desligada ao pausar, ocultar a aba, abrir os ajustes em jogo ou encerrar. Para voltar, o adulto escolhe **Continuar**.

## Privacidade e recursos

A imagem fica no navegador. O jogo não pede microfone, não grava vídeo e não envia dados de uso. O rastreio usa o Hand Landmarker do MediaPipe em um Web Worker. A instalação obtém dependências e o [modelo original](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task). O servidor entrega esses recursos antes da brincadeira. Não há acesso à rede durante a partida.

A arte da lagoa foi criada para o jogo. O som curto é gerado no próprio navegador com Web Audio. As fontes Fredoka e Nunito são distribuídas sob SIL OFL 1.1. O pacote de produção inclui as licenças das fontes e os avisos do MediaPipe em `mediapipe/licencas/`.

## Verificar

```sh
npm test
npm run typecheck
npm run test:e2e
```

A suíte Playwright usa Chromium. Se não houver um navegador instalado para o Playwright, rode `npx playwright install chromium` uma vez. Também é possível definir `CHROMIUM_PATH` com o caminho do executável.

- [Roteiro de teste com câmera](docs/testes/fase-1.md)
- [Estado da entrega](docs/HANDOFF.md)
- [Especificação](docs/superpowers/specs/2026-12-26-espelho-magico.md) e [plano de Bolhas](docs/superpowers/plans/2026-12-26-fase-1-bolhas.md)
