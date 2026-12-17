const path = require("path");

const {
  getAllTeachers,
  getTeacherById,
  addTeacher,
  deleteTeacher,
  updateTeacher,
  getSortedTeachers,
  searchTeachers,
} = require("../data/teachers/teachers");

function getTeachersPage(request, response) {
  response.sendFile(path.join(__dirname, "..", "public", "html", "teacher.html"));
}

function getTeachersJSON(request, response) {
  const items = getAllTeachers();

  response.json({
    count: items.length,
    items: items,
  });
}

function getTeacherByIdHandler(request, response) {
  const id = request.params.id;

  const teacher = getTeacherById(id);

  if (!teacher) {
    response.status(404).json({
      ok: false,
      error: "Учитель с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    item: teacher,
  });
}

function updateTeacherHandler(request, response) {
  const id = request.params.id;
  const body = request.body;

  const teacher = updateTeacher(id, body);

  if (!teacher) {
    response.status(404).json({
      ok: false,
      error: "Учитель с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Учитель с ID ${id} успешно обновлён`,
    item: teacher,
  });
}

function deleteTeacherHandler(request, response) {
  const id = request.params.id;

  const teacher = deleteTeacher(id);

  if (!teacher) {
    response.status(404).json({
      ok: false,
      error: "Учитель с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Учитель с ID ${id} успешно удалён`,
  });
}

function getSortedTeachersHandler(request, response) {
  const items = getSortedTeachers(
    request.query.sortBy,
    request.query.order,
    request.query.limit,
  );

  response.json({
    count: items.length,
    items: items,
  });
}

function searchTeachersHandler(request, response) {
  const items = searchTeachers(request.query);

  response.json({
    count: items.length,
    items,
  });
}

function createTeacherHandler(request, response) {
  const body = request.body || {};

  if (
    !body.fullName ||
    !body.subjectId
  ) {
    response.status(400).json({
      ok: false,
      error: "Нужны поля fullName, subjectId",
    });
    return;
  }

  const teacher = addTeacher(body);

  response.status(201).json({
    ok: true,
    message: "Учитель создан",
    item: teacher,
  });
}

module.exports = {
  getTeachersPage,
  getTeachersJSON,
  getTeacherByIdHandler,
  updateTeacherHandler,
  deleteTeacherHandler,
  getSortedTeachersHandler,
  searchTeachersHandler,
  createTeacherHandler,
};

