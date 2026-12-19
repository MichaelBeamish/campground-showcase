import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './worker/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'lantern-cove',
    compatibilityDate: '2026-12-16',
    entrypoint,
    // Locally from .env.local; on Cloudflare, a secret stored with the worker.
    env: {
      DATABASE_URL: bindings.secret(),
      // New demo copies per visitor address. One visitor needs one a week; a script could push out everyone else's.
      NEW_DEMO_LIMIT: bindings.rateLimit({ namespace: '1001', simple: { limit: 5, period: 60 } }),
    },
    assets: {
      // Any address that isn't a file gets index.html, so Vue Router can handle it.
      notFoundHandling: 'single-page-application',
      // ...except the API, which always goes to the worker.
      runWorkerFirst: ['/api/*'],
    },
  },
})
