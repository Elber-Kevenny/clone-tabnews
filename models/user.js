import database from "infra/database";
import { ValidationError } from "infra/erros";

async function create(userInputValue) {
  const email = normalizedUser(userInputValue.email);
  const name = normalizedUser(userInputValue.username);
  await validateEmail(email);
  await validateUsername(name);
  const newUser = await runInsertQuery(userInputValue);
  return newUser;

  async function validateEmail(userEmail) {
    const result = await database.query({
      text: "SELECT email from users WHERE email = $1;",
      values: [userEmail],
    });
    if (result.rowCount > 0) {
      throw new ValidationError({
        message: "O email informado já está sendo utilizado",
        action: "Email já utilizado, insira um email diferente",
      });
    }
  }
  async function validateUsername(userName) {
    const result = await database.query({
      text: "SELECT username from users WHERE username = $1;",
      values: [userName],
    });
    if (result.rowCount > 0) {
      throw new ValidationError({
        message: "Nome de usuário inválido",
        action: "Username inválido",
      });
    }
  }
  async function runInsertQuery(userInputValue) {
    const result = await database.query({
      text: "INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING * ;",
      values: [name, email, userInputValue.password],
    });
    return result.rows[0];
  }
}

function normalizedUser(toLower) {
  if (toLower) {
    return toLower.trim().toLowerCase();
  } else {
    return;
  }
}

export default {
  create,
};
