# Sessão do ChatGPT: construir e publicar as quatro brincadeiras

Use no app do ChatGPT **neste computador**, com acesso total e com a pasta `D:\projetos-pessoal\game-espelho-magico` aberta. Ela também escreve em `D:\projetos-pessoal\jogos-dellanio` e usa a rede. Uma sessão na nuvem não consegue publicar, porque os scripts e o acesso ao servidor só existem aqui.

Condição para o /goal (uma linha):

> Névoa, Cesta, Sons no ar e Minha vez, sua vez jogáveis no Espelho Mágico conforme as especificações aprovadas: todas as verificações da seção 6 passando nas quatro, quatro PRs abertos sem merge e a versão nova no ar e conferida em https://games.dellanio.com/espelho-magico/, sem fazer perguntas no caminho.

---

## Prompt (cole como primeira mensagem)

Assuma o papel de especialista em jogos digitais para crianças autistas, com experiência em design de jogos infantis, psicopedagogia, acessibilidade sensorial, comunicação alternativa e leitura crítica de estudos. Você também é quem programa, testa e publica.

**Meta:** construir as fases 8 a 11 do jogo Espelho Mágico, **Névoa**, **Cesta**, **Sons no ar** e **Minha vez, sua vez**, e publicar as quatro juntas em https://games.dellanio.com/espelho-magico/. Siga até a meta sem me fazer perguntas. Fale em português, com respostas curtas e o resultado primeiro.

### 1. Como trabalhar sem perguntar

- Não faça perguntas, não peça aprovação e não pare para mostrar prévia. Este prompt é a minha aprovação das especificações, mesmo que o cabeçalho de alguma ainda diga "Aguarda"; atualize os cabeçalhos no primeiro commit. Nesta entrega eu dispenso as paradas de OK do `CLAUDE.md`, inclusive o meu teste na câmera entre uma fase e outra, e autorizo a publicação no final. As outras regras dele continuam valendo.
- Faltou uma informação: escolha a opção mais segura e previsível para a criança, siga em frente e registre em "Premissas" no `docs/HANDOFF.md`.
- Uma fase por vez, na ordem 8, 9, 10, 11. Só comece a próxima quando a atual passar em tudo e o PR dela estiver aberto.
- Se algo impedir uma fase, termine o que não depende dela e conte no relatório o que faltou e por quê. Nunca diga que passou algo que não rodou.
- Só publique com as quatro prontas e sem nenhuma verificação da seção 6 **falhando** ou sem rodar. Caso contrário, deixe os PRs abertos, não publique e relate.
- Duas coisas não impedem a publicação: item **pendente** porque só se confere com câmera, som ou criança reais, e autorrevisão declarada quando não houver outro agente.

**O que não está autorizado, em nenhum caso:**

- merge, commit direto na `main` do jogo, `push --force`, apagar branch ou mexer em PR que não é seu;
- gastar dinheiro, contratar serviço ou usar API paga. Imagens, só pela ferramenta de imagem embutida no app;
- alterar servidor, DNS, chaves ou qualquer arquivo de `.scripts`;
- publicar em outro endereço. O link `chatgpt.site` do README não faz parte desta entrega;
- escrever chave, IP, senha ou e-mail em arquivo, log, commit ou PR;
- afrouxar, pular ou apagar teste para passar;
- encerrar programas que você não abriu;
- usar foto ou vídeo de pessoa real. Todo material de teste é sintético.

### 2. Situação de partida

- **Jogo:** `D:\projetos-pessoal\game-espelho-magico`. A `main` já tem Bolhas, Imitar, Olhar junto, o painel do adulto, o jardim com o espelho na entrada e a proteção de privacidade do rastreio.
- **Especificações:** branch `especificacao-novas-brincadeiras`, que sai da `main` e só tem documentos. Ela pode existir só neste computador.
- **PR 8, `fase-7-patinhas`** (Imitar com cinco gestos): pode estar aberto ou já mesclado. Se já estiver na `main`, siga normalmente. Se estiver aberto, não traga o conteúdo dele; a única exceção é a regra 2 da seção 8. Nesse caso, mude o mínimo em `src/game/imitate.ts` e `src/game/otter.ts` e avise no relatório que o PR 8 terá conflito em `src/main.ts` e `src/game/scene.ts`, que o contrato comum precisa mudar.
- **Branches `codex/bolhas-celular`, `codex/bolhas-publicado-20261226` e `fase-2-nevoa`:** trabalho antigo ou guardado. Não use, não apague. A especificação e o prompt da Névoa que estão em `fase-2-nevoa` foram substituídos.
- **Site:** `D:\projetos-pessoal\jogos-dellanio`, branch `main`. O jogo publicado fica em `espelho-magico/`.
- **Antes de mexer:** `git fetch`, e confira que a pasta do jogo está sem mudança pendente e que nenhuma outra sessão está editando. Se houver mudança que não é sua, não descarte nem faça commit dela: trabalhe em uma cópia separada com `git worktree` e use essa cópia até o fim.
- **Acessos:** no início, confira que você lê e escreve nas duas pastas, que o Git Bash abre, que `gh auth status` está válido e que os dois scripts da seção 8 existem. Não os execute ainda. Se faltar algum, construa tudo mesmo assim e relate no final.

