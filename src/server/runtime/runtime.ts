import "server-only";
import { createAuth } from "../auth/auth";
import { openDatabase } from "../db/database";
import { readRuntimeConfig } from "./config";

/** Initializes the PostgreSQL pool and auth handler lazily for server routes. */
function createRuntime() {
  const config = readRuntimeConfig();
  const { db } = openDatabase(config.DATABASE_URL);
  return { config, db, auth: createAuth(config, db) };
}

const runtimeState = globalThis as typeof globalThis & { creatorsRuntime?: ReturnType<typeof createRuntime> };

/** Reuses the server-instance runtime across requests and development reloads. */
export function getRuntime() {
  return runtimeState.creatorsRuntime ??= createRuntime();
}
