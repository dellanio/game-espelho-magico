# Quatro novas brincadeiras · regras comuns

**Especificação · Aprovada pelo responsável em 26/12/2026**

Vale para [Névoa](2026-12-26-nevoa.md), [Cesta](2026-12-26-cesta.md), [Sons no ar](2026-12-26-sons-no-ar.md) e [Minha vez, sua vez](2026-12-26-minha-vez-sua-vez.md). Complementa a [especificação geral](2026-12-26-espelho-magico.md), que continua mandando em privacidade, câmera, pausa e controles do adulto. Os motivos estão no [estudo](../../estudos/2026-12-26-jogos-de-camera-e-novas-fases.md).

Os números são **[proposta]**: pontos de partida para ajustar no teste com câmera, sem base clínica.

## 1. Onde o projeto está

| Fase aprovada em 26/12 | Situação | Fase no repositório |
| --- | --- | --- |
| Bolhas | Na `main` e no ar | 1 |
| Imitar | Na `main` e no ar. A ampliação para cinco gestos, com as patinhas, já está na `main` e ainda não foi publicada | 2 e 7 |
| Olhar junto | Na `main` e no ar | 3 |
| Painel do adulto | Na `main` e no ar | 4 |
| Acabamento e jardim | Na `main` e no ar | 5 e 6 |
| **Névoa** | A construir | **8** |
| **Cesta** | A construir | **9** |
| **Sons no ar** | A construir | **10** |
| **Minha vez, sua vez** | A construir | **11** |

Fica pendente, fora destas quatro: em Imitar, a lontrinha copiar a criança primeiro.

## 2. O que as quatro têm em comum

**Intenção.** Ampliar o que a mão da criança consegue causar: descobrir, levar, fazer soar e construir junto. Uma ação por brincadeira.

| Brincadeira | Ação da criança | Como termina |
| --- | --- | --- |
| Névoa | Passar a mão e descobrir | Quatro bichinhos se despedem juntos |
| Cesta | Encostar e levar | Duas cestas cheias |
| Sons no ar | Encostar e ouvir | Não termina sozinha, como Bolhas |
| Minha vez, sua vez | Alternar com o adulto | O barquinho fica pronto |

**O que faria qualquer uma falhar, mesmo funcionando:** exigir precisão, pressa ou força; dar a sensação de erro; assustar; tapar o rosto da criança; ou deixar dúvida sobre o que a mão dela causou.

**Fora do escopo:** rastreio de corpo ou rosto, níveis de dificuldade, conquistas, registro de desempenho, voz gravada, leitura obrigatória, novos ajustes no painel e serviço pago.

## 3. Entrada com sete brincadeiras

O jardim, o espelho com a prévia e o botão **Jogar** continuam iguais. Só muda a fileira de cartões.

- **Ordem fixa:** Bolhas, Imitar, Olhar junto, Névoa, Cesta, Sons no ar, Minha vez. As três conhecidas não mudam de lugar. Cada cartão novo entra só quando a brincadeira dele funciona.
- **Janela com espaço** (1280 × 720, 1440 × 900, 1920 × 1080 e 768 × 1024): os sete aparecem juntos, em duas fileiras, quatro em cima e três embaixo.
- **Janela pequena:** uma fileira que desliza, com uma seta de 44 px em cada ponta. Mostra só cartões inteiros, pelo menos dois. A seta some quando não há mais cartões daquele lado. Os nomes delas são "Brincadeiras anteriores" e "Mais brincadeiras". O cartão escolhido fica sempre visível.
- Toque, mouse, setas do teclado e leitor de tela alcançam os sete. O nome mostrado em **Minha vez** é curto; o nome acessível é "Minha vez, sua vez".
- Cada brincadeira tem sua prévia no espelho: silenciosa, em ciclo de 5,6 s, com pausa e pose fixa quando o movimento está reduzido.
- No painel, a paleta de cores hoje chamada **Névoa** passa a se chamar **Brisa**, para não confundir com a brincadeira. O valor interno não muda.

## 4. Durante a partida

### Lugar na tela

`m` é o menor lado da janela. As posições de cada brincadeira são o centro da figura, em porcentagem da largura e da altura.

1. Nenhuma figura encosta nos controles do adulto nem no aviso da lua, mesmo quando ele está escondido. Folga mínima de 16 px, também entre as figuras e a borda.
2. Se passar da borda, a figura desliza para dentro. Se encostar em um controle, desliza para o meio na janela deitada e sobe na janela em pé. Se ainda não couber, encolhe até 25%.
3. Figuras em par recebem o mesmo ajuste, para continuar simétricas.
4. Girar ou redimensionar recalcula o lugar e preserva o progresso.

