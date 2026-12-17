const path = require("path");

const {
  getAllLessons,
  getLessonById,
  addLesson,
  deleteLesson,
  updateLesson,
  getSortedLessons,
  searchLessons,
} = require("../data/lessons/lessons");

function getLessonsPage(request, response) {
  response.sendFile(path.join(__dirname, "..", "public", "html", "schedule.html"));
}

function getLessonsJSON(request, response) {
  const items = getAllLessons();

  response.json({
    count: items.length,
    items: items,
  });
}

function getLessonByIdHandler(request, response) {
  const id = request.params.id;

  const lesson = getLessonById(id);

  if (!lesson) {
    response.status(404).json({
      ok: false,
      error: "Урок с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    item: lesson,
  });
}

function updateLessonHandler(request, response) {
  const id = request.params.id;
  const body = request.body;

  const lesson = updateLesson(id, body);

  if (!lesson) {
    response.status(404).json({
      ok: false,
      error: "Урок с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Урок с ID ${id} успешно обновлён`,
    item: lesson,
  });
}

function deleteLessonHandler(request, response) {
  const id = request.params.id;

  const lesson = deleteLesson(id);

  if (!lesson) {
    response.status(404).json({
      ok: false,
      error: "Урок с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Урок с ID ${id} успешно удалён`,
  });
}

function getSortedLessonsHandler(request, response) {
  const items = getSortedLessons(
    request.query.sortBy,
    request.query.order,
    request.query.limit,
  );

  response.json({
    count: items.length,
    items: items,
  });
}

function searchLessonsHandler(request, response) {
  const items = searchLessons(request.query);

  response.json({
    count: items.length,
    items,
  });
}

function createLessonHandler(request, response) {
  const body = request.body || {};

  if (
    !body.classId ||
    !body.subjectId ||
    !body.teacherId ||
    !body.topicId ||
    !body.date ||
    !body.time ||
    !body.room
  ) {
    response.status(400).json({
      ok: false,
      error: "Нужны поля classId, subjectId, teacherId, topicId, date, time, room",
    });
    return;
  }

  const lesson = addLesson(body);

  response.status(201).json({
    ok: true,
    message: "Урок создан",
    item: lesson,
  });
}

module.exports = {
  getLessonsPage,
  getLessonsJSON,
  getLessonByIdHandler,
  updateLessonHandler,
  deleteLessonHandler,
  getSortedLessonsHandler,
  searchLessonsHandler,
  createLessonHandler,
};

