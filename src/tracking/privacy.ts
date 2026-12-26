/** Barreira adicional no worker. Só permite os recursos locais conhecidos durante a preparação. */
export function restrictedFetch(
  origin: string,
  base: string,
  load: typeof fetch,
  ready: () => boolean,
): typeof fetch {
  const files = new Set(
    ['hand_landmarker.task', 'vision_wasm_module_internal.wasm', 'vision_wasm_module_internal.js'].map(
      (file) => base + '/' + file,
    ),
  );
  return async (input, options) => {
    const request = new Request(input, options);
    if (
      ready() ||
      request.method !== 'GET' ||
      new URL(request.url).origin !== origin ||
      !files.has(request.url)
    ) {
      throw new Error('O rastreio não permite esta comunicação.');
    }
    return load(request, { redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer' });
  };
}
