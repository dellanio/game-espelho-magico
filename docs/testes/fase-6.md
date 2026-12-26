# Fase 6 · Jardim do Espelho Mágico

Para testar a entrega em uma cópia limpa, use Node 24 e Chrome ou Edge atualizado.

```sh
git fetch origin
git switch main
git pull --ff-only origin main
npm ci
npm run dev
```

Abra [o início](http://localhost:5175/) ou [o modo sem câmera](http://localhost:5175/?simulado). Comece com o volume baixo. Um adulto pode conferir tudo sem gravar ou fotografar a criança. Interrompa se houver desconforto.

1. Escolha **Bolhas**, **Imitar** e **Encaixe** por toque, mouse ou setas do teclado. Observe a mão tocando a bolha, a lontrinha acenando e o quadrado indo para o molde. A escolha deve permanecer até você trocar. A prévia é silenciosa e não pede acesso à câmera.
2. Pause no botão ao lado do espelho e aguarde. A cena e os brilhos ficam parados. Retome. Abra a engrenagem, marque a redução de movimento e selecione **Pronto**. As três prévias devem mostrar imagens fixas. Repita com a redução do sistema ativada.
3. Desative a redução e escolha **Usar mouse ou toque** e **Jogar**. Toque na bolha. Confira se as gotas abrem uma vez, somem suavemente e deixam um intervalo antes da próxima bolha. Repita com movimento reduzido. A bolha deve se apagar sem espalhar gotas.
4. Pause a partida e escolha **Trocar de brincadeira**. Alterne retrato e paisagem. Confira se o espelho, os cartões, o som, os ajustes e o botão **Jogar** permanecem acessíveis. Confira também a [pausa e a despedida](fase-5.md).
5. Para o teste físico, escolha a câmera e só então clique em **Jogar**. Faça os [testes de contato](fase-1.md) com o adulto no lugar da criança. Confira a visibilidade das gotas em fundos claros e escuros e se a câmera desliga ao pausar, ocultar a aba e encerrar.

Para repetir a suíte, use outro terminal e rode `npm test`, `npm run typecheck` e `npm run test:e2e`. Encerre o servidor com Ctrl+C.