**Branches:**

1. `fase-8-nevoa` sai de `especificacao-novas-brincadeiras`, atualizada com `origin/main`.
2. `fase-9-cesta` sai de `fase-8-nevoa`, `fase-10-sons-no-ar` sai de `fase-9-cesta` e `fase-11-minha-vez` sai de `fase-10-sons-no-ar`.
3. Os quatro PRs têm a `main` como destino. O número da fase não é o número do PR. No texto de cada um, liste os quatro com o link: "Fase 8 (PR tal), fase 9 (PR tal)…", nessa ordem de merge, e peça **merge commit**, não squash, porque uma branch sai da outra.
4. Se a `main` avançar durante o trabalho, traga-a com merge para a branch atual e rode tudo de novo. Em conflito, preserve os dois comportamentos.

### 3. Leia antes de começar

1. `CLAUDE.md` e `DESIGN.md`.
2. `docs/superpowers/specs/2026-12-26-novas-brincadeiras.md`: **as regras comuns às quatro.**
3. As quatro especificações, na mesma pasta: `2026-12-26-nevoa.md`, `2026-12-26-cesta.md`, `2026-12-26-sons-no-ar.md` e `2026-12-26-minha-vez-sua-vez.md`.
4. `docs/superpowers/specs/2026-12-26-espelho-magico.md`: privacidade, câmera, pausa e controles do adulto.
5. `docs/estudos/2026-12-26-jogos-de-camera-e-novas-fases.md`. Leia com senso crítico: separe evidência de opinião e amostra pequena de prova. Nenhum texto do jogo ou do site pode prometer efeito terapêutico.
6. `.claude/skills/acessibilidade-sensorial-infantil/SKILL.md`: a lista que você aplica em cada fase.
7. `docs/HANDOFF.md`, `index.html`, `src/` e `tests/`.

Quando dois textos divergirem nas regras do jogo: a especificação da brincadeira vale mais que as regras comuns, que valem mais que a especificação geral. Sobre autonomia, verificação e publicação, vale este prompt.

O plano e as especificações estão prontos. Não refaça o início de projeto. Para cada fase, escreva um plano curto em `docs/superpowers/plans/` e comece.

### 4. Prévia de cada fase: imagens antes do código da tela

Cada especificação lista as **cenas da prévia**, na seção "Visual". Não existe imagem de referência no repositório: recrie as cenas a partir das descrições. Elas são o seu alvo de layout, para comparar com o jogo pronto.

**Bloco de estilo. Repita no começo de cada pedido de imagem:**

> Ilustração infantil 2D original para um jogo calmo. Figuras em estilo adesivo: contorno marrom #4c302f uniforme e arredondado, com uma borda externa creme #fff9eb em volta de toda a figura. Volumes simples, degradês suaves, um brilho claro no alto à esquerda. Olhos redondos e tranquilos em marrom-escuro com reflexo branco, sorriso pequeno, bochecha rosada. Pose serena, expressão gentil. Mesma família visual de uma lontrinha de desenho com lenço turquesa. Sem texto, sem números, sem dentes, sem olhos arregalados, sem cara de susto, sem personagem conhecido de filme ou marca.

- O "espelho" das cenas mostra um quarto e pessoas **desenhadas**, nunca uma pessoa real nem algo que pareça foto. Os botões do adulto ficam onde estão hoje: pausa e fechar no alto à esquerda, som e engrenagem no alto à direita, repetir e avançar embaixo à direita. Em Sons no ar, repetir e avançar não aparecem.
- Use as capturas `docs/previas/olhar.jpg` e `docs/previas/jardim.jpg` como referência de estilo.
- Guarde em `docs/previas/nevoa/`, `cesta/`, `sons-no-ar/` e `minha-vez/`, em JPG de até 250 KB.
- Abra cada imagem e olhe. Refaça se houver texto, membro a mais, expressão assustadora, rosto tapado ou estilo diferente. No máximo três tentativas por imagem.
- Se a ferramenta de imagem não estiver disponível, monte as cenas com os próprios desenhos do jogo sobre um quarto desenhado em SVG e registre como premissa.

