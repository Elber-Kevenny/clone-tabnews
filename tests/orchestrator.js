import retry from "async-retry";
import database from "infra/database";
import migrator from "models/migrator";

const waitForAllServices = async () => {
  await waitForWebServer();

  async function waitForWebServer() {
    return retry(fetchStatusPage, {
      retries: 100,
      maxTimeout: 1000,
    });
  }

  async function fetchStatusPage() {
    const response = await fetch("http://localhost:3000/api/v1/status");
    if (response.status !== 200) {
      throw new Error();
    }
  }
};

const clearDatabase = async () => {
  await database.query("drop schema public cascade; create schema public");
};
const runMigrations = async () => {
  await migrator.runPendingMigrations();
};

export default {
  waitForAllServices,
  clearDatabase,
  runMigrations,
};
