const path = require("path");

const {
  getAllHomework,
  getHomeworkById,
  addHomework,
  deleteHomework,
  updateHomework,
  getSortedHomework,
  searchHomework,
} = require("../data/homework/homework");

function getHomeworkPage(request, response) {
  response.sendFile(path.join(__dirname, "..", "public", "html", "homework.html"));
}

function getHomeworkJSON(request, response) {
  const items = getAllHomework();

  response.json({
    count: items.length,
    items: items,
  });
}

function getHomeworkByIdHandler(request, response) {
  const id = request.params.id;

  const homework = getHomeworkById(id);

  if (!homework) {
    response.status(404).json({
      ok: false,
      error: "Домашнее задание с таким ID не найдено",
    });

    return;
  }

  response.json({
    ok: true,
    item: homework,
  });
}

function updateHomeworkHandler(request, response) {
  const id = request.params.id;
  const body = request.body;

  const homework = updateHomework(id, body);

  if (!homework) {
    response.status(404).json({
      ok: false,
      error: "Домашнее задание с таким ID не найдено",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Домашнее задание с ID ${id} успешно обновлено`,
    item: homework,
  });
}

function deleteHomeworkHandler(request, response) {
  const id = request.params.id;

  const homework = deleteHomework(id);

  if (!homework) {
    response.status(404).json({
      ok: false,
      error: "Домашнее задание с таким ID не найдено",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Домашнее задание с ID ${id} успешно удалено`,
  });
}

function getSortedHomeworkHandler(request, response) {
  const items = getSortedHomework(
    request.query.sortBy,
    request.query.order,
    request.query.limit,
  );

  response.json({
    count: items.length,
    items: items,
  });
}

function searchHomeworkHandler(request, response) {
  const items = searchHomework(request.query);

  response.json({
    count: items.length,
    items,
  });
}

function createHomeworkHandler(request, response) {
  const body = request.body || {};

  if (
    !body.classId ||
    !body.subjectId ||
    !body.teacherId ||
    !body.lessonId ||
    !body.title ||
    !body.text ||
    !body.lessonDate ||
    !body.dueDate
  ) {
    response.status(400).json({
      ok: false,
      error: "Нужны поля classId, subjectId, teacherId, lessonId, title, text, lessonDate, dueDate",
    });
    return;
  }

  const homework = addHomework(body);

  response.status(201).json({
    ok: true,
    message: "Домашнее задание создано",
    item: homework,
  });
}

module.exports = {
  getHomeworkPage,
  getHomeworkJSON,
  getHomeworkByIdHandler,
  updateHomeworkHandler,
  deleteHomeworkHandler,
  getSortedHomeworkHandler,
  searchHomeworkHandler,
  createHomeworkHandler,
};

