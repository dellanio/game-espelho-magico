# Fase 11 · Minha vez, sua vez

**Especificação · 26/12/2026 · Aguarda aprovação do responsável**

Parte das [regras comuns](2026-12-26-novas-brincadeiras.md), que não se repetem aqui.

## 1. A brincadeira

Criança e adulto sentam lado a lado. Uma peça brilha de um lado da tela; quem está daquele lado encosta e ela vai para o barquinho no meio. Depois brilha uma peça do outro lado. Em seis peças, os dois montam o barco juntos e a lontrinha embarca.

**Objetivo.** Os dois constroem a mesma coisa, um de cada vez, e veem de quem é a vez sem ninguém precisar falar.

**Falharia se** a espera parecesse castigo, se tocar fora da vez gerasse aviso ou se virasse disputa.

**Limites honestos**

- O jogo não sabe de quem é cada mão. A vez é do **lado da tela**, não da pessoa.
- O rastreio enxerga até duas mãos. O ideal é uma de cada pessoa. Se aparecerem mais, a peça só espera.
- A evidência sobre brincar em turnos com jogos é pequena e mista. Nenhum texto promete ganho social.

## 2. Do início ao fim

| Peça | Lado | O que é |
| --- | --- | --- |
| 1 | Esquerda | Casco |
| 2 | Direita | Mastro |
| 3 | Esquerda | Vela grande |
| 4 | Direita | Vela pequena |
| 5 | Esquerda | Bandeirinha |
| 6 | Direita | Lontrinha, que sobe a bordo |

Três peças para cada lado. Sempre começa pela esquerda e sempre alterna.

| Momento | O que acontece | `data-phase` |
| --- | --- | --- |
| A vez chega | O brilho sai de um lado e a peça surge no outro, em 0,8 s. | `arriving` |
| Espera | A peça fica parada dentro do brilho, o tempo que for preciso. | `ready` |
| Encaixe | Ao toque, vai até o lugar dela no barco em 0,7 s. Toca o som ao encaixar e espera 0,6 s. | `placing` |
| Despedida | O barco pronto, com a lontrinha a bordo, balança devagar por 5 s. | `farewell` |

`data-cue`: `left` ou `right`, o lado da vez.

**O fim fica visível.** O contorno do barco inteiro aparece desde o começo, bem suave, e cada peça preenche o seu lugar.

**A espera fica visível.** No lado que não está na vez, um círculo vazio e apagado marca onde a próxima peça vai surgir. Ele não se mexe e não conta tempo. Na última peça, não aparece.

## 3. Regras próprias

**Tamanho e lugar**

| Figura | Tamanho | Janela deitada | Janela em pé |
| --- | --- | --- | --- |
| Peças | 22% de `m` | 18% e 82%, altura 60% | 18% e 82%, altura 42% |
| Barco | 36% de `m` | 50%, 62% | 50%, 70% |

- Com **Manter no centro**, as peças vão para 30% e 70%.
- Todas as peças ocupam o mesmo círculo, seja qual for a forma delas. O contato vale no círculo inteiro.
- Se o barco ficar a menos de 16 px de uma peça, ele encolhe até 25%.

**A vez**

1. Só a peça iluminada responde. Encostar no outro lado não faz nada: sem som, sem aviso e sem mudança.
2. Qualquer mão vale, inclusive a da mesma pessoa. A criança pode brincar sozinha, indo de um lado ao outro.
3. Mão que ficou esperando no lugar onde a peça surge segue a regra da mão já em cima: um pequeno movimento basta.
4. A peça sai sozinha para o barco. Ninguém precisa carregar.
5. Sem limite de tempo, sem lembrete e sem repetir o brilho sozinho.
6. Pausar ou girar a tela mantém o barco e a vez. Uma peça a caminho termina de encaixar, sem som.

**Adulto**

- **Repetir** apaga o brilho e o acende de novo do mesmo lado.
- **Avançar** encaixa a peça sozinha e passa a vez.

**Orientação para o adulto.** Na entrada, com este cartão escolhido, uma linha perto de **Jogar**: "Uma mão de cada pessoa, uma de cada lado." Ela não toma o lugar do aviso de privacidade. Na janela pequena em que não couber, aparece na tela de pausa.

## 4. Visual

| Figura | Descrição |
| --- | --- |
| Barquinho | Casco baixo e arredondado de madeira clara, mastro grosso, vela grande creme com uma estrela, vela pequena turquesa e bandeirinha amarela. Sem ponta fina. |
| Lontrinha | A que já existe, sentada no barco e acenando ao chegar. |
| Brilho | Anel creme e dourado, largo e macio, em volta da peça. Fica aceso, sem pulsar. |
| Lugar da próxima | Círculo fino e tracejado, com um quarto da força do brilho. |

O brilho muda de lado em um só movimento de opacidade: apaga de um lado enquanto acende do outro. Com movimento reduzido, o barco da despedida fica parado.

**Cenas da prévia**

1. **Vez da esquerda**, 1280 × 720: criança e adulto desenhados, lado a lado, com os rostos livres. O contorno do barco no meio, o casco brilhando à esquerda, o círculo vazio à direita.
2. **Quase pronto**, 1280 × 720: barco com cinco peças, a lontrinha brilhando à direita e a mão do adulto chegando.
3. **Despedida**, 1280 × 720: o barco completo com a lontrinha a bordo. Sem brilho e sem círculos.
4. **Celular em pé**, 375 × 812: a cena 1.

**No espelho da entrada:** duas mãos, uma de cada lado, tocam uma peça por vez, e o barco cresce. Pose fixa: a mão da esquerda na peça e a outra em repouso.

## 5. Como construir

| Caminho | Vantagem | Custo |
| --- | --- | --- |
| **A vez pelo lado da tela (escolhido)** | Sempre certa, sem identificar ninguém. Funciona com uma pessoa só. | Não garante que cada um jogou a sua vez. O adulto conduz. |
| A vez por mão reconhecida | Alternância de verdade. | O rastreio troca a identidade quando as mãos se cruzam ou somem. Daria erro sem culpa da criança. |
| Os dois juntos na mesma peça | Mais cooperativo. | Exige sincronia e deixa a criança presa à outra mão. |

## 6. Aceite próprio

- **Vitest:** ordem e lado das seis; toque no lado apagado não muda nada; uma pessoa só completa; mão esperando no lugar e pequeno movimento; duas mãos juntas contam uma vez; espera de 10 min; pausa e giro em cada momento; repetir e avançar.
- **Playwright:** montar o barco com o mouse e com o toque, tentando também o lado apagado; ver a despedida.
- **Teste do responsável** (`docs/testes/fase-11.md`): jogar em dupla e sozinho, deixar a mão esperando, conferir se fica claro de quem é a vez sem explicar e se os dois rostos cabem na imagem.
