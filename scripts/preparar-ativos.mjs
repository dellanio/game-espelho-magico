// Copia o WASM do MediaPipe e baixa o modelo das mãos para public/, para o app funcionar sem internet.
import { access, copyFile, mkdir, rename, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const target = path.join(root, 'public', 'mediapipe');
const wasm = path.join(root, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

await mkdir(target, { recursive: true });
for (const file of ['vision_wasm_module_internal.js', 'vision_wasm_module_internal.wasm']) {
  await copyFile(path.join(wasm, file), path.join(target, file));
}

const model = path.join(target, 'hand_landmarker.task');
const exists = await access(model).then(() => true, () => false);
if (!exists) {
  console.log('Baixando o modelo de reconhecimento das mãos (Google)...');
  const response = await fetch(MODEL_URL).catch((error) => {
    throw new Error(`Sem acesso ao modelo das mãos. Verifique a internet e rode de novo. (${error.message})`);
  });
  if (!response.ok) throw new Error(`O modelo das mãos não pôde ser baixado (HTTP ${response.status}).`);
  const data = Buffer.from(await response.arrayBuffer());
  await writeFile(`${model}.parcial`, data);
  await rename(`${model}.parcial`, model);
  console.log(`Modelo salvo (${(data.length / 1e6).toFixed(1)} MB).`);
}

// Os avisos de redistribuição acompanham a versão local e o pacote de produção.
const licenses = path.join(target, 'licencas');
await mkdir(licenses, { recursive: true });
for (const [source, name] of [
  ['@fontsource-variable/fredoka/LICENSE', 'fredoka.txt'],
  ['@fontsource-variable/nunito/LICENSE', 'nunito.txt'],
  ['@mediapipe/tasks-vision/LICENSE', 'mediapipe.txt'],
  ['@mediapipe/tasks-vision/NOTICE', 'mediapipe-avisos.txt'],
]) {
  await copyFile(path.join(root, 'node_modules', source), path.join(licenses, name));
}

await writeFile(
  path.join(licenses, 'alteracao-mediapipe.txt'),
  'Espelho Mágico — a distribuição JavaScript do MediaPipe Tasks Vision 1.5.0 foi modificada para remover a coleta e o envio de métricas. O modelo da mão e o WebAssembly permanecem originais.\n',
);
