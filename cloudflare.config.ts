import { bindings, defineConfig, triggers } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'miscellaneous',
    entrypoint: './worker.js',
    compatibilityDate: '2026-12-22',
    compatibilityFlags: ['nodejs_compat'],
    workersDev: true,
    previewUrls: false,
    observability: {
      enabled: true,
      redactQueryString: true,
      logs: { enabled: true, invocationLogs: false, headSamplingRate: 1 },
      traces: { enabled: true, headSamplingRate: 0.01 }
    },
    assets: { runWorkerFirst: ['/api/*', '/_library/*'] },
    placement: { mode: 'targeted', region: 'gcp:asia-southeast1' },
    triggers: [triggers.scheduled({ schedule: '0 3 * * *' })],
    env: {
      ASSETS: bindings.assets(),
      EDITS: bindings.d1({ id: 'a555be9c-3db9-4d65-8378-cf13017db3c4' }),
      AUDIO: bindings.r2({ name: 'miscellaneous-audio' }),
      GEMINI_API_KEY: bindings.secret(),
      GEMINI_FREE_API_KEY: bindings.secret(),
      GROQ_API_KEY: bindings.secret()
    }
  }
});
