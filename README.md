# Espelho Mágico

Jogo no navegador em que a criança brinca com a própria mão, vista pela câmera do computador. Feito para crianças autistas, jogando com um adulto junto.

Ainda em início: esta versão traz só a base de câmera e rastreio das mãos, vinda do Air Battery. As fases do jogo estão descritas em `docs/prompts/nuvem-game-espelho-magico.md`.

## Rodar

Ainda não há tela: ela nasce na fase 1. Depois dela:

```
npm ci
npm run dev
```

Abre em `http://localhost:5175`. A primeira vez baixa o modelo de reconhecimento das mãos (cerca de 8 MB).

## Testar

```
npm test
npm run typecheck
```

## Privacidade

O vídeo da câmera é processado no próprio navegador. Nada é gravado nem enviado.
