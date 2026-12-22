const path = require("path");
const { checkGrade } = require("../utils/checkJournal");

const {
  getAllGrades,
  getGradeById,
  addGrade,
  deleteGrade,
  updateGrade,
  getSortedGrades,
  searchGrades,
} = require("../data/grades/grades");

function getGradesPage(request, response) {
  response.sendFile(path.join(__dirname, "..", "public", "html", "grades.html"));
}

function getGradesJSON(request, response) {
  const items = getAllGrades();

  response.json({
    count: items.length,
    items: items,
  });
}

function getGradeByIdHandler(request, response) {
  const id = request.params.id;

  const grade = getGradeById(id);

  if (!grade) {
    response.status(404).json({
      ok: false,
      error: "Оценка с таким ID не найдена",
    });

    return;
  }

  response.json({
    ok: true,
    item: grade,
  });
}

function updateGradeHandler(request, response) {
  const id = request.params.id;
  const body = request.body;

  const existing = getGradeById(id);
  if (existing) {
    const error = checkGrade({ ...existing, ...body });
    if (error) {
      response.status(400).json({ ok: false, error });
      return;
    }
  }

  const grade = updateGrade(id, body);

  if (!grade) {
    response.status(404).json({
      ok: false,
      error: "Оценка с таким ID не найдена",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Оценка с ID ${id} успешно обновлена`,
    item: grade,
  });
}

function deleteGradeHandler(request, response) {
  const id = request.params.id;

  const grade = deleteGrade(id);

  if (!grade) {
    response.status(404).json({
      ok: false,
      error: "Оценка с таким ID не найдена",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Оценка с ID ${id} успешно удалена`,
  });
}

function getSortedGradesHandler(request, response) {
  const items = getSortedGrades(
    request.query.sortBy,
    request.query.order,
    request.query.limit,
  );

  response.json({
    count: items.length,
    items: items,
  });
}

function searchGradesHandler(request, response) {
  const items = searchGrades(request.query);

  response.json({
    count: items.length,
    items,
  });
}

function createGradeHandler(request, response) {
  const body = request.body || {};

  if (
    !body.studentId ||
    !body.lessonId ||
    !body.value ||
    !body.date
  ) {
    response.status(400).json({
      ok: false,
      error: "Нужны поля studentId, lessonId, value, date",
    });
    return;
  }

  const error = checkGrade(body);
  if (error) {
    response.status(400).json({ ok: false, error });
    return;
  }
  const grade = addGrade(body);

  response.status(201).json({
    ok: true,
    message: "Оценка создана",
    item: grade,
  });
}

module.exports = {
  getGradesPage,
  getGradesJSON,
  getGradeByIdHandler,
  updateGradeHandler,
  deleteGradeHandler,
  getSortedGradesHandler,
  searchGradesHandler,
  createGradeHandler,
};