**As dez janelas de conferência:** 1920 × 1080, 1440 × 900, 1280 × 720, 812 × 375, 768 × 1024, 568 × 320, 375 × 812, 375 × 667, 320 × 568 e 320 × 480. As posições já foram conferidas por cálculo contra os controles reais em todas, com e sem **Manter no centro**.

### A mão

1. Qualquer parte da mão vale: palma, punho ou dedos, aberta ou fechada, direita ou esquerda. Usa o mesmo contato de Bolhas.
2. **Mão já em cima.** Se a figura aparece, ou a partida retoma, debaixo de uma mão, nada acontece até a palma se mover 25% do tamanho dela, ou até a mão sair e voltar. Em Sons no ar, só vale sair e voltar.
3. **Perder a leitura não é sair.** A mão que some em cima de uma figura e reaparece nela em até 1 s segue a regra 2, mesmo que o rastreio a trate como outra mão. Depois de 1 s sem mão ali, a figura fica livre e responde normalmente.
4. Se a câmera ficar mais de 500 ms sem devolver leitura, as mãos deixam de valer até a próxima. Imitar já faz isso.
5. Duas mãos na mesma figura, no mesmo instante, contam uma vez.
6. Não encostar nunca tem consequência. Tudo espera o tempo que for preciso.

### Som

- O som só responde a uma ação da criança. Prévia, botões do adulto, despedida e erro são silenciosos.
- Uma voz por vez. Nas brincadeiras novas, um som faz o anterior sair em até 60 ms, sem estalo. O som das três atuais não muda. Silenciar corta na hora.
- Entrada de pelo menos 25 ms, notas entre 250 e 600 Hz e pico nunca acima do som atual de Bolhas. O volume começa em 10%.

| Brincadeira | Quando toca | Som |
| --- | --- | --- |
| Névoa | O bichinho aparece | Sol e Dó acima (392 e 523 Hz), 0,6 s |
| Cesta | O objeto entra na cesta | Mi e Dó abaixo (330 e 262 Hz), 0,4 s |
| Sons no ar | A mão encosta em uma área | Uma nota por área, 0,9 s |
| Minha vez, sua vez | A peça encaixa | Mi e Sol (330 e 392 Hz), 0,5 s |

### Movimento, cor e ritmo

- Zero piscadas. Nenhum brilho pulsa.
- Com movimento reduzido, o que se deslocaria some em um lugar e aparece no outro, só por opacidade. A exceção é o objeto da Cesta na mão da criança, porque é ela que o move.
- As paletas do painel mudam ou apagam as cores. Por isso **a figura** sempre diz o que é o quê; a cor só reforça.
- O ritmo lento estica todos os tempos das regras, inclusive esperas e tolerâncias. Distâncias não mudam. Só a duração da sessão, a duração das notas e os 500 ms da leitura velha usam o tempo real.

### Botões do adulto

**Repetir** e **Avançar** aparecem em Névoa, Cesta e Minha vez, sua vez. Em Sons no ar ficam escondidos, como em Bolhas.

- **Repetir** recomeça o passo atual.
- **Avançar** faz o próprio jogo completar o passo atual, com a mesma animação e sem som. Serve de demonstração e nunca deixa buraco no final.
- Os dois só agem enquanto o jogo espera a criança e nos momentos da tabela. Durante chegada, encaixe, volta e troca, o toque é ignorado e não fica guardado. Na despedida, os dois somem.

| Momento | Repetir | Avançar |
| --- | --- | --- |
| Esperando a criança, nas três | Recomeça o passo | Completa o passo |
| Névoa: bichinho descoberto | Cobre de novo o mesmo bichinho | Vai para o próximo |
| Cesta: objeto na mão | Devolve o objeto ao meio | Leva o objeto à cesta certa |

**Pausa.** Retomar continua do ponto em que parou, inclusive na despedida. O que cada brincadeira faz com uma figura em movimento está na especificação dela.

## 5. Fim da rodada

