# Espelho Mágico

[**Jogar no navegador**](https://espelho-magico-bolhas.goldenshortbread64.chatgpt.site/) · [**Jogar sem câmera**](https://espelho-magico-bolhas.goldenshortbread64.chatgpt.site/?simulado)

Um jogo para crianças autistas de 2 a 10 anos com um adulto por perto. A criança pode participar com uma mão, observar no próprio ritmo ou parar. Não há pontos, derrota ou contagem regressiva na tela.

![Jardim do Espelho Mágico com uma faixa de brincadeiras](docs/previas/vitrine.webp)

## 14 brincadeiras

### Clássicos

- **Bolhas** — toque na bolha com qualquer parte da mão, inclusive fechada. Ela espera até o toque e percorre as nove regiões da tela, uma de cada vez. Para diminuir o deslocamento, escolha **Manter no centro** nos ajustes.
- **[Imitar](docs/previas/patinhas.jpg)** — levante a mão, acene, abaixe, leve para um lado ou desenhe uma roda no ar. Uma patinha igual à da lontra acompanha cada palma. A seta lembra o gesto e a lontrinha espera. Use os dois botões no canto inferior direito para repetir ou avançar.
- **[Encaixe](docs/testes/fase-12.md)** — arraste o quadrado, o triângulo e o círculo até os contornos iguais, em qualquer ordem. A mão pode ficar aberta ou fechada. Sem câmera, também dá para tocar na peça e depois no molde.
- **[Névoa](docs/testes/fase-8.md)** — passe a mão pela névoa para encontrar quatro bichinhos. Cada figura fica visível por dois segundos no ritmo padrão e a próxima névoa chega sozinha. No fim, os quatro aparecem juntos.
- **[Cesta](docs/testes/fase-9.md)** — encoste na estrela ou na concha e leve até a cesta com a mesma figura. A mão pode ficar aberta ou fechada.
- **[Sons no ar](docs/testes/fase-10.md)** — toque no caracol, na concha e na flor para ouvir três notas. Em silêncio, a luz mostra qual disco respondeu.
- **[Minha vez, sua vez](docs/testes/fase-11.md)** — monte o barquinho alternando os lados, em dupla ou sozinho. A peça iluminada vai para o barco ao toque.

Em **Minha vez**, o lado iluminado indica a vez. Se o modelo detectar mais de duas mãos, a peça espera. É possível brincar sozinho. Em **Sons no ar**, as três figuras ficam disponíveis até o encerramento ou o limite de duração.

### [Natureza](docs/previas/casa-encantada/natureza.webp)

- **Borboletas** — aponte ou toque em uma flor para a borboleta da mesma cor pousar nela. Escolha as flores em qualquer ordem.
- **Pintura Mágica** — desenhe sobre o espelho, escolha com a mão, clique ou toque entre quatro cores e use a borracha. A pintura dura só até encerrar ou trocar de brincadeira.
- **Jardim Encantado** — aproxime a mão de cada vaso e espere a flor abrir.
- **Aquário Mágico** — guie o cardume e pare a mão para oferecer comida.
- **Alimente o Bichinho** — leve a cenoura, a maçã e o morango ao coelhinho, na ordem que quiser.

### [Minha Casa Encantada](docs/previas/casa-encantada/casa.webp)

- **Coelhinhos Escondidos** — procure as orelhas atrás das almofadas e toque em cada esconderijo.
- **Meu Bichinho Virtual** — faça carinho no gatinho ou escolha entre comida, novelo e soneca.

Apoie a câmera e use o pino no canto inferior direito para escolher onde os bichinhos aparecem. Clique ou toque na imagem. Também dá para usar as setas e confirmar com Enter. Se preferir, brinque nas posições sugeridas. As marcações valem para a rodada e acompanham as coordenadas da tela. Não há reconhecimento de móveis nem gravação da casa. Sem câmera, a brincadeira usa uma sala ilustrada. [Veja o roteiro das sete novidades.](docs/testes/fase-13.md)

## Jogar com um adulto

Na versão em desenvolvimento, use as setas da faixa de cartões em telas pequenas. A paleta clara se chama **Brisa**. Ao encerrar, **Brincar de novo** recomeça com as mesmas escolhas e a duração inteira. A versão deste repositório pode estar à frente do site público.

Escolha uma ilustração para ver a brincadeira no espelho. A prévia é silenciosa e funciona com a câmera desligada. Use o botão na moldura para pausar e retomar. A redução de movimento deixa a prévia parada e retira as gotas do estouro das bolhas.

Quando quiser começar, clique em **Jogar**. Autorize apenas o vídeo. Para usar o mouse ou deslizar o dedo na tela, selecione **Usar mouse ou toque** antes de iniciar. Em Imitar, o ponteiro move a patinha. O aceno pode começar para qualquer lado e a roda pode ser oval, em qualquer sentido. Para ocultar o desenho sobre a mão, desmarque **Patinhas em Imitar** na engrenagem. O gesto continua funcionando.

A engrenagem abre o [painel do adulto](docs/previas/ajustes-patinhas.jpg). O som começa em 10% e pode ser desligado. Escolha cores, ritmo, redução de movimento e duração livre ou de 2, 5 e 10 minutos. A lua avisa quando faltam 15 segundos. O botão **+** prolonga a sessão por dois minutos. A pausa não consome tempo. **Pronto** aplica os ajustes e **Cancelar** desfaz as alterações. Recarregar a página restaura os padrões.

Use a pausa ou Esc para interromper. A câmera também desliga ao ocultar a aba, abrir os ajustes durante a partida ou encerrar. Para retomar, escolha **Continuar**. Para iniciar outra brincadeira com as mesmas preferências, use **Trocar de brincadeira** na pausa.

## Instalação local

Use Node 24 e Chrome ou Edge atual. Na pasta do projeto, execute

```sh
npm ci
npm run dev
```

Abra [o jogo local](http://localhost:5175/) ou [a simulação](http://localhost:5175/?simulado). O comando prepara o modelo original da mão, compila e serve os arquivos locais. Após alterações, interrompa com Ctrl+C e rode o comando novamente.

## Privacidade e recursos

O vídeo é processado no navegador. Não há gravação, microfone, conta nem envio de imagens. O jogo usa o Hand Landmarker do MediaPipe em um Web Worker. A instalação obtém o [modelo original](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task). Na abertura ou retomada o navegador carrega os arquivos da própria origem. A partida em andamento não depende da rede.

**Atualização de privacidade.** Na versão inicial de Bolhas, a dependência de visão tentava enviar métricas periódicas. Recarregue a página para receber a versão corrigida. A compilação remove o coletor do MediaPipe Tasks Vision 1.5.0 e falha se não puder confirmar essa transformação. O rastreio também restringe as leituras por fetch à preparação dos arquivos locais. Ao atualizar a dependência, revise o código de privacidade e repita o teste longo.

O jardim, o espelho, a lagoa e os personagens são originais. Os efeitos são gerados localmente com Web Audio. As fontes Fredoka e Nunito usam SIL OFL 1.1. Licenças e avisos de modificação acompanham o pacote em `mediapipe/licencas/`.

## Verificações

```sh
npm test
npm run typecheck
npm run test:e2e
```

O Playwright usa Chromium. Se necessário, execute `npx playwright install chromium` ou defina `CHROMIUM_PATH` com o caminho do executável. A suíte inclui uma partida de 65 segundos com vídeo sintético para detectar comunicação tardia.

[Roteiros de teste](docs/testes/) · [Estado da entrega](docs/HANDOFF.md) · [Especificação](docs/superpowers/specs/2026-12-26-espelho-magico.md) · [Plano das fases 2 a 5](docs/superpowers/plans/2026-12-26-fases-2-a-5.md)
