# Fase 8 · Névoa

No Windows com Node 24, abra o PowerShell na pasta do projeto e execute

```powershell
git fetch origin
git switch main
git pull --ff-only origin main
npm ci
npm run dev
```

Abra [o jogo local](http://localhost:5175/) no Chrome ou Edge. Comece sem a criança, em volume baixo. Autorize somente o vídeo. Não grave a sessão e pare ao primeiro sinal de desconforto.

1. Escolha **Névoa** e **Jogar**. Confira se o vulto e a faixa sobre o olho convidam a passar a mão. O rosto deve ficar livre e a nuvem deve caber em um gesto confortável.
2. Experimente a mão direita e a esquerda, abertas e fechadas. Comece com a mão já sobre a nuvem, mova um pouco, tire e volte. Pause com metade limpa e retome.
3. Descubra o peixe, a tartaruga, o cavalo-marinho e o caranguejo. Quando a névoa sair, aguarde sem apertar nenhum botão. No ritmo padrão, o bichinho fica dois segundos à vista antes da troca automática. Confira também repetir e avançar em silêncio.
4. Espere os quatro se despedirem por cinco segundos. Use **Brincar de novo** e confirme que voltou ao peixe com os mesmos ajustes.

Confira se a luz da câmera apaga na pausa e ao terminar. Repita em silêncio, com o movimento reduzido, o ritmo lento e **Manter no centro**. Registre só o que precisa mudar. A fase fica aberta até o seu “Funcionou bem”.

## Evidências da verificação sintética

- `fog.test.ts` e `space.test.ts` cobrem geometria, ritmos do relógio da rodada, contato inicial, mão perdida, duas mãos e sequência. `tones.test.ts` cobre notas, ganho e silêncio.
- `novas.spec.ts` percorre a rodada normal e as três paletas com redução e ritmo lento. Usa teclado nos controles, ponteiro para a mão e, em outro teste, vídeo sintético e pontos injetados apenas no navegador de teste. O teste longo usa o modelo original, sem injetar pontos.
- `rodadas.spec.ts` verifica seleção, reinício, contraste e controles reais. A inspeção visual compara as prévias com capturas locais sobre um quarto desenhado. Janelas de jogo de 1440 × 900, 1280 × 720, 768 × 1024, 375 × 812, 812 × 375 e 320 × 568, mais entrada e saída também em 1920 × 1080 e 568 × 320.
- `patinhas.spec.ts` repete os cinco gestos de Imitar, a remoção da pata ao perder a leitura e os ajustes. As patinhas ficam em Imitar.

## Acessibilidade sensorial infantil

| Critério | Resultado em simulação | Evidência |
| --- | --- | --- |
| Compreensão | Passou | Olho visível e caminho limpo sem instrução escrita. |
| Liberdade | Passou | A névoa espera indefinidamente na duração livre. |
| Alcance | Passou | Mãos dos dois lados, palma, punho, dedos e punho fechado. Passada de 270 px em 1280 × 720. |
| Repetição | Passou | A mão aberta de 88 px não completa em repouso nos pontos da malha. A perda não liga traços. |
| Imagem | Passou | Nuvem abaixo do rosto, borda azul e trilha opcional. Sem clarões. |
| Movimento | Passou | A descoberta e as transições usam opacidade. A limpeza permanece na pausa e no giro. |
| Som | Passou em teste de software | Sol e Dó apenas ao descobrir. Volume inicial de 10%, silêncio imediato e sem sobreposição. |
| Autonomia do adulto | Passou | Teclado, pausa, troca e saída em `novas`, `painel`, `bolhas` e `acabamento`. |
| Privacidade | Passou | Modelo local com vídeo sintético, sem microfone ou pedidos de rede na partida de 65 s. |
| Câmera, escuta e criança reais | Pendente | Alcance, rosto livre, entendimento, volume e conforto no equipamento da família. |
