# Fase 12 · Bolhas, Névoa e Encaixe

Use Node 24 e Chrome ou Edge atual. Em uma cópia limpa do jogo após a integração, rode

```sh
git fetch origin
git switch main
git pull --ff-only origin main
npm ci
npm run dev
```

Abra a [simulação](http://localhost:5175/?simulado) primeiro. Depois confira [com câmera](http://localhost:5175/) em volume baixo, só com um adulto. Autorize somente vídeo e não grave. Encerre se houver desconforto.

1. **Bolhas.** Deixe **Manter no centro** desmarcado. Toque em nove bolhas, retirando a mão de cada alvo. Além do centro, devem aparecer alvos acima, abaixo e nas duas laterais. Nenhum botão pode ficar coberto. Ative **Manter no centro** na pausa e confirme que a bolha espera a mão sair antes de aceitar novo contato.
2. **Névoa.** Descubra peixe, tartaruga, cavalo-marinho e caranguejo sem usar Avançar. No ritmo padrão, a névoa se dissolve e o desenho fica totalmente visível por dois segundos antes da saída. Pause durante uma descoberta e confira que o tempo fica suspenso. A última figura dá lugar à despedida.
3. **Encaixe.** No terceiro cartão, observe o quadrado indo ao molde. Experimente arrastar primeiro o círculo para o triângulo e depois para o círculo. Só a forma igual recebe a peça. Repita com as demais, em qualquer ordem. Também é possível tocar na peça e depois no encaixe ou usar Avançar com o teclado.
4. **Mãos e pausa.** Use a mão direita e a esquerda, palma, dedo ou punho. A peça acompanha o deslocamento sem pinça. Tire a mão do quadro no meio do caminho e volte sobre o molde. Não deve haver entrega automática. Pause e gire a tela. As peças prontas ficam no lugar.
5. **Despedida.** Ao completar as três, confira os sorrisos e o encerramento automático. Repita em silêncio, no ritmo lento e com movimento reduzido. Confira o desligamento da câmera ao pausar, ocultar a aba ou encerrar. Termine o servidor com Ctrl+C.

[Arrasto](../previas/encaixe/arrasto.jpg) · [Três encaixes](../previas/encaixe/fim.jpg)

Para repetir a verificação automática, use `npm test`, `npm run typecheck` e `npm run test:e2e`. Os testes de vídeo usam mídia sintética. A conferência de conforto e de alcance com câmera real continua presencial.
