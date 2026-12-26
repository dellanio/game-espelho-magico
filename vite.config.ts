import { defineConfig } from 'vitest/config';

export default defineConfig({
  envDir: false,
  server: { host: 'localhost', port: 5175, strictPort: true, hmr: false },
  preview: { host: 'localhost', port: 4175 },
  worker: { format: 'es' },
  build: { target: 'es2023' },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
