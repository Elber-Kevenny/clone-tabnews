import database from "infra/database";
import { NotFoundError, ValidationError } from "infra/erros";

async function findOneByUsername(username) {
  const userFound = await runSelectQuery(username);

  return userFound;

  async function runSelectQuery(username) {
    const result = await database.query({
      text: "SELECT * from users WHERE LOWER(username) = LOWER($1) LIMIT 1;",
      values: [username],
    });
    if (result.rowCount === 0) {
      throw new NotFoundError({
        message: "O username informado nao existe",
        action: "Usuario nao existe",
      });
    }
    return result.rows[0];
  }
}

async function create(userInputValue) {
  await validateEmail(userInputValue.email);
  await validateUsername(userInputValue.username);
  const newUser = await runInsertQuery(userInputValue);
  return newUser;

  async function validateEmail(userEmail) {
    const result = await database.query({
      text: "SELECT email from users WHERE email = LOWER($1);",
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
      text: "SELECT username from users WHERE LOWER(username) = LOWER($1);",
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
      text: "INSERT INTO users (username, email, password) VALUES ($1, LOWER($2), $3) RETURNING * ;",
      values: [
        userInputValue.username,
        userInputValue.email,
        userInputValue.password,
      ],
    });
    return result.rows[0];
  }
}

// function normalizedUser(toLower) {
//   if (toLower) {
//     return toLower.trim().toLowerCase();
//   } else {
//     return;
//   }
// }

export default {
  create,
  findOneByUsername,
};
