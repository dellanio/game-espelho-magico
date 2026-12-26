---
name: iniciar-projeto
description: Use ANTES de superpowers:brainstorming e de qualquer outra skill sempre que o Dellanio falar em começar, criar, planejar ou retomar um projeto - "quero criar um app", "vou fazer um programinha", "por onde a gente começa", "novo jogo", "novo sistema", "plano de início" - seja sistema web, site, jogo, app Android, programa ou componente Windows, vídeo, skill ou plugin. Também ao criar repositório ou pasta de projeto e ao preparar um projeto para virar público.
---

# Iniciar Projeto

Esta skill vem primeiro: ela traz o padrão do Dellanio. Depois dela, use `superpowers:brainstorming` ou outra skill de processo se ainda faltar decidir o que construir, já com o padrão em mãos.

O padrão mora no Second Brain, não aqui. Esta skill diz quais notas ler e o que o plano precisa conter. Leia só as notas da tabela: elas já resumem o resto do vault.

## 1. Ache as notas

Vault: `D:/projetos-pessoal/second-brain`.

1. Atualize com um comando só: `git -C D:/projetos-pessoal/second-brain pull --ff-only`. Se falhar ou for negado, diga isso no plano e use a cópia local.
2. Busque com a ferramenta **Grep** (não `grep` no Bash, que é bloqueado fora da pasta da sessão): padrão `^- padrao-claude-code$`, caminho `D:/projetos-pessoal/second-brain`, arquivos `*.md`.
3. Abra as notas com a ferramenta **Read**, todas na mesma rodada.

Escolha pelo fim do nome do arquivo ou pelo título:

| Projeto | Notas |
|---|---|
| Todos | Início de Projeto · Trabalho Limpo |
| Sistema web ou site | + Sistema Web · Design |
| Jogo | + Jogos |
| App Android | + Android · Design |
| Programa ou componente Windows | + Windows · Design |
| Público, agora ou depois | + Segurança e Publicação |

Leia essas notas inteiras. Abra uma nota ligada por elas só quando a etapa atual precisar. Se o projeto já existir, leia antes o `CLAUDE.md`, o `AGENTS.md`, o `DESIGN.md` e o `HANDOFF.md` dele: eles mandam sobre este padrão.

Se a busca não achar nada ou for bloqueada, tente `Read` em `D:/projetos-pessoal/second-brain/60-Factory-Standards/Claude-Code/Padrão Claude Code — Início de Projeto.md`. Se também falhar, avise que está sem o padrão e siga com a seção 3.

## 2. Entregue o plano com estes campos

Todos são obrigatórios. Sem resposta, escreva a premissa.

1. **Projeto**: tipo, público, se será público, pasta.
2. **Fora do escopo** da primeira versão.
3. **Fases**, cada uma com critério de aceite.
4. **Visual**: referências reais, ferramenta que cria, ferramenta que revisa e quando o Dellanio aprova a prévia.
5. **Skills e plugins** por fase, com os que faltam instalar ou copiar e de onde.
6. **Assets e custo**: origem, licença e o que é pago e espera OK.
7. **Segurança e publicação**.
8. **Temporários e limpeza**: onde ficam e quem apaga.
9. **Subagentes**: o que vai para eles, com qual modelo, e o que fica na conversa.
10. **Perguntas**: no máximo três, com a sua recomendação.
11. **Notas usadas**: `[[Nome da Nota]]`.

Marque o que é **[proposta]** na nota como sugestão, não como regra dele.

## 3. Regras que valem sempre

- Prévia visual aprovada vem antes do código da tela.
- `ui-ux-pro-max` cria interface nova; Impeccable revisa a que existe. `DESIGN.md` do projeto manda nas duas.
- Jogo 3D com acabamento: todo objeto visível é `.glb` PBR. Faltou peça, pare e avise.
- `.gitignore` antes do primeiro commit. Segredo nunca entra em arquivo, log ou nota.
- Repositório público: nasce privado, passa na skill `repoguard-vps` com código 0 e só abre com o OK dele. Nada de arquivo, rodapé ou menção de agente.
- Temporário fica no scratchpad da sessão. Pare o que você abriu e apague o que você criou.
- Gasto, publicação, DNS e loja: peça antes.
- Só leia o Second Brain. Para gravar, ele precisa pedir, e a nota vai para `00-Inbox/` por PR.
