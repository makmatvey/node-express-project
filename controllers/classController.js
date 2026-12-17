const path = require("path");

const {
  getAllClasses,
  getClassById,
  addClass,
  deleteClass,
  updateClass,
  getSortedClasses,
  searchClasses,
} = require("../data/classes/classes");

function getClassesPage(request, response) {
  response.sendFile(path.join(__dirname, "..", "public", "html", "class.html"));
}

function getClassesJSON(request, response) {
  const items = getAllClasses();

  response.json({
    count: items.length,
    items: items,
  });
}

function getClassByIdHandler(request, response) {
  const id = request.params.id;

  const schoolClass = getClassById(id);

  if (!schoolClass) {
    response.status(404).json({
      ok: false,
      error: "Класс с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    item: schoolClass,
  });
}

function updateClassHandler(request, response) {
  const id = request.params.id;
  const body = request.body;

  const schoolClass = updateClass(id, body);

  if (!schoolClass) {
    response.status(404).json({
      ok: false,
      error: "Класс с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Класс с ID ${id} успешно обновлён`,
    item: schoolClass,
  });
}

function deleteClassHandler(request, response) {
  const id = request.params.id;

  const schoolClass = deleteClass(id);

  if (!schoolClass) {
    response.status(404).json({
      ok: false,
      error: "Класс с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Класс с ID ${id} успешно удалён`,
  });
}

function getSortedClassesHandler(request, response) {
  const items = getSortedClasses(
    request.query.sortBy,
    request.query.order,
    request.query.limit,
  );

  response.json({
    count: items.length,
    items: items,
  });
}

function searchClassesHandler(request, response) {
  const items = searchClasses(request.query);

  response.json({
    count: items.length,
    items,
  });
}

function createClassHandler(request, response) {
  const body = request.body || {};

  if (
    !body.name ||
    !body.year ||
    !body.teacherId
  ) {
    response.status(400).json({
      ok: false,
      error: "Нужны поля name, year, teacherId",
    });
    return;
  }

  const schoolClass = addClass(body);

  response.status(201).json({
    ok: true,
    message: "Класс создан",
    item: schoolClass,
  });
}

module.exports = {
  getClassesPage,
  getClassesJSON,
  getClassByIdHandler,
  updateClassHandler,
  deleteClassHandler,
  getSortedClassesHandler,
  searchClassesHandler,
  createClassHandler,
};

