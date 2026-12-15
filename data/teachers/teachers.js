const fs = require("fs");
const path = require("path");
const { getAllSubjects } = require("../subjects/subjects");

const teachersFile = path.join(__dirname, "teachers.json");
const teachers = [];

function createTeacher(
  index = Math.max(0, ...teachers.map((item) => item.id)),
) {
  const subjects = getAllSubjects();
  if (subjects.length === 0) return null;
  const subject = subjects[index % subjects.length];
  const names = [
    "Ирина Ковальчук",
    "Алексей Жук",
    "Ольга Лукашевич",
    "Анна Бондарь",
    "Сергей Ковалёв",
  ];
  return {
    id: index + 1,
    fullName: names[index % names.length],
    subjectId: subject.id,
  };
}

function generateTeachers(count = 5) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом");
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = createTeacher(i);
    if (!item) break;
    result.push(item);
  }
  return result;
}

function saveTeachers() {
  fs.writeFileSync(teachersFile, JSON.stringify(teachers, null, 2), "utf8");
}

function loadTeachers() {
  if (fs.existsSync(teachersFile)) {
    const content = fs.readFileSync(teachersFile, "utf8").trim();
    if (content !== "") {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error("В файле должен быть массив");
      }
      teachers.length = 0;
      for (const item of data) {
        teachers.push(item);
      }
      return getAllTeachers();
    }
  }

  const data = generateTeachers();
  teachers.length = 0;
  for (const item of data) {
    teachers.push(item);
  }
  saveTeachers();
  return getAllTeachers();
}

function getAllTeachers() {
  return teachers.map((item) => ({ ...item }));
}

function getTeacherById(id) {
  const item = teachers.find((item) => item.id === Number(id));
  if (!item) return null;
  return { ...item };
}

function addTeacher(data) {
  const item = {
    id: Math.max(0, ...teachers.map((item) => item.id)) + 1,
    fullName: data.fullName,
    subjectId: data.subjectId,
  };

  teachers.push(item);
  saveTeachers();
  return { ...item };
}

function updateTeacher(id, data) {
  const index = teachers.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  teachers[index] = {
    ...teachers[index],
    ...data,
    id: teachers[index].id,
  };

  saveTeachers();
  return { ...teachers[index] };
}

function deleteTeacher(id) {
  const index = teachers.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  const item = teachers.splice(index, 1)[0];
  saveTeachers();
  return { ...item };
}

function getSortedTeachers(field = "id", order = "asc", limit) {
  const result = getAllTeachers().sort((a, b) => {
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

function searchTeachers(filters = {}) {
  let result = getSortedTeachers(filters.sortBy, filters.order);

  if (filters.id !== undefined && filters.id !== "") {
    result = result.filter((item) => item.id === Number(filters.id));
  }

  if (filters.fullName !== undefined && filters.fullName !== "") {
    result = result.filter((item) => item.fullName === filters.fullName);
  }

  if (filters.subjectId !== undefined && filters.subjectId !== "") {
    result = result.filter(
      (item) => item.subjectId === Number(filters.subjectId),
    );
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

loadTeachers();

module.exports = {
  teachers,
  teachersFile,
  createTeacher,
  generateTeachers,
  saveTeachers,
  loadTeachers,
  getAllTeachers,
  getTeacherById,
  addTeacher,
  updateTeacher,
  deleteTeacher,
  getSortedTeachers,
  searchTeachers,
};
