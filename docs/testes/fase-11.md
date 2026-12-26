# Fase 11 · Minha vez, sua vez

No Windows com Node 24, abra o PowerShell na pasta do projeto e execute

```powershell
git fetch origin
git switch main
git pull --ff-only origin main
npm ci
npm run dev
```

Abra [o jogo local](http://localhost:5175/) no Chrome ou Edge. Comece sem a criança, em volume baixo. Autorize somente o vídeo. Não grave a sessão e pare ao primeiro sinal de desconforto.

1. Escolha **Minha vez**. Sente-se com outro adulto ao lado, uma mão de cada pessoa no quadro. Verifiquem se os dois rostos ficam livres na horizontal e na vertical.
2. Sem explicar a regra, confiram se a luz deixa claro o lado da vez. Encostem alternadamente no casco, mastro, vela grande, vela pequena, bandeirinha e lontrinha. O lado apagado deve esperar em silêncio.
3. Deixem uma mão onde surgirá a próxima peça. A peça deve esperar um movimento pequeno. Testem também três mãos no quadro. Quando o modelo detectar a terceira, a vez deve aguardar.
4. Repita sozinho alternando os lados. Pause durante um encaixe, gire a tela, confira o som e aguarde a despedida com o barco pronto.

Confira se a luz da câmera apaga na pausa e ao terminar. Repita em silêncio, com o movimento reduzido, o ritmo lento e **Manter no centro**. Registre só o que precisa mudar. A fase fica aberta até o seu “Funcionou bem”.

## Evidências da verificação sintética

- `turns.test.ts` e `space.test.ts` cobrem geometria, ritmos do relógio da rodada, contato inicial, mão perdida, duas mãos e sequência. `tones.test.ts` cobre notas, ganho e silêncio.
- `novas.spec.ts` percorre a rodada normal e as três paletas com redução e ritmo lento. Usa teclado nos controles, ponteiro para a mão e, em outro teste, vídeo sintético e pontos injetados apenas no navegador de teste. O teste longo usa o modelo original, sem injetar pontos.
- `rodadas.spec.ts` verifica seleção, reinício, contraste e controles reais. A inspeção visual compara as prévias com capturas locais sobre um quarto desenhado. Janelas de jogo de 1440 × 900, 1280 × 720, 768 × 1024, 375 × 812, 812 × 375 e 320 × 568, mais entrada e saída também em 1920 × 1080 e 568 × 320.
- `turns.test.ts` cobre seis lados, pausa e giro em cada momento. `rodadas.spec.ts` confere a orientação em dez janelas. `sete.spec.ts` joga as sete pela pausa, sem câmera.

## Acessibilidade sensorial infantil

| Critério | Resultado em simulação | Evidência |
| --- | --- | --- |
| Compreensão | Passou | Um anel dourado indica o lado atual. A parte vazia da embarcação antecipa o que falta. |
| Liberdade | Passou | Teste de dez minutos de espera e toque no lado apagado. Sem identificação da pessoa. |
| Alcance | Passou | Vale o círculo inteiro. A mesma mão pode alcançar os dois lados. A centralização aproxima as peças. |
| Repetição | Passou | Duas mãos na mesma peça geram um encaixe. Perda na chegada e pausa não fazem a peça avançar sozinha. |
| Imagem | Passou | Duas pessoas desenhadas, seis encaixes e um círculo de espera até a quinta peça. |
| Movimento | Passou | Com redução, as peças trocam de lugar por opacidade. Na despedida o barco fica parado. |
| Som | Passou em teste de software | Mi e Sol apenas ao encaixar por contato. Demonstração silenciosa. Volume inicial de 10%, silêncio imediato e sem sobreposição. |
| Autonomia do adulto | Passou | Teclado, pausa, troca e saída em `novas`, `painel`, `bolhas` e `acabamento`. |
| Privacidade | Passou | Modelo local com vídeo sintético, sem microfone ou pedidos de rede na partida de 65 s. |
| Câmera, escuta e criança reais | Pendente | Alcance, rosto livre, entendimento, volume e conforto no equipamento da família. |

## Conferência conjunta

Na branch final, use **Trocar de brincadeira** na pausa para percorrer Bolhas, Imitar, Encaixe, Névoa, Cesta, Sons no ar e Minha vez. Confira também os [cinco movimentos de Imitar](fase-7.md) com as patinhas visíveis e ocultas. A correção da posição entre células da névoa faz parte desta última branch.
