# Espelho Mágico · Entregas

A fase 1, Bolhas, entrou na main pelo [PR 1](https://github.com/dellanio/game-espelho-magico/pull/1). O [jogo público](https://espelho-magico-bolhas.goldenshortbread64.chatgpt.site/) mantém o mesmo endereço. As próximas branches acumulam as mudanças anteriores. Os PRs são para main e ficam abertos para revisão.

[Especificação](superpowers/specs/2026-12-26-espelho-magico.md) · [Continuação](superpowers/specs/2026-12-26-continuacao.md) · [Plano](superpowers/plans/2026-12-26-fases-2-a-5.md) · [Teste de Bolhas](testes/fase-1.md)

O responsável autorizou avançar e publicar sem paradas. Em todas as fases, a câmera física e o conforto sensorial com o equipamento da família dependem de conferência presencial. Usamos mídia sintética para testar a captura com o rastreio original. A simulação por ponteiro não usa câmera.

## 2 · Imitar

`fase-2-imitar` · [Roteiro](testes/fase-2.md)

Seleção ilustrada, gestos relativos à palma e controle de demonstração. A revisão identificou sobreposição da pata com o olho e um falso movimento com dois dedos na simulação. Corrigimos a pose e separamos os ponteiros. Passaram 29 testes unitários, 18 de navegador, tipos e build.

## 3 · Olhar junto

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

As revisões de código são cumulativas. A última branch reúne toda a versão publicada. Para conferir a correção de privacidade use a fase 4 ou posterior.
