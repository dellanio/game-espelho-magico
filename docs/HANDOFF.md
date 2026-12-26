# Espelho Mágico · Entrega de Bolhas

**Estado em 26/12/2026.** Fase 1 implementada e verificada em `fase-1-bolhas`, a partir de `main` em `5fb4283`. A especificação foi aprovada e o responsável liberou o avanço sem novas paradas. O repositório segue público. A publicação do jogo e o merge não fazem parte desta entrega.

## O que já dá para jogar

- Uma bolha por vez sobre o vídeo espelhado. Contato com palma, punho e dedos das duas mãos, inclusive mão fechada.
- Volume inicial de 10%, silêncio imediato, ajuste de alcance e redução de movimento. O painel completo de duração, cores e ritmo fica para a fase 4.
- Captura local e interrupção segura na pausa, saída, troca de aba ou falha. A simulação é explícita em `?simulado`, nos ajustes ou após erro de câmera.
- [Prévia antes da tela](previas/bolhas.jpg), [início implementado](previas/inicio.jpg) e [captura da simulação](previas/simulacao.jpg). Todas as imagens de teste são sintéticas.

## Evidências

| Verificação | Resultado nesta entrega |
| --- | --- |
| Dependências e modelo | `npm ci` e `npm run ativos` passaram em Node 24. O modelo original baixado tem 7.819.105 bytes. |
| Regras, captura, rastreio e som | 22 testes do Vitest passaram. Verificação de tipos e build concluídos. |
| Navegador | 16 testes Playwright passaram em Chromium, com mão simulada e vídeo sintético do navegador passando pelo MediaPipe original. |
| Privacidade | No teste local do comando `npm run dev`, nenhum acesso externo, conexão WebSocket ou requisição durante a partida observada. Abertura, falha, cancelamento e interrupção foram exercitados sem filmar pessoas. |
| Revisão independente | Os cinco pontos da revisão foram conferidos novamente após as correções. Cobrem retorno da mão, processamento travado, rotação durante a abertura, toques curtos e falhas de rede ou visibilidade. |
| Movimento e visual | Capturas e comportamento conferidos em diferentes tamanhos. As cópias de Animate e Review Animations não estavam acessíveis na nuvem. A auditoria Impeccable permanece no computador do responsável. |
| Pacote | Arquivo ZIP extraído e exercitado com Node 24 em Linux, inclusive simulação e mídia sintética, sem acesso externo. O atalho de Windows não foi executado neste ambiente. |

## Entrega no GitHub

A branch `fase-1-bolhas` foi enviada e o [PR #1](https://github.com/dellanio/game-espelho-magico/pull/1) foi aberto para a `main`. A prévia do Codex Cloud é privada. Para testar o jogo a partir do código público, siga o [roteiro da fase](testes/fase-1.md).

## Próximos passos

1. Conferir a câmera física, o conforto do som e o alcance dos movimentos no computador do responsável. O vídeo sintético valida a integração, mas não mede reconhecimento em iluminação real.
2. A próxima fase da [especificação](superpowers/specs/2026-12-26-espelho-magico.md) é Imitar. Nenhum modo posterior entrou no escopo de Bolhas.
