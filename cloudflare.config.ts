import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'miscellaneous',
    entrypoint: './worker.js',
    compatibilityDate: '2026-12-22',
    compatibilityFlags: ['nodejs_compat'],
    workersDev: true,
    previewUrls: false,
    assets: { runWorkerFirst: ['/api/*', '/_library/*'] },
    env: {
      ASSETS: bindings.assets(),
      EDITS: bindings.d1({ id: 'a555be9c-3db9-4d65-8378-cf13017db3c4' }),
      GEMINI_API_KEY: bindings.secret()
    }
  }
});
