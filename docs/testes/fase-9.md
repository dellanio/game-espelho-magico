# Fase 9 · Cesta

No Windows com Node 24, abra o PowerShell na pasta do projeto e execute

```powershell
git fetch origin
git switch fase-9-cesta
npm ci
npm run dev
```

Abra [o jogo local](http://localhost:5175/) no Chrome ou Edge. Comece sem a criança, em volume baixo. Autorize somente o vídeo. Não grave a sessão e pare ao primeiro sinal de desconforto.

1. Escolha **Cesta** e **Jogar**. Sentado, experimente levar a estrela para a esquerda. Alterne mão aberta e fechada, direita e esquerda. Verifique se a distância é confortável.
2. Baixe o braço no caminho, pare por um instante e volte. Confira se o objeto dá tempo para retomar e volta ao meio depois de três segundos sem contato.
3. Leve a concha à cesta da estrela. Passe rápido e depois pare nela. A figura deve voltar em silêncio, com uma dica suave na cesta da concha. Compare as três paletas.
4. Use **Repetir** e **Avançar** no meio de um trajeto. Complete as seis entregas. Confira os três símbolos de cada cesta e o conforto da nota ao guardar.

Confira se a luz da câmera apaga na pausa e ao terminar. Repita em silêncio, com o movimento reduzido, o ritmo lento e **Manter no centro**. Registre só o que precisa mudar. A fase fica aberta até o seu “Funcionou bem”.

## Evidências da verificação sintética

- `basket.test.ts` e `space.test.ts` cobrem geometria, ritmos do relógio da rodada, contato inicial, mão perdida, duas mãos e sequência. `tones.test.ts` cobre notas, ganho e silêncio.
- `novas.spec.ts` percorre a rodada normal e as três paletas com redução e ritmo lento. Usa teclado nos controles, ponteiro para a mão e, em outro teste, vídeo sintético e pontos injetados apenas no navegador de teste. O teste longo usa o modelo original, sem injetar pontos.
- `rodadas.spec.ts` verifica seleção, reinício, contraste e controles reais. A inspeção visual compara as prévias com capturas locais sobre um quarto desenhado. Janelas de jogo de 1440 × 900, 1280 × 720, 768 × 1024, 375 × 812, 812 × 375 e 320 × 568, mais entrada e saída também em 1920 × 1080 e 568 × 320.
- `basket.test.ts` verifica os 800 ms na cesta diferente, a dica, os três segundos sem contato, as zonas de entrega e a trajetória a partir dos cantos. `novas.spec.ts` repete as seis entregas também com eventos de toque.

## Acessibilidade sensorial infantil

| Critério | Resultado em simulação | Evidência |
| --- | --- | --- |
| Compreensão | Passou | As placas e o objeto mostram a mesma forma. Basta tocar para levar. |
| Liberdade | Passou | Os seis objetos esperam. Parar na outra cesta não dispara alerta. |
| Alcance | Passou | Abertura da mão livre, palma, dedos e punho de ambos os lados. A segunda mão não toma o objeto. |
| Repetição | Passou | A perda de 300 ms conserva o vínculo. Com 500 ms o objeto fica onde estava. O novo contato impede a volta automática. |
| Imagem | Passou | Estrela e concha distinguíveis nas três paletas. Cestas simétricas e controle preservado durante o trajeto. |
| Movimento | Passou | Na redução, só a figura conduzida pela criança acompanha a palma. As mudanças automáticas usam opacidade. |
| Som | Passou em teste de software | Mi e Dó só na entrega pela mão. Volume inicial de 10%, silêncio imediato e sem sobreposição. |
| Autonomia do adulto | Passou | Teclado, pausa, troca e saída em `novas`, `painel`, `bolhas` e `acabamento`. |
| Privacidade | Passou | Modelo local com vídeo sintético, sem microfone ou pedidos de rede na partida de 65 s. |
| Câmera, escuta e criança reais | Pendente | Alcance, rosto livre, entendimento, volume e conforto no equipamento da família. |
