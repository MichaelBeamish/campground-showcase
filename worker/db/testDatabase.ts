import { PGlite } from '@electric-sql/pglite'
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import type { Database } from './connect'

/** A real Postgres running inside the test, with the same migrations as the live database. */
export async function openTestDatabase(): Promise<Database> {
  const db = drizzle(new PGlite({ extensions: { btree_gist } }), { casing: 'snake_case' })
  await migrate(db, { migrationsFolder: 'drizzle' })
  return db
}
