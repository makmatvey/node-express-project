const path = require("path");

const {
  getAllStudents,
  getStudentById,
  addStudent,
  deleteStudent,
  updateStudent,
  getSortedStudents,
  searchStudents,
} = require("../data/students/students");

function getStudentsPage(request, response) {
  response.sendFile(path.join(__dirname, "..", "public", "html", "class.html"));
}

function getStudentsJSON(request, response) {
  const items = getAllStudents();

  response.json({
    count: items.length,
    items: items,
  });
}

function getStudentByIdHandler(request, response) {
  const id = request.params.id;

  const student = getStudentById(id);

  if (!student) {
    response.status(404).json({
      ok: false,
      error: "Ученик с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    item: student,
  });
}

function updateStudentHandler(request, response) {
  const id = request.params.id;
  const body = request.body;

  const student = updateStudent(id, body);

  if (!student) {
    response.status(404).json({
      ok: false,
      error: "Ученик с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Ученик с ID ${id} успешно обновлён`,
    item: student,
  });
}

function deleteStudentHandler(request, response) {
  const id = request.params.id;

  const student = deleteStudent(id);

  if (!student) {
    response.status(404).json({
      ok: false,
      error: "Ученик с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Ученик с ID ${id} успешно удалён`,
  });
}

function getSortedStudentsHandler(request, response) {
  const items = getSortedStudents(
    request.query.sortBy,
    request.query.order,
    request.query.limit,
  );

  response.json({
    count: items.length,
    items: items,
  });
}

function searchStudentsHandler(request, response) {
  const items = searchStudents(request.query);

  response.json({
    count: items.length,
    items,
  });
}

function createStudentHandler(request, response) {
  const body = request.body || {};

  if (
    !body.fullName ||
    !body.classId
  ) {
    response.status(400).json({
      ok: false,
      error: "Нужны поля fullName, classId",
    });
    return;
  }

  const student = addStudent(body);

  response.status(201).json({
    ok: true,
    message: "Ученик создан",
    item: student,
  });
}

module.exports = {
  getStudentsPage,
  getStudentsJSON,
  getStudentByIdHandler,
  updateStudentHandler,
  deleteStudentHandler,
  getSortedStudentsHandler,
  searchStudentsHandler,
  createStudentHandler,
};

