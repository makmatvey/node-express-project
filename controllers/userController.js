const path = require("path");

const {
  getAllUsers,
  getUserById,
  addUser,
  deleteUser,
  updateUser,
  getSortedUsers,
  searchUsers,
} = require("../data/users/users");

function getUsersPage(request, response) {
  response.sendFile(path.join(__dirname, "..", "public", "html", "login.html"));
}

function getUsersJSON(request, response) {
  const items = getAllUsers();

  response.json({
    count: items.length,
    items: items,
  });
}

function getUserByIdHandler(request, response) {
  const id = request.params.id;

  const user = getUserById(id);

  if (!user) {
    response.status(404).json({
      ok: false,
      error: "Пользователь с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    item: user,
  });
}

function updateUserHandler(request, response) {
  const id = request.params.id;
  const body = request.body;

  const user = updateUser(id, body);

  if (!user) {
    response.status(404).json({
      ok: false,
      error: "Пользователь с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Пользователь с ID ${id} успешно обновлён`,
    item: user,
  });
}

function deleteUserHandler(request, response) {
  const id = request.params.id;

  const user = deleteUser(id);

  if (!user) {
    response.status(404).json({
      ok: false,
      error: "Пользователь с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Пользователь с ID ${id} успешно удалён`,
  });
}

function getSortedUsersHandler(request, response) {
  const items = getSortedUsers(
    request.query.sortBy,
    request.query.order,
    request.query.limit,
  );

  response.json({
    count: items.length,
    items: items,
  });
}

function searchUsersHandler(request, response) {
  const items = searchUsers(request.query);

  response.json({
    count: items.length,
    items,
  });
}

function createUserHandler(request, response) {
  const body = request.body || {};

  if (
    !body.login ||
    !body.fullName ||
    !body.role
  ) {
    response.status(400).json({
      ok: false,
      error: "Нужны поля login, fullName, role",
    });
    return;
  }

  const user = addUser(body);

  response.status(201).json({
    ok: true,
    message: "Пользователь создан",
    item: user,
  });
}

module.exports = {
  getUsersPage,
  getUsersJSON,
  getUserByIdHandler,
  updateUserHandler,
  deleteUserHandler,
  getSortedUsersHandler,
  searchUsersHandler,
  createUserHandler,
};

