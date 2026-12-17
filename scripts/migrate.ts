import { config } from "dotenv";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { openDatabase } from "../src/server/db/database";

/** Applies checked-in PostgreSQL migrations to the explicitly configured database. */
async function main() {
  config({ path: [".env.local", ".env"], quiet: true });
	const databaseUrl = process.env.DATABASE_URL;
	if (!databaseUrl)
		throw new Error("Set DATABASE_URL before running migrations.");
	const { db, pool } = openDatabase(databaseUrl);
	try {
		await migrate(db, { migrationsFolder: "./drizzle" });
		console.info("PostgreSQL migrations are up to date.");
	} finally {
		await pool.end();
	}
}

main().catch((error: unknown) => {
	console.error(
		"Migration failed:",
		error instanceof Error ? error.name : "Unknown error",
	);
	process.exitCode = 1;
});
