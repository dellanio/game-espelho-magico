---
name: acessibilidade-sensorial-infantil
description: Use no Espelho Mágico ao especificar, desenhar, implementar ou revisar uma brincadeira, mudança de som, animação, gesto, controle do adulto ou fluxo de câmera para crianças de 2 a 10 anos.
---

# Acessibilidade sensorial infantil

Ajude a criança a descobrir uma ação de cada vez, no próprio ritmo, com um adulto por perto. Avalie o comportamento do jogo. Não avalie a criança nem infira capacidades pela idade.

## Antes da revisão

1. Leia [as regras do jogo](../../../CLAUDE.md) e a [especificação](../../../docs/superpowers/specs/2026-12-26-espelho-magico.md). Confira a fase atual, o que foi aprovado e as propostas ainda abertas.
2. Identifique a ação da criança, a resposta esperada, o que acontece se ela apenas observar e como o adulto interrompe a sessão.
3. Para uma prévia, avalie apenas o que ela demonstra. Marque som, tempo real, câmera e outros comportamentos sem evidência como **pendentes**. Na implementação, comece com testes e mão simulada. Reserve a câmera real para o responsável.

## O que verificar

| Verificação | Como conferir | Resultado esperado |
| --- | --- | --- |
| Compreensão | Silencie e ignore os textos do adulto. Observe a cena antes de tocar. | O convite é visível e a resposta pode ser entendida só pelo desenho. Nenhuma exigência de fala ou leitura. |
| Liberdade | Espere sem tocar, tire a mão de cena e volte. | Nada cobra resposta, anuncia erro, diminui pontos ou acelera. A observação continua possível. |
| Alcance | Use mão esquerda e direita, aberta e fechada. Toque com palma, punho e dedo. Faça um movimento curto e devagar. | A brincadeira aceita diferentes maneiras de participar. Sem pinça obrigatória, mão dominante ou precisão de um único ponto. |
| Repetição | Mantenha a mão imóvel, toque com duas mãos juntas e interrompa o rastreio durante o contato. | Uma ação gera uma resposta. Sem rajada de efeitos ou ativação por coordenadas antigas. |
| Imagem | Confira fundos claros e escuros e redimensione a janela. Inspecione as transições quadro a quadro em material sintético. | Alvo distinguível, mão visível e controles separados. Sem clarão de tela. Nada pisca mais de três vezes em qualquer intervalo de um segundo. |
| Movimento | Ative a redução de movimento no sistema e repita a cena. | O convite permanece claro sem deslocamentos decorativos. Não há tremor da câmera ou exigência de acompanhar um alvo veloz. |
| Som | Inicie com volume do equipamento baixo. Toque rapidamente, silencie durante um efeito e retome depois de uma pausa. | Entrada e saída suaves, sem soma de efeitos, sustos ou sons acumulados. Silêncio imediato e preservado. |
| Autonomia do adulto | Use só teclado para iniciar, ajustar, pausar e encerrar. Oculte a aba durante a preparação e durante o jogo. Simule permissão tardia e falha do rastreio com vídeo ativo. | Foco visível, nomes acessíveis e saída sempre alcançável. As faixas de vídeo param imediatamente e a câmera não volta sozinha. |
| Privacidade | Verifique permissões, rede, armazenamento e logs com mídia sintética. Teste retomada e falha da GPU com e sem acesso à origem local. | A preparação usa apenas recursos locais. Nenhuma comunicação em partida, microfone, gravação, envio de imagens ou telemetria. Não salvar imagem real ou dados da criança. |

## Conferência por fase

- **Bolhas.** A bolha espera. Palma e punho funcionam. Uma mão sobre o ponto de reaparecimento não provoca novo estouro. Confira a opção de manter a bolha no centro com alcance curto.
- **Imitar.** O adulto pode repetir ou pular. Teste os deslocamentos relativos à mão descritos na especificação, incluindo gesto lento, tremor e interrupção. Aceite aproximações e não rotule um gesto como errado.
- **Olhar junto.** A indicação coincide com o lado da figura. Nada depende de medir o olhar ou tocar.
- **Painel.** A duração começa livre. Verifique o aviso visual de fim, a pausa e a extensão sem exibir contagem regressiva para a criança.
- **Acabamento.** Repita os três modos em silêncio e com movimento reduzido. Verifique que a troca de modo preserva as escolhas.

## Como relatar

Para cada verificação pertinente, informe **passou**, **falhou** ou **pendente**, a evidência, o efeito para quem joga e a correção necessária. Separe leitura do código, teste automático, observação de prévia e teste real. Em caso de falha, reproduza com dados sintéticos e confira a correção com o mesmo cenário.

Privacidade comprometida, câmera que não desliga, som que não silencia, flashes acima do limite ou falta de saída impedem o aceite. Se houver desconforto, o adulto pode encerrar imediatamente. Não peça nova exposição para reproduzir uma falha. O aceite da fase pertence ao responsável.
