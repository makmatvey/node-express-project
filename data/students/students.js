const fs = require("fs");
const path = require("path");
const { getRandom } = require("../../utils/utils");
const { getAllClasses } = require("../classes/classes");

const studentsFile = path.join(__dirname, "students.json");
const students = [];

function createStudent(
  index = Math.max(0, ...students.map((item) => item.id)),
) {
  const classes = getAllClasses();
  if (classes.length === 0) return null;
  const names = [
    "Андрей",
    "Матвей",
    "Иван",
    "Максим",
    "Денис",
    "Арсений",
    "Александр",
    "Кирилл",
  ];
  const surnames = [
    "Иванов",
    "Петров",
    "Сидоров",
    "Морозов",
    "Карпович",
    "Бондарь",
    "Ковалёв",
    "Савицкий",
  ];
  return {
    id: index + 1,
    fullName:
      surnames[getRandom(0, surnames.length - 1)] +
      " " +
      names[getRandom(0, names.length - 1)],
    classId: classes[index % classes.length].id,
  };
}

function generateStudents(count = 60) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом");
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = createStudent(i);
    if (!item) break;
    result.push(item);
  }
  return result;
}

function saveStudents() {
  fs.writeFileSync(studentsFile, JSON.stringify(students, null, 2), "utf8");
}

function loadStudents() {
  if (fs.existsSync(studentsFile)) {
    const content = fs.readFileSync(studentsFile, "utf8").trim();
    if (content !== "") {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error("В файле должен быть массив");
      }
      students.length = 0;
      for (const item of data) {
        students.push(item);
      }
      return getAllStudents();
    }
  }

  const data = generateStudents();
  students.length = 0;
  for (const item of data) {
    students.push(item);
  }
  saveStudents();
  return getAllStudents();
}

function getAllStudents() {
  return students.map((item) => ({ ...item }));
}

function getStudentById(id) {
  const item = students.find((item) => item.id === Number(id));
  if (!item) return null;
  return { ...item };
}

function addStudent(data) {
  const item = {
    id: Math.max(0, ...students.map((item) => item.id)) + 1,
    fullName: data.fullName,
    classId: data.classId,
  };

  students.push(item);
  saveStudents();
  return { ...item };
}

function updateStudent(id, data) {
  const index = students.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  students[index] = {
    ...students[index],
    ...data,
    id: students[index].id,
  };

  saveStudents();
  return { ...students[index] };
}

function deleteStudent(id) {
  const index = students.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  const item = students.splice(index, 1)[0];
  saveStudents();
  return { ...item };
}

function getSortedStudents(field = "id", order = "asc", limit) {
  const result = getAllStudents().sort((a, b) => {
    let comparison;
    if (typeof a[field] === "number" && typeof b[field] === "number") {
      comparison = a[field] - b[field];
    } else {
      comparison = String(a[field] || "").localeCompare(
        String(b[field] || ""),
        "ru",
      );
    }
    if (order === "desc") return -comparison;
    return comparison;
  });

  if (limit !== undefined && limit !== "") {
    return result.slice(0, Number(limit));
  }
  return result;
}

function searchStudents(filters = {}) {
  let result = getSortedStudents(filters.sortBy, filters.order);

  if (filters.id !== undefined && filters.id !== "") {
    result = result.filter((item) => item.id === Number(filters.id));
  }

  if (filters.fullName !== undefined && filters.fullName !== "") {
    result = result.filter((item) => item.fullName === filters.fullName);
  }

  if (filters.classId !== undefined && filters.classId !== "") {
    result = result.filter((item) => item.classId === Number(filters.classId));
  }

  if (filters.q) {
    const query = filters.q.toLowerCase();
    result = result.filter((item) =>
      String(item.fullName || "")
        .toLowerCase()
        .includes(query),
    );
  }

  if (filters.limit !== undefined && filters.limit !== "") {
    return result.slice(0, Number(filters.limit));
  }
  return result;
}

loadStudents();

module.exports = {
  students,
  studentsFile,
  createStudent,
  generateStudents,
  saveStudents,
  loadStudents,
  getAllStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent,
  getSortedStudents,
  searchStudents,
};
