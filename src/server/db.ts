import { drizzle } from 'drizzle-orm/d1';
import * as schema from '../db/schema';

/** Client Drizzle sur la base D1 du Worker (binding DB). */
export function getDb(env: Env) {
  return drizzle(env.DB, { schema });
}

export type Db = ReturnType<typeof getDb>;
