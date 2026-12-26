/** Valores do rastreio herdados do Air Battery, já ajustados na câmera real. Tempos em ms. */
export const CONFIG = {
  /** assumedFov: abertura horizontal típica de câmera de notebook, em graus. Só serve para estimar a distância. */
  camera: { width: 1280, height: 720, frameRate: 60, assumedFov: 68 },
  tracking: {
    /** Largura do quadro enviado ao reconhecimento. Inteiro: de longe a mão é pequena. */
    inputWidth: 1280,
    /** Menor = menos tremor com a mão parada; beta maior = menos atraso com a mão rápida. */
    filter: { minCutoff: 1.2, beta: 0.08, derivativeCutoff: 4 },
    /** Acima desta distância (em tamanhos de mão), não é a mesma mão. */
    maxJump: 2.5,
    forgetAfter: 400,
    /** Mão que some num movimento rápido e volta fora do rumo previsto: ainda é ela se voltar até este tempo e a esta distância, em tamanhos de mão. */
    rescue: { within: 250, jump: 6 },
  },
  /** Quadros por segundo da tela, do preferido ao mínimo, e o atraso das mãos que faz descer um nível. */
  pacing: { levels: [60, 45, 33], slowLatency: 40, window: 1500 },
} as const;
