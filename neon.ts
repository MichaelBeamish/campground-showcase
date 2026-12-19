import { defineConfig } from '@neon/config/v1'

export default defineConfig({
  // Declare your Neon services here
  auth: false,
  // `dev` is the long-lived branch for local work. Any other new branch is a throwaway and expires.
  branch: (branch) =>
    branch.isDefault || branch.exists || branch.name === 'dev' ? {} : { ttl: '7d' },
})
