# Teste da fase 1 · Bolhas

O objetivo é verificar no seu computador se o toque corresponde à posição da mão, se os estímulos são confortáveis e se a câmera desliga quando deve. Faça o primeiro teste você mesmo. Não é preciso gravar ou fotografar a criança.

## Abrir a versão recebida

**Pacote pronto.** Extraia o ZIP inteiro. Com Node 24 instalado, abra o terminal dentro da pasta extraída e rode `node scripts/jogar.mjs`. Acesse [o jogo](http://127.0.0.1:5175/) ou a [simulação](http://127.0.0.1:5175/?simulado). No Windows também é possível usar `Jogar.cmd`. Não abra o HTML diretamente. O servidor serve apenas a pasta compilada na máquina local.

**Pelo repositório.** Use o terminal na pasta do jogo. Preserve eventuais alterações locais antes de trocar de branch.

```sh
git fetch origin
git switch main
git pull --ff-only origin main
npm ci
npm run dev
```

**Pelo arquivo Git.** Para usar a cópia de entrega, abra o terminal na pasta com o arquivo `espelho-magico-fase-1.bundle` e execute

```sh
git clone -b fase-1-bolhas ./espelho-magico-fase-1.bundle espelho-magico-bolhas
cd espelho-magico-bolhas
npm ci
npm run dev
```

Nas duas opções de código-fonte, use [localhost na porta 5175](http://localhost:5175/) em Chrome ou Edge atualizados. Instalação e primeiro preparo dos arquivos exigem conexão. Se o download do modelo falhar, interrompa e registre a mensagem. Não use a simulação como evidência de funcionamento da câmera.

## Conferência com câmera

1. **Antes de jogar.** Mantenha o som do equipamento baixo. Na engrenagem, confira volume inicial de 10% e **Testar sem câmera** desmarcado. A câmera deve continuar desligada.
2. **Permissão.** Escolha **Jogar**. Autorize apenas vídeo. O reflexo deve acompanhar seu movimento para o mesmo lado. Se a mão já estiver sobre o alvo quando aparecer, afaste-a e volte.
3. **Toque.** Encoste devagar com a ponta de um dedo, a palma, o punho e a mão fechada. Repita dos dois lados. Uma bolha reage uma única vez mesmo com duas mãos simultâneas. Mover-se fora dela não produz efeito.
4. **Alcance.** Estoure uma sequência de nove bolhas. Mova a mão para liberar o alvo entre os toques. Confira os cantos, as laterais e as regiões superior e inferior. Abra **Ajustes** e marque **Manter no centro**. Feche e continue. Sentado, faça movimentos pequenos com uma mão. Mantenha a mão parada sobre o alvo e depois tire-a do quadro. Verifique que não há sequência de estouros. Afaste a mão visivelmente da bolha e toque outra vez.
5. **Estímulos.** O botão do alto-falante silencia de imediato. Confira que a bolha continua respondendo em silêncio. Teste **Reduzir movimento** e confirme que só há uma dissolução suave. Não deve haver clarão ou aceleração automática.
6. **Interrupção.** Pressione Esc. Confira a câmera desligada, se nenhuma outra aplicação a estiver usando. Retome e mude de aba. Ao voltar, a sessão deve continuar pausada, sem som. Redimensione a janela e verifique o alinhamento ao retomar.
7. **Fim.** Use o X para encerrar. A despedida deve aparecer e a câmera deve desligar. Inicie outra sessão e confirme que o silêncio escolhido permanece. Desligue o servidor com Ctrl+C ao terminar.

Se desejar conferir o erro, bloqueie a câmera para a página antes de iniciar. Deve aparecer uma orientação para o adulto, sem pedidos repetidos. A simulação só começa mediante escolha explícita.

## Sem câmera

Acesse [a demonstração no projeto](http://localhost:5175/?simulado), selecione **Jogar** e mova o mouse sobre a bolha ou toque na tela. O rótulo **Simulação** identifica o modo. Não aparece solicitação de acesso à câmera.

![Modo simulado com mão ilustrada](../previas/simulacao.jpg)

## Resultado

Se tudo estiver confortável, o retorno previsto é **“Funcionou bem”**. Se algo falhar, basta indicar o passo, o navegador e o comportamento percebido. Não envie imagens ou dados da criança. Interrompa a brincadeira se houver desconforto.