**No jogo, nada disso entra como imagem.** Bichinhos, concha, cestas, caracol, flor-do-mar e barquinho são desenhados em Canvas, no jeito de `src/game/otter.ts`, em arquivos próprios. O peixe, a estrela e a lontrinha já existem: reaproveite.

### 5. Construção

Teste antes do código, em cada passo. Commits pequenos, em português, sem rodapé e sem menção a agente, porque o repositório é público.

**Fase 8 · base e Névoa**

1. **Contrato comum**, primeiro e em commit próprio, sem mudar comportamento: `src/main.ts` e `src/game/scene.ts` deixam de perguntar qual é a brincadeira em cada ponto. Todos os testes atuais passam sem alteração.
2. **Som:** acrescente os sons da tabela das regras comuns, com uma voz por vez e troca sem estalo. `pop()` e o teste dele ficam como estão.
3. **Regras compartilhadas:** lugar na tela, mão já em cima, mão perdida e leitura velha, com as dez janelas nos testes. No jogo, leia a posição dos controles na própria página, sem número copiado. No Vitest, que não tem página, use medidas fixas dos controles; o Playwright confere as reais.
4. **Fim da rodada** e botão **Brincar de novo** nas brincadeiras existentes.
5. **Entrada** pronta para sete cartões: duas fileiras com espaço, fileira que desliza em janela pequena. Paleta **Brisa**.
6. **Névoa:** regras, desenho, prévia no espelho, cartão e testes.

**Fase 9 · Cesta**, **fase 10 · Sons no ar** e **fase 11 · Minha vez, sua vez:** regras, desenho, som, prévia no espelho, cartão e testes de cada uma.

Cuidados já descobertos:

- A névoa grande demais cobria o rosto da criança. As medidas da especificação já corrigem isso.
- Em janela pequena, os botões de baixo e o rótulo **Simulação** disputam espaço com as figuras. A regra de lugar na tela resolve; teste também com o rótulo.
- As paletas mudam a matiz ou quase apagam a cor. Confira estrela e concha nas três.
- `stop()` do som atual corta a nota de uma vez. Nos sons novos, troque de nota com uma saída curta; para silenciar, corte na hora.
- O aviso da lua não ocupa espaço quando está escondido, então a página não informa o tamanho dele. Meça-o uma vez, invisível, antes da partida.
- Os testes atuais procuram botões por partes do nome. Não use "Repetir", "Avançar" ou "Pausar" no nome de controles novos.
- O site roda numa subpasta. Um caminho escrito à mão como `/arte/...` dentro do TypeScript quebra lá.

### 6. Verificações: todas precisam passar em cada fase

No PowerShell, na pasta do jogo:

```powershell
$env:CHROMIUM_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
npm ci
npm run typecheck
npm test
npm run test:e2e
```

O Playwright usa a porta 4175. Se ela estiver ocupada por algo que você não abriu, espere até 15 minutos. Depois disso, rode em outra porta com um ajuste temporário na configuração e nos testes, sem commit.

- [ ] Tipos, Vitest, build e Playwright passam por inteiro, sem teste pulado.
- [ ] Os testes que já existiam continuam valendo. Só muda a conferência de sobreposição da entrada, para olhar os cartões visíveis.
- [ ] Todo item de "Aceite comum" e de "Aceite próprio" da fase tem um teste ou uma evidência com nome.
- [ ] Em `?simulado`, a brincadeira vai do início ao fim sem pedir câmera. Repetido com movimento reduzido, ritmo lento, as três paletas e só com teclado nos controles.
- [ ] Rede: com o vídeo sintético do navegador passando pelo rastreio real, a partida abre e roda mais de 60 segundos com **zero** requisições, inclusive do worker. Esse vídeo não tem mão, então a brincadeira fica esperando, e isso é o certo.
- [ ] Câmera no fim: com o vídeo sintético e um rastreio falso, só do teste, que envia pontos de mão, a rodada chega à despedida e a câmera desliga.
- [ ] Capturas da partida em 1440 × 900, 1280 × 720, 768 × 1024, 375 × 812, 812 × 375 e 320 × 568, sem corte e sem sobreposição. Abra e olhe cada uma, ao lado das cenas da seção 4. Para conferir o rosto livre, monte o jogo por cima da criança desenhada, porque a simulação não mostra vídeo.
- [ ] Capturas da entrada e da tela **Até logo!** nas janelas pedidas nas regras comuns. Os sete cartões só são exigidos na fase 11.
- [ ] Contraste do texto de pelo menos 4,5 para 1, alvos de pelo menos 44 px e foco visível. Nada pisca.
- [ ] Lista de `acessibilidade-sensorial-infantil` item por item, com passou, falhou ou pendente. O que depende de câmera, som ou criança reais fica **pendente**, nunca "passou".
- [ ] Acabamento visual contra o `DESIGN.md`. A Impeccable, citada no `CLAUDE.md`, está dispensada nesta entrega se não estiver disponível aí.
- [ ] Revisão do código por outro agente. Se não houver, faça uma passagem separada e diga que foi autorrevisão.
- [ ] Nenhum segredo, IP, e-mail ou imagem de pessoa real no diff inteiro.

