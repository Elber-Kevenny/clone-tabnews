import database from "infra/database";
import orchestrator from "tests/orchestrator";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await database.query("drop schema public cascade; create schema public");
});
describe("Delete to /api/v1/migrations", () => {
  test("Delete test /api/v1/migrations should return status 405", async () => {
    const response = await fetch("http://localhost:3000/api/v1/migrations", {
      method: "DELETE",
    });

    const responseBody = await response.json();

    expect(response.status).toBe(405);
    expect(process.env.POSTGRES_HOST).toEqual("localhost");
    expect(responseBody).toEqual({
      name: "MethodNotAllowedError",
      message: "Método não permitido para este Endpoint.",
      action: "Verifique se o método HTTP enviado é válido para este endpoint",
      status_code: 405,
    });
  });
});
