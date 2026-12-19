import { defineConfig } from 'drizzle-kit'

// `pnpm db:migrate` reads the linked Neon branch's address from .env.local (which is never committed).
try {
  process.loadEnvFile('.env.local')
} catch {
  // No file, for example in CI: writing migrations with `pnpm db:generate` needs no database.
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './worker/db/schema.ts',
  out: './drizzle',
  casing: 'snake_case',
  // Migrations need the direct connection, not the pooled one the app uses.
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED ?? '' },
})