1. Em Névoa, Cesta e Minha vez, sua vez, depois do último passo vem uma despedida de 5 s, sem som. Encostar nela não faz nada.
2. A câmera desliga e aparece a tela **Até logo!** que já existe. Nada recomeça sozinho.
3. Essa tela ganha, nas sete brincadeiras, o botão **Brincar de novo**, abaixo de **Voltar ao início**. Em janela baixa, os dois ficam lado a lado. Ele recomeça a mesma brincadeira do primeiro passo, com os mesmos ajustes e a duração inteira.
4. A duração escolhida no painel é um limite, não uma meta: a rodada pode acabar antes. Se o tempo acabar no meio, vale o comportamento atual, com a lua aos 15 s e o botão **+**.

## 6. Visual

- Mesma linguagem da lontrinha, do peixe e da estrela: adesivo com contorno marrom, borda creme, degradê suave, olhos calmos. Reaproveitar os desenhos que já existem.
- As figuras são desenhadas em Canvas no código, como em `src/game/otter.ts`. Sem imagem baixada durante a partida.
- As figuras ficam por cima da câmera, então a mão nunca as esconde. O rosto da criança continua visível.
- As patinhas sobre as mãos continuam só em Imitar.
- O contorno precisa aparecer sobre parede branca e sobre fundo escuro.
- Cada especificação descreve as cenas da prévia. Elas são recriadas com material sintético antes do código da tela e guardadas em `docs/previas/`.

## 7. Como construir

| Caminho | Vantagem | Custo |
| --- | --- | --- |
| **Uma regra por brincadeira, com um contrato comum (escolhido)** | Cada uma continua pequena e testável com relógio controlado. O fluxo de câmera, pausa e fim é um só. | Exige arrumar `src/main.ts` antes, sem mudar comportamento. |
| Continuar perguntando "qual é o jogo?" em cada ponto | Nada a arrumar agora. | Com sete, cada mudança mexe em muitos lugares. |
| Um motor genérico de alvos | Menos código repetido. | As quatro ações são diferentes demais. |

O contrato cobre: avançar no tempo com as mãos atuais e dizer qual som tocar, redimensionar, soltar o ponteiro, repetir, avançar, informar o estado e avisar que a rodada acabou.

- Dois avanços com a mesma sequência de entradas dão o mesmo resultado. Sem sorteio.
- O canvas informa o estado em `data-phase` e a figura atual em `data-cue`, com os valores listados em cada especificação.
- Regras separadas do desenho. A arte de cada brincadeira fica em arquivo próprio.
- **Ordem:** 8 Névoa, 9 Cesta, 10 Sons no ar, 11 Minha vez, sua vez. Uma branch e um PR por fase. A fase 8 também traz o contrato, a entrada nova, os sons e o **Brincar de novo**.

## 8. Aceite comum

| Evidência | Resultado necessário |
| --- | --- |
| O que já existe | Todos os testes atuais continuam passando. Só a conferência de sobreposição da entrada muda, para olhar os cartões visíveis. |
| Vitest | As regras da seção 4 e as de cada brincadeira, com relógio e mãos sintéticas. Posições nas dez janelas, com e sem **Manter no centro**. |
| Playwright, sem câmera | Escolher, jogar do início ao fim, silenciar, pausar, retomar, repetir, avançar e brincar de novo. Repetir com movimento reduzido, ritmo lento, as três paletas e controles só pelo teclado. |
| Privacidade | Com vídeo sintético e o rastreio real, mais de 60 s em cada brincadeira nova com zero requisições. Câmera desligada ao fim da despedida, com um rastreio falso só do teste. |
| Entrada | Os cartões que já existem em cada fase, e os sete na fase 11, nas janelas da seção 3 e em 375 × 812, 812 × 375, 320 × 568 e 568 × 320, sem corte e sem sobreposição. |
| Tela **Até logo!** | Os dois botões inteiros nas mesmas janelas. |
| Sensorial | Lista `acessibilidade-sensorial-infantil` em cada fase. O que depende de câmera, som ou criança reais fica pendente. |
| Responsável | Um roteiro por fase em `docs/testes/`. Só o "Funcionou bem" dele encerra a fase. |

## 9. Decisões tomadas aqui

1. As quatro entram como cartões no jardim. A tela com dois botões, prevista antes para a Névoa, saiu porque o jardim veio depois.
2. Os desenhos passam a ser feitos em Canvas, na linguagem da lontrinha, no lugar de imagens geradas.
3. Sons no ar tem três áreas. Uma quarta só depois do teste com câmera.
4. **Avançar** completa o passo em vez de pular.
5. **Brincar de novo** vale para as sete.
6. A paleta **Névoa** vira **Brisa**.
