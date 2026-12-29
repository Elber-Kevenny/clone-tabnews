import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator";
import database from "infra/database";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runMigrations();
});

describe("POST to /api/v1/users", () => {
  describe("Anonymous user", () => {
    test("With unique and valid data", async () => {
      const response1 = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "elber",
          email: "Emailduplicado@gmail.com",
          password: "123dev",
        }),
      });

      const user = await database.query("SELECT * FROM users;");
      console.log(user.rows);

      expect(response1.status).toBe(201);
      const responseBody1 = await response1.json();

      expect(responseBody1).toEqual({
        id: responseBody1.id,
        username: "elber",
        email: "emailduplicado@gmail.com",
        password: "123dev",
        created_at: responseBody1.created_at,
        updated_at: responseBody1.updated_at,
      });
      expect(uuidVersion(responseBody1.id)).toBe(4);
      expect(Date.parse(responseBody1.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody1.updated_at)).not.toBeNaN();
    });
    test("With duplicated email", async () => {
      const response2 = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "duplicado",
          email: "emailduplicado@gmail.com",
          password: "123dev",
        }),
      });

      const responseBody2 = await response2.json();
      const user = await database.query("SELECT * FROM users;");
      console.log(user.rows);

      expect(response2.status).toBe(400);
      expect(responseBody2).toEqual({
        name: "ValidationError",
        message: "O email informado já está sendo utilizado",
        action: "Email já utilizado, insira um email diferente",
        status_code: 400,
      });
    });
    test("With duplicated Username", async () => {
      const response3 = await fetch("http://localhost:3000/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "elber",
          email: "devforDev@gmail.com",
          password: "123dev",
        }),
      });

      const responseBody3 = await response3.json();
      const user = await database.query("SELECT * FROM users;");
      console.log(user.rows);

      expect(response3.status).toBe(400);
      expect(responseBody3).toEqual({
        name: "ValidationError",
        message: "Nome de usuário inválido",
        action: "Username inválido",
        status_code: 400,
      });
    });
  });
});
