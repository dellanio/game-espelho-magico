# Espelho Mágico

**Especificação do jogo completo · 26/12/2026 · Aprovada**

A [fase 12](2026-12-26-encaixe.md) atualiza o alcance de Bolhas, substitui Olhar junto por Encaixe e encurta o intervalo de Névoa. O texto original abaixo fica como histórico das primeiras fases.

Uma criança de 2 a 10 anos se vê como num espelho. Uma bolha aparece ao alcance da mão. Quando a criança encosta nela, a bolha se desfaz suavemente. A criança pode repetir a descoberta, observar sem tocar ou parar quando quiser. Um adulto acompanha a brincadeira e controla a sessão.

## 1. Decisões e limites

| Tema | Decisão |
| --- | --- |
| Público | Crianças autistas de 2 a 10 anos, acompanhadas por um adulto. Nenhuma ação da criança exige leitura, fala ou audição. |
| Produto | Jogo 2D em Canvas no navegador do computador, com câmera. Nome aprovado **Espelho Mágico**. Interface do adulto em português do Brasil. |
| Primeiro resultado | Jogar **Bolhas** de ponta a ponta com a câmera real. As demais fases têm aceite próprio e entram uma por vez. |
| Interação | Qualquer parte de qualquer mão rastreada conta, aberta ou fechada. Sem exigir precisão, postura específica, velocidade ou uso das duas mãos. |
| Estímulos | Começo e fim claros, cores calmas, som inicialmente baixo, volume ajustável e silêncio desde a primeira fase. |
| Privacidade | Vídeo processado no navegador, sem gravação, microfone, conta, análise de uso ou comunicação de rede durante a partida. |
| Distribuição | Repositório público por decisão do responsável. Publicar o jogo, contratar serviços ou fazer gastos exige autorização separada. |

Ficam fora do projeto pontuação, derrota, ranking, cronômetro para a criança, anúncios, perfis, avaliação clínica, reconhecimento facial ou de olhar e promessas de tratamento. A primeira fase também exclui personagem, seleção de modos e painel avançado. Os controles essenciais já estarão disponíveis.

**[proposta]** Os detalhes de interação e valores numéricos a seguir são pontos de partida para validação. Não representam limites clínicos nem pressupõem um único perfil sensorial para a faixa etária.

## 2. Uma sessão, do início ao fim

O adulto pode demonstrar a brincadeira. O jogo não pergunta idade, nome, diagnóstico ou nível de habilidade. A criança pode participar sentada e com apenas uma mão.

| Estado | Experiência e transição |
| --- | --- |
| Antes de começar | A câmera está desligada. O adulto vê uma explicação curta sobre privacidade, escolhe o som e aciona **Iniciar**. Na fase 1 o destino é Bolhas. A partir da fase 2, escolhe entre os modos entregues. |
| Preparação | Carregar recursos locais e pedir somente vídeo. Mostrar ao adulto o que falta, permitir cancelar e manter o som desligado. Começar a brincadeira apenas com vídeo e rastreio prontos. |
| Brincadeira | A câmera ocupa a área de jogo, espelhada horizontalmente. Desenhos orientam a criança. Controles do adulto ficam na borda, separados dos alvos e acionados por teclado ou ponteiro. |
| Sem mão visível | Descartar contatos antigos e manter o convite disponível. Não pontuar, apressar, emitir alertas nem repetir sons. Uma nova leitura válida permite continuar. |
| Pausa | **Pausar** ou ocultar a aba congela a brincadeira e o tempo de sessão, interrompe o som e libera a câmera. Ocultar a imagem. Voltar à aba não retoma a sessão. |
| Retomada | **Continuar** inicia nova preparação por ação do adulto. Preservar modo, preferências e tempo restante. Descartar movimentos anteriores à pausa. |
| Interrupção | Se a câmera desconectar, a permissão for revogada ou o motor de rastreio falhar, suspender a sessão e liberar vídeo e áudio imediatamente. O adulto pode corrigir o problema, tentar de novo ou encerrar. Uma mão fora de cena não é uma falha do motor. |
| Fim | **Encerrar** funciona inclusive durante preparação, erro e pausa. Liberar recursos, mostrar uma despedida visual tranquila e oferecer ao adulto uma nova sessão. Nada reinicia sozinho. |

