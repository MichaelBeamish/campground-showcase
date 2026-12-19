import { defineConfig } from 'vitest/config'

// Separate from vite.config.ts on purpose: tests run in plain Node, without the Cloudflare runtime.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['{src,worker,campground,shared}/**/*.test.ts'],
  },
})
