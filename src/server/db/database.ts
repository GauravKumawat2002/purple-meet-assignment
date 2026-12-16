import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as authTables from "./auth.schema";
import * as platformTables from "./platform.schema";

export const databaseSchema = { ...authTables, ...platformTables };
export type Database = NodePgDatabase<typeof databaseSchema>;

/** Creates a bounded PostgreSQL pool for one server instance or an isolated test. */
export function openDatabase(connectionString: string) {
  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
    statement_timeout: 8_000,
    idle_in_transaction_session_timeout: 8_000,
    application_name: "purple-meet",
  });
  pool.on("error", () => console.error("[database] An idle database connection was closed."));
  return { pool, db: drizzle({ client: pool, schema: databaseSchema }) };
}
