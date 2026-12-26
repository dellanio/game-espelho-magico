# Fase 5 · Acabamento

Em uma cópia limpa, com Node 24 e Chrome ou Edge atual, execute

```sh
git fetch origin
git switch main
git pull --ff-only origin main
npm ci
npm run dev
```

Abra [o jogo](http://localhost:5175/) ou [a simulação](http://localhost:5175/?simulado). Comece com volume baixo. Um adulto pode fazer toda a conferência sem fotografar ou gravar a criança. Interrompa a qualquer sinal de desconforto.

1. Selecione cada ilustração com o mouse e com o teclado. Troque para Usar mouse ou toque, escolha Jogar e confirme que não aparece pedido de câmera. Volte para a câmera apenas quando quiser iniciar o teste presencial.
2. Repita os [toques de Bolhas](fase-1.md), os [gestos de Imitar](fase-2.md), o [Encaixe](fase-12.md) e os [ajustes do adulto](fase-4.md).
3. Confira a legibilidade em fundos claros e escuros, sentado mais perto e mais longe. Verifique o alcance do braço, a intensidade do som e se a despedida é confortável.
4. Troque de brincadeira pela pausa. Repita com movimento reduzido e em silêncio. Encerre e confira se a lontrinha se despede e aguarda o adulto.
5. Para repetir a verificação automática em outro terminal, rode `npm test`, `npm run typecheck` e `npm run test:e2e`. A suíte inclui uma partida sintética com duração maior que um minuto.

Confirme que a câmera desliga ao pausar, ao ocultar a aba e ao sair. Repita com o som desligado e o movimento reduzido. A volta à aba deve aguardar uma ação do adulto. Encerre o servidor com Ctrl+C.
