# Sessão na nuvem: Espelho Mágico

Condição para o /goal (uma linha):

> Fase 1 (Bolhas) do Espelho Mágico com PR aberto para a main, testes verdes, roteiro em docs/testes/fase-1.md e o Dellanio avisado para testar na câmera dele.

---

## Prompt (cole como primeira mensagem)

Você vai iniciar o projeto **Espelho Mágico** (pasta e repositório `game-espelho-magico`, nome provisório): um jogo no navegador em que uma criança autista interage com a própria mão pela câmera do computador, com um adulto junto. Fale comigo em português, com respostas curtas e o resultado primeiro.

### 1. Antes de tudo: iniciar-projeto

1. Rode a skill `iniciar-projeto` (cópia em `.claude/skills/iniciar-projeto`). Ela traz o meu padrão e manda ler o Second Brain.
2. Second Brain: clone `https://github.com/dellanio/second-brain` (privado) fora do repositório do jogo e leia, em `60-Factory-Standards/Claude-Code/`:
   - `Padrão Claude Code — Início de Projeto`;
   - `Padrão Claude Code — Trabalho Limpo e Economia de Cota`;
   - `Padrão Claude Code — Jogos`;
   - `Padrão Claude Code — Design de Interfaces e Sistemas`.

   Se o clone falhar, diga isso e siga com o resumo da seção 6.
3. Entregue o plano com os 11 campos da skill:
   1. projeto;
   2. fora do escopo;
   3. fases com critério de aceite;
   4. visual;
   5. skills por fase;
   6. assets e custo;
   7. segurança e publicação;
   8. temporários;
   9. subagentes;
   10. até três perguntas com a sua recomendação;
   11. notas usadas, como `[[Nome da Nota]]`.

   Marque **[proposta]** no que for sugestão sua.
4. Depois siga a ordem do superpowers: brainstorming, especificação em `docs/superpowers/specs/`, plano em `docs/superpowers/plans/` e testes antes do código em cada passo. Se o superpowers não estiver instalado, siga essa ordem à mão.

### 2. O que já está no repositório

A `main` traz o rastreio das mãos do Air Battery, outro jogo meu que funcionou bem na câmera real:
- Vite 8, TypeScript, Vitest e Node 24;
- a câmera (`src/camera`);
- o Hand Landmarker do `@mediapipe/tasks-vision`, rodando num Web Worker (`src/tracking`), com a suavização e a identificação de cada mão;
- o controle de quadros por segundo (`src/core`);
- a mão falsa para testes (`src/dev/fakeHand.ts`) e as ligações dos dedos para desenhar a mão (`src/scene/bones.ts`);
- os testes do rastreio, em `tests/unit`;
- `npm run ativos`, que copia o motor do MediaPipe de `node_modules` e baixa o modelo da mão de `storage.googleapis.com`.

Ficaram de fora, porque eram presos à bateria:
- a tela;
- o motor de som, que tocava gravações;
- o modo `?simulado`;
- a configuração do Playwright.

A fase 1 cria os seus. O servidor de desenvolvimento usa a porta 5175.

O Air Battery não está no GitHub. Tudo dele que serve aqui já está na `main`. Leia o código antes de propor.

Se a rede da nuvem bloquear o download do modelo, pare e me avise. Não troque de modelo e não finja que funcionou.

### 3. O estudo já feito (26/12/2026)