**Falhas recuperáveis.** Distinguir câmera bloqueada, ausente, ocupada e modelo indisponível. Mostrar uma orientação curta ao adulto, sem repetir pedidos de permissão. Se o áudio falhar, manter a brincadeira em silêncio e sinalizar isso ao adulto. Nenhum erro ativa a mão simulada.

**Saída segura.** Ocultar a aba durante a preparação também cancela a abertura. Na pausa, interrupção ou saída, parar todas as faixas de vídeo, desligar o processamento, remover ouvintes e cancelar tentativas pendentes. Descartar respostas tardias de vídeo, áudio e rastreio. Se uma permissão chegar após o cancelamento, liberar a nova faixa imediatamente. Trocar de dispositivo ou voltar à aba depois do fim não pode religar a câmera.

## 3. Identidade e acessibilidade sensorial

O [estudo do briefing](../../prompts/nuvem-game-espelho-magico.md) inspira três ações presentes no Pictogram Room — observar o próprio movimento, imitar e acompanhar uma indicação. Os resultados publicados têm alcance limitado e não estabelecem benefício clínico deste jogo.

**[proposta]** A referência para o reflexo é um espelho comum. Para o alvo, uma bolha de sabão com borda nítida. Para o personagem, uma ilustração original com gestos amplos. A consulta à UI UX Pro Max orienta os tons de água e verde, o contraste dos controles e a opção de reduzir movimento. A arte final depende da prévia aprovada.

- **Cena.** Um foco de atenção por vez. Preservar a visão da mão. Usar contorno claro e escuro para distinguir o alvo em fundos variados. Não depender apenas de cor. Evitar partículas, clarões, tremor de tela e elementos que competem com o gesto.
- **Movimento.** Nada pisca mais de três vezes por segundo. **[proposta]** Zero piscadas deliberadas. Respeitar `prefers-reduced-motion` desde a primeira fase. No modo reduzido, alvos parados, mudanças simples de opacidade e poses estáticas sucessivas no lugar de deslocamentos decorativos.
- **Som.** **[proposta]** Iniciar em 10% da faixa do controle ou no silêncio escolhido pelo adulto. Efeito curto, ataque e saída graduais, sem música de fundo. Uma voz por vez. Silenciar interrompe o efeito em curso e impede a reprodução de sons acumulados. O volume físico depende do equipamento e deve ser conferido pelo adulto.
- **Controles do adulto.** **[proposta]** Texto de pelo menos 18 px, contraste mínimo de 4,5 para 1 sobre base opaca, alvos de pelo menos 44 × 44 px, foco visível e nomes acessíveis. Operar iniciar, volume, silêncio, pausa, retomada e fim com teclado. Ao abrir um painel, mover o foco para ele e devolvê-lo ao fechar.
- **Preferências.** **[proposta]** Preservar o silêncio ao pausar, mudar de modo ou começar outra sessão na mesma página. Uma nova sessão nunca aumenta o volume por conta própria. Uma recarga volta aos valores iniciais, informados antes de iniciar.

Aplicar a [skill de acessibilidade sensorial infantil](../../../.claude/skills/acessibilidade-sensorial-infantil/SKILL.md) à especificação, prévia, implementação e revisão de cada fase.

## 4. Fases e critérios de aceite

As fases 1 a 5 abaixo já estão na `main`. Depois delas vieram o [jardim](2026-12-26-espelho-encantado.md) (fase 6) e a ampliação de Imitar (fase 7). As próximas são quatro brincadeiras, com [regras comuns](2026-12-26-novas-brincadeiras.md) e especificação própria: [Névoa](2026-12-26-nevoa.md) (8), [Cesta](2026-12-26-cesta.md) (9), [Sons no ar](2026-12-26-sons-no-ar.md) (10) e [Minha vez, sua vez](2026-12-26-minha-vez-sua-vez.md) (11).

### 1 · Bolhas

**Objetivo.** A criança percebe que o toque dela causa uma mudança imediata e repetível. O movimento da mão é suficiente.

**[proposta]** Começar com uma bolha parada, um pouco abaixo do centro. Usar diâmetro de aproximadamente 22% do menor lado da área livre. Depois do primeiro toque, alternar entre centro, um pouco à esquerda e um pouco à direita. Manter a bolha inteira dentro da área útil, longe dos controles e ao alcance de movimentos curtos. Não aumentar a dificuldade automaticamente.

