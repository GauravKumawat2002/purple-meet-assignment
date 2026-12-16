/** Finds a PostgreSQL error code through a Drizzle error's cause chain. */
export function isPostgresError(error: unknown, code: string): boolean {
  if (!(error instanceof Error)) return false;
  return ("code" in error && error.code === code) || (error.cause instanceof Error && error.cause !== error && isPostgresError(error.cause, code));
}