- **Referência mais conhecida: Pictogram Room**, da Fundação Orange com a Universidade de Valência, feito para Kinect.
  - A criança se vê na tela como num espelho, com desenhos sobre o corpo.
  - Os jogos trabalham três coisas: perceber o próprio corpo, imitar posições e olhar para onde um personagem aponta.
  - Um estudo de 2025 na Scientific Reports, com 27 sessões na escola, viu melhora em conhecimento do corpo, imitação e atenção compartilhada.
  - As amostras são pequenas: é indício, não prova.
  - Fontes: [2025](https://link.springer.com/article/10.1038/s41598-025-19085-5), [artigo original de 2012](https://scitepress.org/PublishedPapers/2012/38442/pdf/index.html), [IMFAR 2016](https://imfar.confex.com/imfar/2016/webprogram/Paper23139.html).
- **Tipo mais simples e mais usado: causa e efeito.** A mão toca e algo acontece. É o que costuma vir primeiro.
- **Som:** entre 50% e 70% das pessoas autistas passam por fases de menor tolerância a som ([DIS 2025](https://discovery.ucl.ac.uk/id/eprint/10209363/1/dis25f-sub7058-cam-i15.pdf)). O som precisa ser opcional e ajustável.
- **Kinect na reabilitação infantil:** é a tecnologia mais estudada, mas as conclusões são limitadas ([revisão de 2022](https://www.frontiersin.org/articles/10.3389/fped.2022.775356/full)).

Proposta de jogo **[proposta]**, com três modos, entregues um por vez:
1. **Bolhas:** a criança toca bolhas com a mão e elas estouram com um som suave.
2. **Imitar:** um bichinho mostra um gesto em desenho, como mão para cima ou acenar, e a criança copia.
3. **Olhar junto:** o bichinho aponta e algo aparece no lugar apontado.

Depois dos modos vêm o **painel do adulto** (volume, cores, velocidade e duração da sessão com aviso de fim) e o **acabamento**.

### 4. Regras do jogo para esse público

- Sem derrota, sem cronômetro e sem pontos.
- Tudo previsível, com começo e fim claros.
- Qualquer parte da mão conta, aberta ou fechada. A criança não precisa acertar um gesto.
- Cores calmas e nada piscando mais de três vezes por segundo.
- Som baixo de início, com volume ajustável e um botão de silêncio. Nenhum estouro alto.
- Desenhos no lugar de texto. O texto existe só para o adulto.
- Nenhuma promessa de tratamento. Na tela e no README, é um jogo.
- Privacidade:
  - o vídeo da criança não sai do navegador e nada é gravado;
  - sem microfone, sem conta, sem coleta de uso e sem chamadas de rede enquanto se joga;
  - o modelo da mão é servido pelo próprio jogo.

### 5. Como trabalhar comigo

- **Uma fase por vez.** Cada fase acaba com o meu teste na minha câmera. Só "Funcionou bem" libera a próxima.
- **Espere o meu OK em quatro pontos:**
  1. o plano e as perguntas;
  2. a especificação;
  3. a prévia visual, antes de qualquer código de tela;
  4. o teste de cada fase.
- **Git:**
  - uma branch por fase (a primeira é `fase-1-bolhas`), com commits e push nela e um PR para a `main`;
  - nunca faça commit direto na `main` e nunca faça merge;
  - `.gitignore` antes de qualquer arquivo novo.
- **Toda fase entrega:**
  - os testes do Vitest;
  - um teste do Playwright com a mão simulada;
  - uma revisão por um subagente que não escreveu o código;
  - o roteiro `docs/testes/fase-N.md`;
  - o estado em `docs/HANDOFF.md`.
- **O roteiro de teste** traz os comandos para eu testar no meu computador: `git fetch origin`, `git switch <branch>`, `npm ci`, `npm run dev` e o endereço local.
- **Visual:**
  - a `ui-ux-pro-max` (cópia em `.claude/skills/`) cria a identidade, com a consulta em inglês e `python3` no Linux;
  - a Impeccable revisa no acabamento. Se ela não estiver disponível na nuvem, avise, e essa revisão fica para o meu computador.
- **Sons:** comece por sons gerados no Web Audio **[proposta]**, que dispensam arquivos e licença.
  - O Freesound CC0 só entra se for preciso. A chave vem apenas da variável `FREESOUND_API_KEY`, que eu configuro no ambiente da nuvem.
  - Nunca peça chave no chat.
  - ElevenLabs ou qualquer serviço pago, só com o meu OK.

### 6. Resumo dos meus padrões (vale se o Second Brain não abrir)

- **Temporários:** ficam fora do repositório. Apague o que criar e pare o que abrir.
- **Segredos:** nunca em arquivo, log, nota ou chat.
- **Subagentes:**
  - recebem a leitura larga e a revisão sem viés, num modelo mais barato para ler;
  - quem fez não dá a nota;
  - dois agentes nunca editam o mesmo arquivo.
- **O jogo é 2D:** o Zero Greybox e as skills `threejs-*` não se aplicam.
- **Second Brain:** só leitura. Cite as notas como `[[Nome]]` e não grave nada nele.
- **Repositório:** nasce e fica privado. Só abre com o meu OK, depois de passar no `repoguard-vps`, que roda no meu computador.
- **Pagamentos e publicação:** gasto, publicação, DNS e loja, sempre pergunte antes.

### 7. Perguntas que eu ainda não respondi

Faça só estas, com a sua recomendação:
1. **Para quem:** idade da criança, se ela lê e se é sensível a som ou gosta de som e luz. Premissa: 4 a 8 anos, não lê, som baixo.
2. **Nome:** Espelho Mágico serve?
3. **Público ou privado no futuro.** Premissa: privado.