1. A bolha espera o tempo que for preciso. Um desenho discreto de mão pode demonstrar o toque antes da primeira interação. O desenho nunca dispara uma colisão.
2. O contato abrange interior da palma, punho, dedos e espaços ao longo dos segmentos dos dedos. Testar a área ocupada pela mão, inclusive entre os 21 pontos. Considerar a escala da mão na tela. Não usar o retângulo que envolve todos os dedos como se fosse sólido.
3. **[proposta]** Ao primeiro contato, a bolha deixa de aceitar toques, o contorno se abre e desaparece em cerca de 250 ms. Começar a resposta no próximo desenho disponível. Em silêncio, toda a indicação visual continua presente.
4. **[proposta]** Esperar 600 ms após o fim do efeito e mostrar a próxima bolha. Preferir uma região livre. Se o alvo nascer coberto, esperar que fique livre antes de aceitar um toque. Aplicar a mesma proteção ao retomar, redimensionar ou recuperar uma mão que havia sumido em contato com a bolha. Uma mão que entra pela primeira vez sobre uma bolha já visível e livre pode estourá-la.
5. Uma mão imóvel não produz uma série de estouros. Duas mãos tocando a mesma bolha no mesmo instante geram uma única resposta. Não há penalidade, desaparecimento por demora ou encerramento por inatividade.
6. **[proposta]** Desde a fase 1, o adulto pode escolher **Manter no centro** antes de iniciar ou durante a pausa. Trazer o alvo atual para a região central inferior e manter os próximos ali, sem exigir deslocamento lateral. Mudar a posição por esse controle não produz um estouro.

**Aceite de Bolhas**

| Evidência | Resultado necessário |
| --- | --- |
| Vitest | Dedo, palma, punho e mão fechada funcionam dos dois lados. Movimento fora do alvo, espaço vazio, perda do rastreio e repetição do mesmo contato não estouram bolhas. Testar tempo e reaparecimento com relógio controlado. |
| Playwright | Em `?simulado`, iniciar sem pedir câmera, tocar, observar uma resposta, esperar a próxima bolha, silenciar, pausar, retomar e encerrar. Verificar que a mão simulada nunca aciona os controles do adulto. |
| Câmera real | Conferir alinhamento do reflexo nos dois lados, mão aberta e fechada, imobilidade, saída e volta da mão, silêncio e desligamento da câmera ao encerrar. Testar sentado com uma mão, alcance curto e a opção **Manter no centro**. |

### 2 · Imitar

**Objetivo.** Um bichinho convida a criança a erguer a mão ou acenar. Ela pode observar, experimentar, repetir ou passar.

**[proposta]** Mostrar uma ação por vez, primeiro levantar e depois acenar. Aceitar elevação em relação à posição inicial e deslocamento lateral de ida e volta com qualquer mão, independentemente dos dedos. Medir movimento em relação ao tamanho da mão. O adulto pode repetir a demonstração ou avançar sem exigir que a criança reproduza o gesto. Evitar repetição automática insistente.

**[proposta] Casos de teste.** Usar como unidade a distância entre o punho e a base do dedo médio no início do movimento. Acompanhar o centro da palma da mesma mão, aberta ou fechada. Com unidade de 100 px, aceitar uma subida de 50 px ou um deslocamento lateral de 50 px seguido de volta de pelo menos 25 px, conforme a demonstração. Testar um aceno começando para cada lado e repetir os percursos em 1 e 5 segundos. A duração dos testes não é um prazo para a criança.

**Aceite.** Uma aproximação do movimento produz uma resposta visual tranquila. Mão parada ou oscilação de até 10 px em torno da origem nesse exemplo não disparam resposta. Após perda da mão ou troca de identidade, iniciar outra referência e não juntar trechos de gestos. O modo reduzido mostra as poses em sequência. Testar observação sem resposta e retorno a Bolhas.

### 3 · Olhar junto

**Objetivo.** A criança acompanha o que um personagem indica, sem obrigação de tocar.

