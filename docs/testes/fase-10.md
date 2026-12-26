# Fase 10 · Sons no ar

No Windows com Node 24, abra o PowerShell na pasta do projeto e execute

```powershell
git fetch origin
git switch fase-10-sons-no-ar
npm ci
npm run dev
```

Abra [o jogo local](http://localhost:5175/) no Chrome ou Edge. Comece sem a criança, em volume baixo. Autorize somente o vídeo. Não grave a sessão e pare ao primeiro sinal de desconforto.

1. Selecione **Sons no ar**. Com o volume do aparelho baixo e o jogo a 10%, toque no caracol, na concha e na flor. Experimente com caixa de som e, se for confortável, com fone. Volte ao volume habitual aos poucos, sem elevar além do que for confortável.
2. Deixe a mão parada. A figura fica clara, a nota termina e não recomeça sozinha. Afaste a mão da borda e volte. Compare direita, esquerda e punho fechado.
3. Troque rapidamente de figura. Confira se o som muda sem estalo, sem sobreposição e sem nota atrasada depois de tirar a mão. Silencie e toque por um instante. Deve dar para perceber qual figura respondeu só pela luz.
4. Pause e retome com a mão sobre a figura. Afaste e volte para ouvir outra nota. Experimente encerrar por duração e confirme que a lua aparece antes do fim.

Confira se a luz da câmera apaga na pausa e ao terminar. Repita em silêncio, com o movimento reduzido, o ritmo lento e **Manter no centro**. Registre só o que precisa mudar. A fase fica aberta até o seu “Funcionou bem”.

## Evidências da verificação sintética

- `chimes.test.ts` e `space.test.ts` cobrem geometria, ritmos do relógio da rodada, contato inicial, mão perdida, duas mãos e sequência. `tones.test.ts` cobre notas, ganho e silêncio.
- `novas.spec.ts` percorre a rodada normal e as três paletas com redução e ritmo lento. Usa teclado nos controles, ponteiro para a mão e, em outro teste, vídeo sintético e pontos injetados apenas no navegador de teste. O teste longo usa o modelo original, sem injetar pontos.
- `rodadas.spec.ts` verifica seleção, reinício, contraste e controles reais. A inspeção visual compara as prévias com capturas locais sobre um quarto desenhado. Janelas de jogo de 1440 × 900, 1280 × 720, 768 × 1024, 375 × 812, 812 × 375 e 320 × 568, mais entrada e saída também em 1920 × 1080 e 568 × 320.
- `chimes.test.ts` inclui dois contatos simultâneos, saída durante a espera, nova mão, toque curto e retomada. `novas.spec.ts` termina pela duração do painel, inclusive com vídeo sintético.

## Acessibilidade sensorial infantil

| Critério | Resultado em simulação | Evidência |
| --- | --- | --- |
| Compreensão | Passou | Cada disco responde ao contato mesmo no silêncio. O local da nota é fixo. |
| Liberdade | Passou | Não há ordem, pulso de fundo nem encerramento automático na duração livre. |
| Alcance | Passou | A palma, o punho ou um dedo podem tocar. As posições laterais se aproximam em Manter no centro. |
| Repetição | Passou | Sessenta segundos de permanência sem repetir. Histerese na borda, perda por 600 ms e por 1,2 s testadas. |
| Imagem | Passou | Os discos aparecem juntos, com espaço para o anel. As três silhuetas permanecem distintas. |
| Movimento | Passou | A redução mantém apenas a luz. O anel normal abre uma vez. |
| Som | Passou em teste de software | Notas de 0,9 s com entrada de 60 ms e intervalo global mínimo de 350 ms. Volume inicial de 10%, silêncio imediato e sem sobreposição. |
| Autonomia do adulto | Passou | Teclado, pausa, troca e saída em `novas`, `painel`, `bolhas` e `acabamento`. |
| Privacidade | Passou | Modelo local com vídeo sintético, sem microfone ou pedidos de rede na partida de 65 s. |
| Câmera, escuta e criança reais | Pendente | Alcance, rosto livre, entendimento, volume e conforto no equipamento da família. |
