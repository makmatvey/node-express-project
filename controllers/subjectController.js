const path = require("path");

const {
  getAllSubjects,
  getSubjectById,
  addSubject,
  deleteSubject,
  updateSubject,
  getSortedSubjects,
  searchSubjects,
} = require("../data/subjects/subjects");

function getSubjectsPage(request, response) {
  response.sendFile(path.join(__dirname, "..", "public", "html", "subjects.html"));
}

function getSubjectsJSON(request, response) {
  const items = getAllSubjects();

  response.json({
    count: items.length,
    items: items,
  });
}

function getSubjectByIdHandler(request, response) {
  const id = request.params.id;

  const subject = getSubjectById(id);

  if (!subject) {
    response.status(404).json({
      ok: false,
      error: "Предмет с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    item: subject,
  });
}

function updateSubjectHandler(request, response) {
  const id = request.params.id;
  const body = request.body;

  const subject = updateSubject(id, body);

  if (!subject) {
    response.status(404).json({
      ok: false,
      error: "Предмет с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Предмет с ID ${id} успешно обновлён`,
    item: subject,
  });
}

function deleteSubjectHandler(request, response) {
  const id = request.params.id;

  const subject = deleteSubject(id);

  if (!subject) {
    response.status(404).json({
      ok: false,
      error: "Предмет с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Предмет с ID ${id} успешно удалён`,
  });
}

function getSortedSubjectsHandler(request, response) {
  const items = getSortedSubjects(
    request.query.sortBy,
    request.query.order,
    request.query.limit,
  );

  response.json({
    count: items.length,
    items: items,
  });
}

function searchSubjectsHandler(request, response) {
  const items = searchSubjects(request.query);

  response.json({
    count: items.length,
    items,
  });
}

function createSubjectHandler(request, response) {
  const body = request.body || {};

  if (
    !body.name
  ) {
    response.status(400).json({
      ok: false,
      error: "Нужны поля name",
    });
    return;
  }

  const subject = addSubject(body);

  response.status(201).json({
    ok: true,
    message: "Предмет создан",
    item: subject,
  });
}

module.exports = {
  getSubjectsPage,
  getSubjectsJSON,
  getSubjectByIdHandler,
  updateSubjectHandler,
  deleteSubjectHandler,
  getSortedSubjectsHandler,
  searchSubjectsHandler,
  createSubjectHandler,
};