**[proposta]** O personagem aponta para a esquerda ou a direita. Após um intervalo previsível, uma figura aparece no lado indicado. Ela fica visível até o toque ou uma ação do adulto. A criança pode explorar a figura com a mão. O adulto pode repetir ou passar. Não pedir apontar com um dedo.

**Aceite.** A figura surge no lado demonstrado mesmo com as mãos ausentes. A indicação continua compreensível sem som e com movimento reduzido. Validar os dois lados na imagem espelhada. Nenhum resultado depende de inferir direção do olhar.

### 4 · Painel do adulto

**Objetivo.** Ajustar a experiência sem interromper a criança com tarefas de configuração.

**[proposta]** Abrir o painel antes de jogar ou em pausa. Oferecer volume e silêncio, paletas calmas, ritmo lento ou padrão, redução de movimento e duração livre ou de 2, 5 e 10 minutos. A escolha inicial é duração livre. Ritmo altera apenas animações e intervalos, sem mudar a tolerância ao gesto. A preferência de redução de movimento do sistema sempre prevalece quando mais restritiva.

**[proposta]** Contar somente tempo de brincadeira ativa. A pausa e a preparação não consomem a sessão. A ausência de mão permite continuar observando e conta como tempo ativo. Nos modos com duração escolhida, apresentar um sinal visual de despedida 15 segundos antes do fim, sem contagem regressiva ou alarme. O adulto pode prolongar ou encerrar. Ao atingir o fim, liberar a câmera.

**Aceite.** Os ajustes funcionam nos três modos e permanecem ao trocar de modo na mesma página. Verificar teclado, cancelamento de mudanças, restauração dos padrões, pausa perto do limite, prorrogação e fim com relógio simulado. Nenhuma mudança reativa som sem ação explícita.

### 5 · Acabamento

**Objetivo.** Concluir a experiência do começo ao fim em todas as modalidades.

**[proposta]** Revisar capturas de cenas simuladas em janelas de 1280 × 720 e 1920 × 1080 e numa janela estreita de 768 × 1024. Avaliar vídeo claro e escuro, mudança de tamanho, diferentes distâncias da mão, desempenho e coerência do personagem. Preservar o recorte da câmera e o alinhamento dos alvos.

**Aceite.** Concluir os três modos com som e em silêncio, com movimento padrão e reduzido. Sem corte de controles, perda de foco, picos de som, clarões ou reinício involuntário da câmera. Revisão independente, auditoria Impeccable no computador do responsável e teste final com câmera real, sem pendências que impeçam jogar com conforto e privacidade.

## 5. Base técnica e privacidade

A referência é a base `5fb4283` em `main`. Manter Vite 8, TypeScript com verificação estrita, Node 24, Vitest, o controle de quadros e o Hand Landmarker do MediaPipe já escolhido. Reaproveitar a captura, o processamento em Web Worker com alternativa de CPU e o rastreio de até duas mãos.

| Área | Responsabilidade e limite |
| --- | --- |
| Captura | `src/camera/camera.ts` já pede `audio: false`. Completar o encerramento da captura e o cancelamento de reaberturas. **[proposta]** Manter a escolha de dispositivo apenas em memória e deixar de usar a chave herdada `airbattery.camera`, sem apagar dados de outros jogos. |
| Rastreio | `src/tracking` recebe quadros e entrega pontos. Encerrar o worker e cancelar os retornos de vídeo ao sair. Limpar identidades e filtros ao trocar de câmera, retomar ou redimensionar. Não usar uma leitura antiga para completar um gesto novo. |
| Coordenadas | Usar o mesmo recorte central e escala do vídeo para desenho e contato. `toScreen` em `src/tracking/coords.ts` já espelha os pontos. Refletir a imagem de vídeo uma vez e nunca inverter novamente as coordenadas calculadas. |
| Regras | **[proposta]** Separar simulação e desenho. A partir de tempo, mãos, tamanho útil e preferências, produzir o estado da cena e os eventos de resposta. Reproduzir a mesma sequência de entradas deve dar o mesmo resultado. |
| Apresentação | Canvas 2D para a cena, controles nativos acessíveis para o adulto e resposta audiovisual a partir do mesmo evento. Usar o controle de quadros de `src/core` sem vincular a velocidade da brincadeira à frequência do monitor. |
| Testes | `src/dev/fakeHand.ts` já fornece a mão sintética. A fase 1 cria `?simulado` para testes locais, com a mesma lógica do jogo, sem câmera nem reconhecimento. Identificar a simulação para o adulto e jamais entrar nela por falha da câmera. |

