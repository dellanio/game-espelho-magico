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