Depois da fase 11, rode tudo mais uma vez na última branch e jogue as sete brincadeiras em sequência, trocando pela pausa.

### 7. Documentos e PR, em cada fase

1. `docs/testes/fase-N.md`: roteiro curto para eu testar na minha câmera, com os pontos que a especificação pede.
2. `docs/HANDOFF.md`, `README.md` e, se mudou o visual, `DESIGN.md`: o que mudou, resultados reais, premissas e pendências.
3. Envie a branch e abra o PR para a `main`. **Não faça merge.** O PR da fase 8 também leva os documentos de especificação.

### 8. Publicação, com os meus scripts

Só depois das quatro fases. Os scripts ficam neste computador, em `D:\projetos-pessoal\jogos-dellanio\.scripts\`. Use como estão. Eles precisam do Git Bash, não do WSL.

1. No jogo: branch `fase-11-minha-vez`, árvore limpa, tudo commitado e `npm ci` feito. O importador compila o que estiver na pasta.
2. **Não publique menos do que já está no ar.** O último commit do site que toca `espelho-magico/` traz entre parênteses o commit do jogo publicado. Ele precisa ser ancestral da sua branch (`git merge-base --is-ancestor <commit> HEAD`). `origin/main` também. Se algum não for, traga-o com merge e repita a seção 6. Se o commit publicado não existir no repositório do jogo, não publique e relate.
3. No site: `main`, limpo, atualizado com `git pull --ff-only`, e `git log origin/main..main` sem listar nada. O script publica todos os jogos a partir do último commit. Se houver mudança ou commit que não é seu, não publique e relate.
4. Importe o jogo. Se você trabalhou em uma cópia separada, passe o caminho dela depois do nome do script:

   ```powershell
   Set-Location D:\projetos-pessoal\jogos-dellanio
   & 'C:\Program Files\Git\bin\bash.exe' .scripts/importar-espelho-magico.sh
   ```

   Se ele reclamar do `index.html`, corrija o jogo, não o script.
5. Atualize o cartão `espelho-magico` em `assets/js/games.js`, citando as sete brincadeiras em linguagem simples e mantendo que o vídeo não sai do navegador. Atualize também o trecho do README e troque `assets/img/espelho-magico.webp` por uma captura nova da entrada, em 800 × 450.
6. Teste o site localmente, na subpasta: abra `espelho-magico/?simulado` e jogue as sete, sem erro no console e sem arquivo faltando.
7. Confira o diff. Só podem mudar `espelho-magico/`, o cartão, a imagem e o README. Faça o commit na `main` do site, no padrão dos anteriores, com o commit do jogo entre parênteses.
8. Publique:

   ```powershell
   & 'C:\Program Files\Git\bin\bash.exe' .scripts/deploy.sh
   ```

9. Confira no ar, com o navegador:
   - https://games.dellanio.com/espelho-magico/?simulado abre com os sete cartões, e as quatro novas vão até o fim;
   - com vídeo sintético, mais de 60 segundos de uma brincadeira nova sem requisição, inclusive do worker. A medição da Cloudflare aparecer bloqueada pela política da página é esperado;
   - a vitrine e os outros jogos (`/`, `/redwater/`, `/last-chance-earth/` e `/terra-brasilis/`) continuam abrindo.
10. Se o `deploy.sh` parar com erro, descubra qual versão está no ar comparando o nome do arquivo `assets/index-….js` da página com o que você importou. Se for a **anterior**, não use o rollback. Se for a **nova** e algo falhou na conferência, volte na hora com o comando abaixo e confirme que voltou. Nos dois casos, desfaça o seu commit no site com `git revert`, sem publicar de novo, envie a `main` do site ao GitHub para não travar a próxima tentativa, e relate:

    ```powershell
    & 'C:\Program Files\Git\bin\bash.exe' .scripts/deploy.sh --rollback
    ```

11. Deu certo: envie a `main` do site ao GitHub.

### 9. Encerramento

Apague os seus arquivos temporários, remova as cópias que você criou e feche os servidores que você abriu. Termine com um relatório curto:

- o link no ar e os links dos quatro PRs, na ordem de merge;
- o que foi verificado, com números reais;
- premissas que você adotou;
- o que ficou pendente. O meu teste na câmera sempre fica, um por brincadeira: só o meu "Funcionou bem" encerra cada fase.