**Recursos locais.** O comando `npm run ativos` copia o motor instalado e baixa o modelo original para `public/mediapipe/` quando necessário. Downloads de instalação e preparação acontecem antes da partida. Se faltar rede na instalação ou nesse comando, interromper e avisar. Não alterar o modelo, simular o download ou atribuir à câmera um resultado obtido com a mão sintética.

**Sem saída de dados.** Carregar código, arte, fontes, modelo e motor da própria origem antes de entrar na brincadeira. Sem chamadas externas, telemetria, fontes remotas ou dependência de internet durante o jogo. Não gravar quadros, coordenadas, áudio, identificadores ou histórico de sessões em arquivos, armazenamento do navegador ou logs. Manter capturas, vídeos de teste e rastros de diagnóstico restritos à simulação. A câmera real é conferida ao vivo pelo adulto.

**Reabertura e contingência.** Na preparação inicial ou na retomada, o novo worker pode carregar o motor e o modelo da própria origem. Se a GPU falhar na preparação, tentar CPU ali mesmo. Se falhar em plena partida, interromper a sessão e só preparar a CPU quando o adulto pedir nova tentativa. Com a origem inacessível e sem recursos em cache, manter a câmera desligada e oferecer nova tentativa. Nunca buscar outro modelo.

**Verificação.** No pacote de produção servido localmente, observar requisições e conexões desde o início. Bloquear origens externas o tempo todo. Uma vez em jogo, bloquear também a origem local e verificar zero tentativas de comunicação, inclusive no worker. Exercitar pausa, retomada e falha da GPU com a origem local disponível e indisponível. Testar também com mídia sintética do navegador passando pelo caminho real de captura. O modo `?simulado` isolado não comprova privacidade da câmera.

**Recursos e custo.** **[proposta]** Produzir desenhos originais em Canvas ou SVG e efeitos no Web Audio, sem gasto previsto. Se necessário, usar somente efeitos CC0 do Freesound com origem e licença registradas. Segredos apenas por variável de ambiente e nunca no navegador. Conferir licenças dos recursos redistribuídos antes de publicar.

## 6. Entrega e validação

1. **Plano inicial aprovado.** Nome, faixa etária, ausência de leitura obrigatória, som baixo e visibilidade atual do repositório já foram decididos.
2. **Especificação aprovada.** Detalhar a primeira fase em `docs/superpowers/plans/`. Conduzir manualmente a sequência do Superpowers. Confirmar as ferramentas de movimento `animate` e `review-animations` antes de usá-las. As cópias de referência ficam no projeto local `templates-dellanio`.
3. **Prévia visual para aprovação.** UI UX Pro Max orienta a criação. Demonstrar o estado inicial, uma interação e a pausa com material sintético. O responsável autorizou antecipadamente a continuidade após a prévia.
4. **Uma fase por vez.** Escrever primeiro um teste que falha pelo comportamento ausente. Implementar, verificar e refatorar mantendo o teste. Executar `npm test`, `npm run typecheck`, build e testes Playwright com mão simulada. Incluir ao menos um cenário próprio da fase e verificar regressões nas anteriores.
5. **Revisão e entrega.** Fazer revisão independente do diff, dos testes e das evidências. Se indisponível, declarar a autorrevisão feita em passagem separada. Atualizar `docs/HANDOFF.md` e `docs/testes/fase-N.md` com resultados, limitações e roteiro reproduzível. Manter uma branch e um PR por fase, começando em `fase-1-bolhas` para `main`. Sem commit direto na principal ou merge.
6. **Teste na câmera do responsável.** O roteiro inclui `git fetch origin`, `git switch <branch>`, `npm ci`, `npm run dev`, [endereço local](http://localhost:5175/) e o que observar sem gravar a criança. Registrar o resultado real apenas quando comunicado pelo responsável.

A primeira entrega funcional termina com o PR de Bolhas aberto, verificações aprovadas, roteiro em `docs/testes/fase-1.md` e aviso ao responsável para testar. A conclusão das cinco fases depende das respectivas validações. Nenhum desses resultados é antecipado por esta especificação.
