# Fase 1 · Bolhas

A [especificação](../specs/2026-12-26-espelho-magico.md) foi aprovada. O responsável autorizou avançar sem novas paradas. O teste na câmera dele será documentado separadamente dos resultados automatizados.

## Experiência e prévia

**[proposta]** Usar o fundo do mar como moldura da tela de entrada, com luz suave, areia, plantas, bolhas de sabão e espaço livre no centro. O espelho assume toda a cena ao começar. A ilustração sai de cena para deixar uma única bolha sobre a imagem da câmera. Criar uma prévia estática com início, toque e pausa antes do código de interface. Reusar a paleta de água e verde sugerida pela UI UX Pro Max. Reservar texto para o adulto.

## Ordem de construção

| Etapa | Primeiro teste | Entrega observável |
| --- | --- | --- |
| 1. Preparar | Rodar os testes herdados e a verificação de tipos. Conferir o modelo original. | Node 24, Vite, Vitest e Playwright locais. Nada precisa ser baixado durante a partida. |
| 2. Contato | Simular dedo, palma, punho, mão fechada, lacuna e toque duplo. | Geometria com segmentos dos dedos, palma preenchida e espessura relativa à mão. Usar posições espelhadas da base. |
| 3. Ciclo da bolha | Avançar um relógio controlado, testar reaparecimento, perda e retorno de mão, mudança de tamanho e posição central. | Separar regras da pintura. Uma bolha por vez. Uma resposta por toque, 250 ms de efeito e 600 ms de intervalo. |
| 4. Captura | Simular cancelamento tardio, interrupção, revogação de permissão e erro do motor. | Controlar o ciclo de vida do vídeo e do worker sem religamento automático. CPU como alternativa na preparação. |
| 5. Sessão | Exercitar com Playwright a tela inicial, controles por teclado, silêncio, jogo simulado, pausa, retomada e saída. | HTML acessível para o adulto, Canvas 2D para o jogo e Web Audio de baixa intensidade. Não pedir câmera em `?simulado`. |
| 6. Privacidade | Testar mídia sintética do navegador e rastreio real no pacote de produção. Verificar o tráfego, ausência de áudio de entrada e encerramento da câmera. | A preparação só acessa a própria origem. Uma partida já iniciada funciona sem rede. Nenhum quadro persistido. |
| 7. Entrega | Verificar formatos de janela, movimento reduzido, repetição, estabilidade dos testes e diff por revisão independente. | Build, roteiro de câmera e estado da fase. Commit na branch `fase-1-bolhas`, envio e PR para `main` conforme acesso. |

Em cada etapa reproduzir a falha antes de implementar o comportamento, testar de novo e refatorar sem alterar o critério. Usar a [lista sensorial](../../../.claude/skills/acessibilidade-sensorial-infantil/SKILL.md). A medição de volume físico e o conforto com o equipamento do responsável exigem teste ao vivo.

## Riscos e alternativas

- Se a captura ou o modelo falhar, devolver o controle ao adulto sem trocar o modelo ou entrar automaticamente em simulação.
- Se a aba for ocultada ou a câmera for desligada, abandonar a sessão de captura, preservando preferências. Ignorar resultados atrasados.
- Verificar o deslocamento da mão em relação à imagem depois de todo redimensionamento. Não aplicar espelhamento duas vezes.
- Usar apenas recursos locais com procedência conhecida. Se as cópias privadas de Animate e Review Animations continuarem indisponíveis, conferir duração, continuidade e movimento reduzido diretamente nas capturas sintéticas. Impeccable fica para a revisão local.
