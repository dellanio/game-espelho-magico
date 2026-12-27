# Espelho Mágico · Entregas

A fase 1, Bolhas, entrou na main pelo [PR 1](https://github.com/dellanio/game-espelho-magico/pull/1). O [jogo público](https://espelho-magico-bolhas.goldenshortbread64.chatgpt.site/) mantém o mesmo endereço. As fases 2 a 5 também foram integradas à main.

[Especificação](superpowers/specs/2026-12-26-espelho-magico.md) · [Continuação](superpowers/specs/2026-12-26-continuacao.md) · [Plano](superpowers/plans/2026-12-26-fases-2-a-5.md) · [Teste de Bolhas](testes/fase-1.md)

**Fases 8 a 11.** Consulte as [regras comuns](superpowers/specs/2026-12-26-novas-brincadeiras.md) e o estado de cada entrega abaixo.

As fases 8 a 11 já entraram na main pelos PRs 9 a 12. A fase 12 substitui a terceira brincadeira por [Encaixe](testes/fase-12.md). A publicação cabe ao responsável. Em todas as fases, a câmera física e o conforto sensorial com o equipamento da família dependem de conferência presencial. Usamos mídia sintética para testar a captura com o rastreio original. A simulação por ponteiro não usa câmera.

## 2 · Imitar

`fase-2-imitar` · [Roteiro](testes/fase-2.md)

Seleção ilustrada, gestos relativos à palma e controle de demonstração. A revisão identificou sobreposição da pata com o olho e um falso movimento com dois dedos na simulação. Corrigimos a pose e separamos os ponteiros. Passaram 29 testes unitários, 18 de navegador, tipos e build.

## 3 · Olhar junto (substituída na fase 12)

`fase-3-olhar-junto` · [Roteiro](testes/fase-3.md)

A lontrinha aponta para um peixe à esquerda e uma estrela à direita. Não há rastreio ocular. A revisão conferiu a posição nas capturas de 960 × 600 e 375 × 667. Passaram 32 testes unitários, 19 de navegador, tipos e build.

## 4 · Painel do adulto

`fase-4-painel` · [Roteiro](testes/fase-4.md)

Duração livre ou de 2, 5 e 10 minutos com pausa, aviso de lua e extensão de dois minutos. As paletas afetam os desenhos, preservando o vídeo. A revisão levou à fixação das ações do painel e à transferência do aviso de falha de som para fora da brincadeira.

O teste prolongado revelou envio periódico de métricas pela biblioteca de visão da primeira versão. O build agora remove o coletor e verifica a transformação. O worker aceita somente arquivos locais da preparação. O modelo original permanece inalterado. Repetindo Olhar junto por dois minutos com vídeo sintético, houve zero requisições durante a partida, aviso em 105 s e faixa de vídeo encerrada em 120 s. Passaram 36 testes unitários, 23 de navegador, tipos e build.

## 5 · Acabamento

`fase-5-acabamento` · [Roteiro](testes/fase-5.md)

[Tela inicial](previas/tres-modos.jpg) · [Imitar](previas/imitar.jpg) · [Olhar junto](previas/olhar.jpg) · [Ajustes](previas/painel.jpg)

A tela inicial oferece câmera ou ponteiro. A pausa permite trocar de modo e a despedida aguarda o adulto. O coração aparece e desaparece suavemente. A revisão não encontrou bloqueios nas capturas finais. Foram conferidos os dois fundos de contraste e as proporções de celular, tablet e computador, incluindo 568 × 320, 768 × 1024, 1280 × 720 e 1920 × 1080. As quatro combinações de som e movimento funcionaram nos três modos.

**Publicação.** Versão 2 no [mesmo link público](https://espelho-magico-bolhas.goldenshortbread64.chatgpt.site/). A página, o acesso com `?simulado` e todos os arquivos públicos corresponderam ao pacote testado. Quem estiver com uma aba antiga deve recarregá-la antes de ativar a câmera.

**Verificação.** 38 testes unitários e 33 de navegador passaram, além da verificação de tipos e da compilação. O caso prolongado percorreu 65 segundos de Imitar com vídeo sintético e nenhuma requisição. Repetimos os nove testes de acabamento depois de centralizar a legenda na janela estreita. O teste físico e a auditoria visual local permanecem pendentes.

## 6 · Jardim do espelho

`ajuste-espelho-encantado` · [Roteiro](testes/fase-6.md) · [Tela inicial](previas/jardim.jpg) · [Especificação](superpowers/specs/2026-12-26-espelho-encantado.md) · [Plano](superpowers/plans/2026-12-26-espelho-encantado.md)

O jardim recebe três prévias no espelho. O adulto escolhe a brincadeira e pode pausar a demonstração. O rastreio e o som aguardam o início da partida. O estouro de Bolhas ganhou gotas e estrelas sem mudar o contato, o som ou o intervalo. A redução de movimento mantém uma pose fixa na entrada e só altera a opacidade da bolha tocada.

A primeira conferência encontrou um corte na tela de 320 × 568 e uma sobreposição em 568 × 320. Corrigimos o espaço da moldura e dos controles. A troca de cena podia solicitar outra vez a imagem do jardim. Agora as imagens das duas orientações são carregadas na abertura.

A revisão independente conferiu o código e sete capturas. A ponta da pata passava à direita da estrela em Olhar junto. Corrigimos o ângulo e incluímos uma conferência geométrica das poses animada e fixa. O controle de pausa da prévia sai da página com o espelho, para evitar ambiguidade com a pausa da partida.

**Verificação.** Passaram 42 testes unitários e 40 de navegador, a conferência de tipos e a compilação. A simulação percorreu 29 tamanhos de tela, a troca de orientação e as paletas sem solicitar arquivos após a abertura. A sessão de Imitar com 65 segundos de vídeo sintético também não fez requisições durante a partida. A câmera da família, o conforto presencial e a auditoria local com Impeccable ainda precisam de conferência.

## 7 · Cinco movimentos em Imitar

`fase-7-patinhas` · [Roteiro](testes/fase-7.md) · [Prévia](previas/patinhas.jpg) · [Especificação](superpowers/specs/2026-12-26-patinhas.md) · [Plano](superpowers/plans/2026-12-26-patinhas.md)

A lontra convida a levantar, acenar, abaixar, estender e fazer uma roda. A seta fica visível durante a espera. A mesma patinha da demonstração acompanha o centro de cada palma. A opção **Patinhas em Imitar** pode ocultá-la. O jogo usa o modelo original e pontos já espelhados. Os trechos usados para reconhecer a roda ficam somente na memória durante o gesto e são descartados na perda da mão, pausa, troca ou saída.

A revisão independente identificou uma roda ampla que falhava quando o rastreio produzia muitos pontos e a sobreposição do coração com o botão de encerrar em 320 × 480. A correção preserva a forma da volta ao compactar os pontos e reserva espaço para o coração e a seta. O teste de roda repete o movimento com até 1.600 passos. O sorriso mantém o movimento da demonstração em curso.

**Verificação.** Passaram 56 testes unitários e 44 de navegador, a verificação de tipos e a compilação. O ciclo completo funcionou com mouse e também com toque simulado em 375 × 667 no ritmo lento, sem som e com movimento reduzido. Dois conjuntos de pontos sintéticos confirmaram a posição das patinhas e a remoção ao perder as mãos. Separadamente, o modelo original rodou com vídeo sintético durante 65 segundos sem requisições na partida. A segunda revisão confirmou as duas correções. O teste presencial e a auditoria local com Impeccable seguem pendentes.

## 8 · Névoa

Quatro descobertas, despedida de cinco segundos e [roteiro de câmera](testes/fase-8.md). A entrada tem uma grade ou uma faixa de cartões inteiros. A antiga paleta Névoa agora é Brisa. Todas as brincadeiras permitem recomeçar pela tela Até logo. As patinhas da fase 7 continuam exclusivas de Imitar e aguardam publicação.

### Premissas

- O desenho sintético do quarto é só uma referência de inspeção. Posição e alcance na câmera real podem variar. Os tempos e as distâncias são escolhas de projeto, sem validação clínica.
- Uma malha de 64 × 42 pontos aproxima o contorno de cada adesivo com elipses. A abertura junto aos olhos não soma progresso. O cálculo é independente da resolução do Canvas e não lê o vídeo.
- A simulação reserva espaço para o rótulo. A lua é medida invisível e a mão que desaparece não continua um traço. Uma saída explícita do toque encerra o contato.
- A revisão independente levou ao descarte das últimas posições na pausa e na descoberta, a uma alternativa de áudio para navegadores sem suporte à retenção de ganho e a ajustes na máscara do cavalo-marinho e na prévia.

**Verificação.** Instalação limpa, tipos, compilação e 67 testes unitários e 53 de navegador passaram, sem casos pulados. Conferimos as capturas, as três paletas, fundos claros e escuros, a navegação por teclado, o fim da câmera sintética e 65 segundos sem requisições por brincadeira nova e em Imitar. Aguardamos o teste presencial e a publicação pelo responsável.

## 9 · Cesta

Encoste na estrela ou na concha e leve até a cesta com a mesma figura. A mão pode ficar aberta ou fechada. Veja o [roteiro](testes/fase-9.md).

### Premissas

- O ponteiro acompanha o centro da palma. Os adesivos seguem a mão sem exigir pinça. A zona considera o centro do objeto e preserva a distância da origem.
- A revisão independente identificou dois casos agora cobertos por testes. As trajetórias automáticas respeitam os controles, e o retorno após uma perda aguarda três segundos sem novo contato, inclusive quando a mão repousa sobre o objeto.
- No ensaio de câmera, um salto do relógio de teste maior que a validade de uma mão mudou sua identificação. A injeção de pontos passou a manter intervalos menores. As tolerâncias do rastreio de produção foram preservadas.
- A primeira suíte de navegador passou em 58 casos e revelou o botão de simulação parcialmente fora da tela de 768 × 1024. Reduzimos o espelho no retrato com duas fileiras e acomodamos também a altura de 480 px. A repetição focada passou nos dois casos.

**Verificação.** Instalação limpa, tipos, compilação e 76 testes unitários e 59 de navegador passaram, sem casos pulados. Conferimos as capturas, as três paletas, fundos claros e escuros, a navegação por teclado, o fim da câmera sintética e 65 segundos sem requisições por brincadeira nova e em Imitar. Aguardamos o teste presencial e a publicação pelo responsável.

## 10 · Sons no ar

Toque no caracol, na concha e na flor para ouvir três notas. Em silêncio, a luz mostra qual disco respondeu. Veja o [roteiro](testes/fase-10.md).

### Premissas

- A área de toque tem diâmetro de 26% do menor lado. O posicionamento reserva também o espaço do anel. A simulação segue o centro da palma.
- Só entram na espera notas de contatos distintos que continuem presentes. A revisão independente levou a testes para outra mão em um disco ocupado, descarte de notas na troca de som e resposta de luz até para toques menores que um quadro.
- A duração do painel encerra a sessão sem uma despedida própria. A verificação do ganho é digital. Só a escuta no equipamento usado pela família confirma conforto.

**Verificação.** Instalação limpa, tipos, compilação e 84 testes unitários e 64 de navegador passaram, sem casos pulados. Conferimos as capturas, as três paletas, fundos claros e escuros, a navegação por teclado, o fim da câmera sintética e 65 segundos sem requisições por brincadeira nova e em Imitar. Aguardamos o teste presencial e a publicação pelo responsável.

## 11 · Minha vez, sua vez

Monte o barquinho alternando os lados, em dupla ou sozinho. A peça iluminada vai para o barco ao toque. Veja o [roteiro](testes/fase-11.md).

### Premissas

- A vez pertence ao lado da tela. Cada pessoa pode mostrar uma mão e qualquer uma pode tocar a peça. Não há identificação de pessoas ou rastreio do rosto.
- O modelo é o mesmo. Apenas neste jogo o worker verifica se existe uma terceira mão. Quando detecta excesso, descarta os pontos do quadro e sinaliza espera. Reconhecimento e desempenho com mãos reais ainda precisam de conferência.
- A revisão independente levou a preservar o bloqueio da mão durante a chegada mesmo quando uma leitura falha, separar o barco em telas quadradas e liberar a simulação ao sair de uma leitura com mãos em excesso. O último ajuste ganhou um teste de regressão depois da primeira compilação.
- Na verificação das sete brincadeiras, uma varredura mais fina de Névoa encontrou uma posição de mão parada de 88 px entre células que mostrava 60,2% do cavalo-marinho. O ajuste do adesivo e de sua máscara e o teste de regressão seguem nesta última branch. Na varredura adicional com 12 subdivisões de cada eixo e margem de meio passo na diagonal, os máximos ficaram em 55,5% no peixe, 59,3% na tartaruga, 57,9% no cavalo-marinho e 52,7% no caranguejo, arredondados para cima. Para conferir o conjunto use a última branch.
- O primeiro ciclo completo da fase 11 passou em 92 testes unitários e 72 de navegador. Com duas regressões acrescentadas, passaram os 94 unitários e 71 de 72 no navegador. Um dos quatro rastreadores simultâneos não iniciou. A repetição isolada do mesmo teste passou. A suíte final mede as quatro sessões em sequência, cada uma por 65 segundos, e confere o carregamento do modelo, a ausência de microfone e a espera sem mão.

**Verificação final.** Instalação limpa, tipos, compilação, 94 testes unitários e 75 de navegador passaram, sem casos pulados. O rastreio original rodou sem requisições por 65 segundos em cada uma das quatro brincadeiras e em Imitar. A simulação percorreu as sete pela pausa. As despedidas desligaram a câmera sintética. Em Sons no ar o desligamento ocorreu pela duração.

### Ensaio de publicação local

Compilação com base relativa em uma pasta temporária, com uma única declaração de charset e o modelo em `mediapipe/hand_landmarker.task`. Só a cópia de teste recebeu a política de segurança do site. Em `/espelho-magico/?simulado`, as sete brincadeiras responderam sem erros no console ou recursos ausentes. Na mesma subpasta, Minha vez, sua vez abriu a câmera sintética com o rastreio real e permaneceu 65 segundos à espera de uma mão, com zero requisições durante a partida.

Os PRs têm a main como destino. A ordem de integração por merge commit vai da fase 8 à 11. O responsável fará a publicação. As quatro fases continuam abertas para o “Funcionou bem” do responsável. Nada foi publicado nesta entrega.

### Cartão da vitrine

Escolha entre Bolhas, Imitar, Encaixe, Névoa, Cesta, Sons no ar e Minha vez, sua vez. O vídeo não sai do navegador.

## 12 · Encaixe, Bolhas e Névoa

A fase mantém sete brincadeiras. [Especificação](superpowers/specs/2026-12-26-encaixe.md) · [Roteiro](testes/fase-12.md) · [Arrasto](previas/encaixe/arrasto.jpg) · [Conjunto completo](previas/encaixe/fim.jpg)

- Em Bolhas, o primeiro alvo fica no centro e os seguintes percorrem as outras oito regiões livres. A opção de manter no centro continua disponível. As dimensões reais dos controles definem a área segura.
- Em Névoa, a figura fica limpa por dois segundos no ritmo padrão. A transição para a próxima é automática. A pausa suspende esse intervalo e o quarto bichinho leva à despedida.
- Em Encaixe, a mão pode escolher qualquer peça. Cada forma entra apenas no próprio contorno. Ao perder o rastreio, só há retomada breve junto à peça. Na simulação, dá para arrastar ou selecionar e tocar no molde. O adulto pode desfazer a seleção e demonstrar a próxima entrega pelo teclado.

### Acessibilidade e verificação

| Conferência | Resultado | Evidência |
| --- | --- | --- |
| Alcance e disposição | Passou em simulação | Nove regiões de Bolhas e seis alvos de Encaixe nas dez janelas, com os controles do navegador. |
| Ação e repetição | Passou em simulação | Palma, punho, dedos, mãos abertas e fechadas, perda curta e longa, pausa, rotação e tentativa em molde diferente. |
| Compreensão sem áudio | Passou em simulação | O sorriso permanece visível mesmo com o ponteiro parado. A borda indica a seleção. A redução de movimento mantém a pose do espelho. |
| Troca de figura | Passou em simulação | As quatro descobertas de Névoa avançam automaticamente. A pausa de 30 segundos não consome a espera. |
| Câmera e conforto no equipamento da família | Pendente | Conferir ao vivo alcance, alinhamento, volume e conforto com o roteiro da fase. |

A revisão independente identificou a sobreposição da mão no sorriso, um setor de Bolhas perdido em 568 × 320 e a possibilidade de encaixe depois de uma leitura interrompida. Os três ajustes têm testes de regressão. O ensaio com pontos sintéticos envia uma nova leitura após avançar o relógio, pois o filtro descarta repetições do mesmo instante. O rastreador de produção não mudou.

## 13 · Natureza e Minha Casa Encantada

A fase 12 entrou na main pelo [PR 13](https://github.com/dellanio/game-espelho-magico/pull/13). A fase 13 agrupa 14 cartões em três categorias. [Especificação](superpowers/specs/2026-12-26-casa-encantada.md) · [Plano](superpowers/plans/2026-12-26-casa-encantada.md) · [Roteiro](testes/fase-13.md)

- [Natureza](previas/casa-encantada/natureza.webp) reúne [Borboletas](previas/casa-encantada/borboletas.webp), [Pintura Mágica](previas/casa-encantada/pintura.webp), [Jardim Encantado](previas/casa-encantada/jardim.webp), [Aquário Mágico](previas/casa-encantada/aquario.webp) e [Alimente o Bichinho](previas/casa-encantada/alimentar.webp).
- [Minha Casa Encantada](previas/casa-encantada/casa.webp) traz [Coelhinhos Escondidos](previas/casa-encantada/coelhos.webp) e [Meu Bichinho Virtual](previas/casa-encantada/bichinho.webp). Com câmera fixa, o adulto pode indicar os lugares na tela com o pino ou usar os padrões. As posições não acompanham móveis quando o aparelho se desloca.
- As capturas são da simulação. Com vídeo, só os desenhos são sobrepostos à imagem local. A tinta e os pontos de referência ficam em memória durante a partida e são descartados na saída. Não foram adicionadas dependências.

### Conferência sensorial

| Critério | Resultado | Evidência |
| --- | --- | --- |
| Compreensão em silêncio | Passou na simulação | As sete prévias mostram o gesto ou a resposta. A flor se abre, a borboleta pousa, o gato fecha os olhos e o coelhinho sorri. |
| Observação, ritmo e repetição | Passou nos testes | Há pausa e saída. A criança escolhe a ordem das entregas. Uma mão em repouso não repete a porção de comida dos peixes nem o som do gato. |
| Alcance e imagem | Passou na simulação | Dez tamanhos de janela, duas opções de alcance e ensaios de mão aberta e fechada. A seleção entre categorias mantém cartões de tamanho legível. |
| Controle do adulto | Passou no navegador | Posicionamento pelo teclado ou toque, cancelamento, interrupção pela pausa e prévia estática no modo reduzido. |
| Privacidade | Passou com mídia sintética | A cena usa o modelo local original, com uma única faixa de vídeo, sem microfone nem requisições durante a partida. A pausa encerra a faixa. |
| Conforto com o aparelho da família | Pendente | Conferir luz, volume, alinhamento, conforto dos gestos e posição da câmera com o adulto. A revisão visual com Impeccable fica para o computador local. |

A revisão independente apontou cinco casos de gesto. Corrigimos a atração de peixes e borboletas por uma mão fora do recorte da câmera, o movimento feito durante o pouso, a vez de regar com a segunda mão, a alternância por tremor entre tintas e a revelação de dois coelhinhos por um único contato. Os cinco testes reproduziram as falhas antes das correções e passaram depois. A nova revisão confirmou os ajustes.

A entrada foi conferida automaticamente em 14 janelas. Nos tablets quase quadrados, o espelho fica ao lado dos cartões para manter o botão de simulação à vista. Nas capturas, a almofada abaixa quando o coelhinho aparece para deixar o sorriso visível.

Passaram 114 testes unitários, a verificação de tipos e a compilação. Os 97 casos de navegador passaram em etapas. Os seis testes longos de privacidade usaram vídeo sintético. Depois das correções, repetimos os demais 91 com a configuração do projeto. O último ajuste para tablets também passou nos cinco testes de entrada, navegação e disposição dos cartões.
