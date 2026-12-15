const fs = require("fs");
const path = require("path");
const { getAllTeachers } = require("../teachers/teachers");

const classesFile = path.join(__dirname, "classes.json");
const classes = [];

function createClass(index = Math.max(0, ...classes.map((item) => item.id))) {
  const teachers = getAllTeachers();
  if (teachers.length === 0) return null;
  const names = ["11А", "8Б", "7А"];
  return {
    id: index + 1,
    name: names[index % names.length],
    year: 2026,
    teacherId: teachers[index % teachers.length].id,
  };
}

function generateClasses(count = 3) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом");
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = createClass(i);
    if (!item) break;
    result.push(item);
  }
  return result;
}

function saveClasses() {
  fs.writeFileSync(classesFile, JSON.stringify(classes, null, 2), "utf8");
}

function loadClasses() {
  if (fs.existsSync(classesFile)) {
    const content = fs.readFileSync(classesFile, "utf8").trim();
    if (content !== "") {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error("В файле должен быть массив");
      }
      classes.length = 0;
      for (const item of data) {
        classes.push(item);
      }
      return getAllClasses();
    }
  }

  const data = generateClasses();
  classes.length = 0;
  for (const item of data) {
    classes.push(item);
  }
  saveClasses();
  return getAllClasses();
}

function getAllClasses() {
  return classes.map((item) => ({ ...item }));
}

function getClassById(id) {
  const item = classes.find((item) => item.id === Number(id));
  if (!item) return null;
  return { ...item };
}

function addClass(data) {
  const item = {
    id: Math.max(0, ...classes.map((item) => item.id)) + 1,
    name: data.name,
    year: data.year,
    teacherId: data.teacherId,
  };

  classes.push(item);
  saveClasses();
  return { ...item };
}

function updateClass(id, data) {
  const index = classes.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  classes[index] = {
    ...classes[index],
    ...data,
    id: classes[index].id,
  };

  saveClasses();
  return { ...classes[index] };
}

function deleteClass(id) {
  const index = classes.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  const item = classes.splice(index, 1)[0];
  saveClasses();
  return { ...item };
}

function getSortedClasses(field = "id", order = "asc", limit) {
  const result = getAllClasses().sort((a, b) => {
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

function searchClasses(filters = {}) {
  let result = getSortedClasses(filters.sortBy, filters.order);

  if (filters.id !== undefined && filters.id !== "") {
    result = result.filter((item) => item.id === Number(filters.id));
  }

  if (filters.name !== undefined && filters.name !== "") {
    result = result.filter((item) => item.name === filters.name);
  }

  if (filters.year !== undefined && filters.year !== "") {
    result = result.filter((item) => item.year === Number(filters.year));
  }

  if (filters.teacherId !== undefined && filters.teacherId !== "") {
    result = result.filter(
      (item) => item.teacherId === Number(filters.teacherId),
    );
  }

  if (filters.q) {
    const query = filters.q.toLowerCase();
    result = result.filter((item) =>
      String(item.name || "")
        .toLowerCase()
        .includes(query),
    );
  }

  if (filters.limit !== undefined && filters.limit !== "") {
    return result.slice(0, Number(filters.limit));
  }
  return result;
}

loadClasses();

module.exports = {
  classes,
  classesFile,
  createClass,
  generateClasses,
  saveClasses,
  loadClasses,
  getAllClasses,
  getClassById,
  addClass,
  updateClass,
  deleteClass,
  getSortedClasses,
  searchClasses,
};
