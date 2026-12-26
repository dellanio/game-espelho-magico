import { defineConfig } from 'vitest/config';

export default defineConfig({
  envDir: false,
  server: { host: 'localhost', port: 5175 },
  preview: { host: 'localhost', port: 4175 },
  worker: {
    format: 'es',
    plugins: () => {
      let checked = false;
      return [
        {
          name: 'mediapipe-sem-telemetria',
          enforce: 'pre',
          transform(code, id) {
            if (!id.replaceAll('\\', '/').endsWith('/@mediapipe/tasks-vision/vision_bundle.mjs')) return;
            // A versão 1.5.0 instancia um coletor de métricas sem opção pública de desativação.
            // Retire a fábrica do coletor antes da eliminação de código morto pelo compilador.
            const factory = 'function Rh(t,e,r){return new Ih(t,e,r)}';
            if (!code.includes('odml.pa.googleapis.com/v1/log') || code.split(factory).length !== 2) {
              this.error('Revise a privacidade do rastreio antes de atualizar o MediaPipe.');
            }
            checked = true;
            return code.replace(factory, 'function Rh(){return undefined}');
          },
          generateBundle(_, outputs) {
            if (!checked) this.error('A etapa de privacidade do MediaPipe não foi aplicada.');
            for (const item of Object.values(outputs)) {
              if (item.type === 'chunk' && item.code.includes('odml.pa.googleapis.com')) {
                this.error('O envio de métricas precisa estar ausente da distribuição.');
              }
            }
          },
        },
      ];
    },
  },
  build: { target: 'es2023' },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
