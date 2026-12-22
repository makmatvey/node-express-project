const path = require("path");
const { checkAttendance } = require("../utils/checkJournal");

const {
  getAllAttendance,
  getAttendanceById,
  addAttendance,
  deleteAttendance,
  updateAttendance,
  getSortedAttendance,
  searchAttendance,
} = require("../data/attendance/attendance");

function getAttendancePage(request, response) {
  response.sendFile(path.join(__dirname, "..", "public", "html", "journal.html"));
}

function getAttendanceJSON(request, response) {
  const items = getAllAttendance();

  response.json({
    count: items.length,
    items: items,
  });
}

function getAttendanceByIdHandler(request, response) {
  const id = request.params.id;

  const attendance = getAttendanceById(id);

  if (!attendance) {
    response.status(404).json({
      ok: false,
      error: "Посещаемость с таким ID не найдена",
    });

    return;
  }

  response.json({
    ok: true,
    item: attendance,
  });
}

function updateAttendanceHandler(request, response) {
  const id = request.params.id;
  const body = request.body;

  const existing = getAttendanceById(id);
  if (existing) {
    const data = { ...existing, ...body };
    const error = checkAttendance(data);
    if (error) {
      response.status(400).json({ ok: false, error });
      return;
    }
    if (getAllAttendance().some((item) => item.id !== existing.id && item.studentId === data.studentId && item.lessonId === data.lessonId)) {
      response.status(409).json({ ok: false, error: "Посещаемость этого ученика уже отмечена на уроке" });
      return;
    }
  }

  const attendance = updateAttendance(id, body);

  if (!attendance) {
    response.status(404).json({
      ok: false,
      error: "Посещаемость с таким ID не найдена",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Посещаемость с ID ${id} успешно обновлена`,
    item: attendance,
  });
}

function deleteAttendanceHandler(request, response) {
  const id = request.params.id;

  const attendance = deleteAttendance(id);

  if (!attendance) {
    response.status(404).json({
      ok: false,
      error: "Посещаемость с таким ID не найдена",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Посещаемость с ID ${id} успешно удалена`,
  });
}

function getSortedAttendanceHandler(request, response) {
  const items = getSortedAttendance(
    request.query.sortBy,
    request.query.order,
    request.query.limit,
  );

  response.json({
    count: items.length,
    items: items,
  });
}

function searchAttendanceHandler(request, response) {
  const items = searchAttendance(request.query);

  response.json({
    count: items.length,
    items,
  });
}

function createAttendanceHandler(request, response) {
  const body = request.body || {};

  if (
    !body.studentId ||
    !body.lessonId ||
    !body.status
  ) {
    response.status(400).json({
      ok: false,
      error: "Нужны поля studentId, lessonId, status",
    });
    return;
  }

  const error = checkAttendance(body);
  if (error) {
    response.status(400).json({ ok: false, error });
    return;
  }
  if (getAllAttendance().some((item) => item.studentId === body.studentId && item.lessonId === body.lessonId)) {
    response.status(409).json({ ok: false, error: "Посещаемость уже отмечена. Обновите страницу и измените запись" });
    return;
  }
  const attendance = addAttendance(body);

  response.status(201).json({
    ok: true,
    message: "Посещаемость создана",
    item: attendance,
  });
}

module.exports = {
  getAttendancePage,
  getAttendanceJSON,
  getAttendanceByIdHandler,
  updateAttendanceHandler,
  deleteAttendanceHandler,
  getSortedAttendanceHandler,
  searchAttendanceHandler,
  createAttendanceHandler,
};

