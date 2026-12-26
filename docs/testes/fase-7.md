# Fase 7 · Imitar com a lontrinha

Em uma cópia limpa com Node 24 e Chrome ou Edge atualizado, execute

```sh
git fetch origin
git switch main
git pull --ff-only origin main
npm ci
npm run dev
```

Abra [a simulação](http://localhost:5175/?simulado). Escolha **Imitar** e **Jogar**. No computador, mova o mouse. No celular, deslize um dedo. Antes de convidar uma criança, um adulto pode fazer toda a conferência. Comece com volume baixo, sem fotografar ou gravar ninguém. Pare se houver desconforto.

## As cinco demonstrações

| Convite | Como experimentar |
| --- | --- |
| Levantar | Mova a mão para cima a partir de uma altura confortável. |
| Acenar | Vá para um lado e volte um pouco. Experimente os dois sentidos. |
| Abaixar | Comece mais acima e desça um pouco. |
| Estender | Leve a mão para um dos lados, sem precisar voltar. |
| Fazer uma roda | Desenhe uma volta no ar, devagar. Experimente uma roda oval e o sentido inverso. |

A seta lembra o gesto enquanto a lontrinha espera. Ela sorri e mostra um coração uma vez por participação. Depois da roda, o ciclo volta ao primeiro movimento. Deixe a mão parada e observe sem responder. A demonstração não deve se repetir sozinha. Os botões **Repetir** e **Avançar** permitem ao adulto seguir quando quiser.

## Patinhas e conforto

1. Na [entrada com câmera](http://localhost:5175/), selecione **Imitar** e clique em **Jogar**. Autorize somente o vídeo. Confira se a pata acompanha o centro da palma na direção do reflexo. Experimente as duas mãos, abertas e fechadas, com fundo claro e escuro. O jogo aceita uma mão só.
2. Tire uma das mãos do campo da câmera. Só a patinha correspondente deve desaparecer. Interrompa um aceno pela metade e retire a mão. A volta isolada não deve completar o gesto anterior.
3. Abra a engrenagem. A câmera deve desligar. Desmarque **Patinhas em Imitar**, aplique e retome. O reconhecimento continua sem o desenho sobre a mão. Confira **Cancelar**, **Restaurar padrões** e a preferência pelo silêncio.
4. Use **Ritmo lento** e **Reduzir movimento**. Confira as poses fixas em sequência e a seta. Pause e retome no meio de uma roda. O gesto deve recomeçar com uma nova referência. Ao ocultar a aba, a câmera deve desligar e aguardar a retomada.
5. Pela pausa, escolha **Trocar de brincadeira**. Teste [Bolhas](fase-1.md), [Encaixe](fase-12.md) e [os controles do adulto](fase-4.md). As patinhas sobre as mãos aparecem só em Imitar. Encerre a sessão e verifique o desligamento da câmera.

Para repetir os testes automáticos, execute `npm test`, `npm run typecheck` e `npm run test:e2e` em outro terminal. Encerre o servidor com Ctrl+C.
