import { runner } from "node-pg-migrate";
import { resolve } from "node:path";
import database from "infra/database";

const migrationsConfig = {
  dir: resolve(process.cwd(), "infra", "migrations"),
  direction: "up",
  dryrun: true,
  verbose: true,
  migrationsTable: "pgmigrations",
};

async function listPendingMigrations() {
  let dbClient;

  try {
    dbClient = await database.getNewClient();

    const pendingMigrations = await runner({
      ...migrationsConfig,
      dbClient,
    });
    return pendingMigrations;
  } finally {
    await dbClient?.end();
  }
}

async function runPendingMigrations() {
  let dbClient;

  try {
    dbClient = await database.getNewClient();

    const migratedMigrations = await runner({
      ...migrationsConfig,
      dbClient,
      dryrun: false,
    });
    return migratedMigrations;
  } finally {
    await dbClient?.end();
  }
}

const migrator = {
  listPendingMigrations,
  runPendingMigrations,
};
export default migrator;
