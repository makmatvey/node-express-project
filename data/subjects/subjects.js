const fs = require("fs");
const path = require("path");

const subjectsFile = path.join(__dirname, "subjects.json");
const subjects = [];

function createSubject(
  index = Math.max(0, ...subjects.map((item) => item.id)),
) {
  const names = [
    "Алгебра",
    "Геометрия",
    "Физика",
    "Английский язык",
    "Информатика",
  ];
  return {
    id: index + 1,
    name: names[index % names.length],
    description: "Школьный учебный предмет",
  };
}

function generateSubjects(count = 5) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом");
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = createSubject(i);
    if (!item) break;
    result.push(item);
  }
  return result;
}

function saveSubjects() {
  fs.writeFileSync(subjectsFile, JSON.stringify(subjects, null, 2), "utf8");
}

function loadSubjects() {
  if (fs.existsSync(subjectsFile)) {
    const content = fs.readFileSync(subjectsFile, "utf8").trim();
    if (content !== "") {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error("В файле должен быть массив");
      }
      subjects.length = 0;
      for (const item of data) {
        subjects.push(item);
      }
      return getAllSubjects();
    }
  }

  const data = generateSubjects();
  subjects.length = 0;
  for (const item of data) {
    subjects.push(item);
  }
  saveSubjects();
  return getAllSubjects();
}

function getAllSubjects() {
  return subjects.map((item) => ({ ...item }));
}

function getSubjectById(id) {
  const item = subjects.find((item) => item.id === Number(id));
  if (!item) return null;
  return { ...item };
}

function addSubject(data) {
  const item = {
    id: Math.max(0, ...subjects.map((item) => item.id)) + 1,
    name: data.name,
    description: data.description || "",
  };

  subjects.push(item);
  saveSubjects();
  return { ...item };
}

function updateSubject(id, data) {
  const index = subjects.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  subjects[index] = {
    ...subjects[index],
    ...data,
    id: subjects[index].id,
  };

  saveSubjects();
  return { ...subjects[index] };
}

function deleteSubject(id) {
  const index = subjects.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  const item = subjects.splice(index, 1)[0];
  saveSubjects();
  return { ...item };
}

function getSortedSubjects(field = "id", order = "asc", limit) {
  const result = getAllSubjects().sort((a, b) => {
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

function searchSubjects(filters = {}) {
  let result = getSortedSubjects(filters.sortBy, filters.order);

  if (filters.id !== undefined && filters.id !== "") {
    result = result.filter((item) => item.id === Number(filters.id));
  }

  if (filters.name !== undefined && filters.name !== "") {
    result = result.filter((item) => item.name === filters.name);
  }

  if (filters.description !== undefined && filters.description !== "") {
    result = result.filter((item) => item.description === filters.description);
  }

  if (filters.q) {
    const query = filters.q.toLowerCase();
    result = result.filter(
      (item) =>
        String(item.name || "")
          .toLowerCase()
          .includes(query) ||
        String(item.description || "")
          .toLowerCase()
          .includes(query),
    );
  }

  if (filters.limit !== undefined && filters.limit !== "") {
    return result.slice(0, Number(filters.limit));
  }
  return result;
}

loadSubjects();

module.exports = {
  subjects,
  subjectsFile,
  createSubject,
  generateSubjects,
  saveSubjects,
  loadSubjects,
  getAllSubjects,
  getSubjectById,
  addSubject,
  updateSubject,
  deleteSubject,
  getSortedSubjects,
  searchSubjects,
};
