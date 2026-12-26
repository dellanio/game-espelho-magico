// Executa a pasta dist já compilada. Nenhum pacote ou download é necessário.
import { createServer } from 'node:http';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('../dist/', import.meta.url));
const files = new Map();
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
};

for (const entry of await readdir(folder, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const file = path.join(entry.parentPath, entry.name);
  const url = '/' + path.relative(folder, file).split(path.sep).join('/');
  files.set(url, { type: types[path.extname(file)] || 'application/octet-stream', data: await readFile(file) });
}

const address = '127.0.0.1:5175';
const server = createServer((req, res) => {
  const resource = req.url.split('?')[0];
  const file = files.get(resource === '/' ? '/index.html' : resource);
  if (!file || req.headers.host !== address || !['HEAD', 'GET'].includes(req.method)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {
    'Content-Type': file.type,
    'Content-Length': file.data.length,
    'Permissions-Policy': 'camera=(self), microphone=()',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin',
  });
  res.end(req.method === 'HEAD' ? undefined : file.data);
});
server.on('error', () => {
  console.error('Não foi possível abrir a porta 5175. Feche outra cópia do jogo e tente novamente.');
  process.exitCode = 1;
});
server.listen(5175, '127.0.0.1', () => {
  console.log('Espelho Mágico disponível em http://' + address + '/');
  console.log('Mantenha esta janela aberta. Para desligar o servidor, pressione Ctrl+C.');
});
