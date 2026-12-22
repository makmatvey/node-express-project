const path = require("path");
const { getLessonById } = require("../data/lessons/lessons");

function checkHomework(data) {
  if (typeof data.title !== "string" || !data.title.trim() || data.title.length > 200 ||
      typeof data.text !== "string" || !data.text.trim() || data.text.length > 10000) {
    return "Укажите название (до 200 символов) и текст задания (до 10000 символов)";
  }
  const lesson = getLessonById(data.lessonId);
  if (!lesson || data.classId !== lesson.classId || data.subjectId !== lesson.subjectId ||
      data.teacherId !== lesson.teacherId || data.lessonDate !== lesson.date) {
    return "Класс, предмет, учитель и дата должны соответствовать выбранному уроку";
  }
  if (typeof data.dueDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate) ||
      !Number.isFinite(Date.parse(data.dueDate)) ||
      new Date(data.dueDate).toISOString().slice(0, 10) !== data.dueDate || data.dueDate < lesson.date) {
    return "Укажите корректный срок выполнения не раньше даты урока";
  }
  if (data.status !== undefined && !["open", "done"].includes(data.status)) {
    return "Статус задания должен быть open или done";
  }
  return "";
}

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

  const existing = getHomeworkById(id);
  if (existing) {
    const error = checkHomework({ ...existing, ...body });
    if (error) {
      response.status(400).json({ ok: false, error });
      return;
    }
  }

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

  const error = checkHomework(body);
  if (error) {
    response.status(400).json({ ok: false, error });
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

