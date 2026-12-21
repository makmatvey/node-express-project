const fs = require("fs");
const path = require("path");
const { getRandom } = require("../../utils/utils");
const { getAllStudents } = require("../students/students");
const { getAllLessons } = require("../lessons/lessons");

const gradesFile = path.join(__dirname, "grades.json");
const grades = [];

function createGrade(index = Math.max(0, ...grades.map((item) => item.id))) {
  const students = getAllStudents();
  if (students.length === 0) return null;
  const student = students[index % students.length];
  const lessons = getAllLessons().filter(
    (item) => item.classId === student.classId,
  );
  if (lessons.length === 0) return null;
  const lesson = lessons[Math.floor(index / students.length) % lessons.length];
  return {
    id: index + 1,
    studentId: student.id,
    lessonId: lesson.id,
    value: getRandom(4, 10),
    date: lesson.date,
    comment: "Работа на уроке",
  };
}

function generateGrades(count = 180) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом");
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = createGrade(i);
    if (!item) break;
    result.push(item);
  }
  return result;
}

function saveGrades() {
  fs.writeFileSync(gradesFile, JSON.stringify(grades, null, 2), "utf8");
}

function loadGrades() {
  if (fs.existsSync(gradesFile)) {
    const content = fs.readFileSync(gradesFile, "utf8").trim();
    if (content !== "") {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error("В файле должен быть массив");
      }
      grades.length = 0;
      for (const item of data) {
        grades.push(item);
      }
      return getAllGrades();
    }
  }

  const data = generateGrades();
  grades.length = 0;
  for (const item of data) {
    grades.push(item);
  }
  saveGrades();
  return getAllGrades();
}

function getAllGrades() {
  return grades.map((item) => ({ ...item }));
}

function getGradeById(id) {
  const item = grades.find((item) => item.id === Number(id));
  if (!item) return null;
  return { ...item };
}

function addGrade(data) {
  const item = {
    id: Math.max(0, ...grades.map((item) => item.id)) + 1,
    studentId: data.studentId,
    lessonId: data.lessonId,
    value: data.value,
    date: data.date,
    comment: data.comment || "",
  };

  grades.push(item);
  saveGrades();
  return { ...item };
}

function updateGrade(id, data) {
  const index = grades.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  grades[index] = {
    ...grades[index],
    ...data,
    id: grades[index].id,
  };

  saveGrades();
  return { ...grades[index] };
}

function deleteGrade(id) {
  const index = grades.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  const item = grades.splice(index, 1)[0];
  saveGrades();
  return { ...item };
}

function getSortedGrades(field = "id", order = "asc", limit) {
  const result = getAllGrades().sort((a, b) => {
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

function searchGrades(filters = {}) {
  let result = getSortedGrades(filters.sortBy, filters.order);

  // Класс, предмет и учителя узнаём по уроку, к которому относится оценка.
  if (filters.classId || filters.subjectId || filters.teacherId) {
    let lessons = getAllLessons();
    if (filters.classId) lessons = lessons.filter((item) => item.classId === Number(filters.classId));
    if (filters.subjectId) lessons = lessons.filter((item) => item.subjectId === Number(filters.subjectId));
    if (filters.teacherId) lessons = lessons.filter((item) => item.teacherId === Number(filters.teacherId));
    const lessonIds = lessons.map((item) => item.id);
    result = result.filter((item) => lessonIds.includes(item.lessonId));
  }

  if (filters.id !== undefined && filters.id !== "") {
    result = result.filter((item) => item.id === Number(filters.id));
  }

  if (filters.studentId !== undefined && filters.studentId !== "") {
    result = result.filter(
      (item) => item.studentId === Number(filters.studentId),
    );
  }

  if (filters.lessonId !== undefined && filters.lessonId !== "") {
    result = result.filter(
      (item) => item.lessonId === Number(filters.lessonId),
    );
  }

  if (filters.value !== undefined && filters.value !== "") {
    result = result.filter((item) => item.value === Number(filters.value));
  }

  if (filters.date !== undefined && filters.date !== "") {
    result = result.filter((item) => item.date === filters.date);
  }

  if (filters.comment !== undefined && filters.comment !== "") {
    result = result.filter((item) => item.comment === filters.comment);
  }

  if (filters.q) {
    const query = filters.q.toLowerCase();
    result = result.filter((item) =>
      String(item.comment || "")
        .toLowerCase()
        .includes(query),
    );
  }

  if (filters.from) {
    result = result.filter((item) => item.date >= filters.from);
  }
  if (filters.to) {
    result = result.filter((item) => item.date <= filters.to);
  }

  if (filters.limit !== undefined && filters.limit !== "") {
    return result.slice(0, Number(filters.limit));
  }
  return result;
}

loadGrades();

module.exports = {
  grades,
  gradesFile,
  createGrade,
  generateGrades,
  saveGrades,
  loadGrades,
  getAllGrades,
  getGradeById,
  addGrade,
  updateGrade,
  deleteGrade,
  getSortedGrades,
  searchGrades,
};
