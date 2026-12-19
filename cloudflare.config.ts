import { defineConfig } from 'cf/config'
import * as entrypoint from './worker/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'lantern-cove',
    compatibilityDate: '2026-12-16',
    entrypoint,
    assets: {
      // Any address that isn't a file gets index.html, so Vue Router can handle it.
      notFoundHandling: 'single-page-application',
      // ...except the API, which always goes to the worker.
      runWorkerFirst: ['/api/*'],
    },
  },
})
