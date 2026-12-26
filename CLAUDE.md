# Espelho Mágico

Jogo no navegador em que uma criança autista interage com a própria mão pela câmera, com um adulto junto. O briefing completo, o estudo e as regras de trabalho estão em `docs/prompts/nuvem-game-espelho-magico.md`: leia antes de começar.

## Sempre

- Fale em português, com respostas curtas e o resultado primeiro.
- Comece projeto ou fase nova pela skill `iniciar-projeto` (em `.claude/skills/`).
- Uma fase por vez. Cada fase acaba com o teste do Dellanio na câmera dele, e só "Funcionou bem" libera a próxima.
- Espere o OK dele no plano, na especificação, na prévia visual (antes de qualquer código de tela) e no teste de cada fase.
- Uma branch e um PR por fase. Nunca faça commit direto na `main` e nunca faça merge.
- Testes antes do código. Não afrouxe teste para passar.
- O jogo é 2D, em canvas. O Zero Greybox e as skills `threejs-*` não se aplicam.
- A `ui-ux-pro-max` cria o visual; a Impeccable revisa no acabamento.

## Para esse público

- Sem derrota, sem cronômetro e sem pontos. Tudo previsível, com começo e fim claros.
- Qualquer parte da mão conta. Nada pisca mais de três vezes por segundo.
- Som baixo de início, ajustável e com botão de silêncio. Desenhos no lugar de texto.
- É um jogo, não um tratamento: nenhum texto promete efeito terapêutico.

## Privacidade e segredos

- O vídeo não sai do navegador. Nada é gravado. Sem microfone, conta, coleta de uso ou rede enquanto se joga.
- Chave só por variável de ambiente. Nunca em arquivo, log, nota ou chat.
- Serviço pago, publicação e abrir o repositório: só com o OK do Dellanio.

## Comandos

- `npm ci`, depois `npm run dev` (porta 5175).
- `npm test` roda os testes; `npm run typecheck` confere os tipos.
