import { env } from 'cloudflare:workers'
import { drizzle } from 'drizzle-orm/d1'

import * as schema from '#/db/schema'

export function createDb() {
  return drizzle(env.DB, { schema })
}

export type Database = ReturnType<typeof createDb>
