import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'

/** Any Postgres: Neon in the app, PGlite in tests. */
export type Database = PgDatabase<PgQueryResultHKT>

/** Talks to Neon over HTTP: one request per statement, so there is no connection to keep open. */
export function connect(url: string): Database {
  return drizzle(neon(url), { casing: 'snake_case' })
}
