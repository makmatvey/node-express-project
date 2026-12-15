const fs = require("fs");
const path = require("path");
const { getAllLessons } = require("../lessons/lessons");
const { getAllMaterials } = require("../materials/materials");

const homeworkFile = path.join(__dirname, "homework.json");
const homework = [];

function createHomework(
  index = Math.max(0, ...homework.map((item) => item.id)),
) {
  const lessons = getAllLessons();
  if (lessons.length === 0) return null;
  const lesson = lessons[index % lessons.length];
  const dueDate = new Date(lesson.date + "T00:00:00Z");
  dueDate.setUTCDate(dueDate.getUTCDate() + 2);
  const material = getAllMaterials().find(
    (item) =>
      item.topicId === lesson.topicId && item.classId === lesson.classId,
  );
  const homework = {
    id: index + 1,
    classId: lesson.classId,
    subjectId: lesson.subjectId,
    teacherId: lesson.teacherId,
    lessonId: lesson.id,
    title: "Задания № " + (index * 3 + 1) + "–" + (index * 3 + 3),
    text: "Повторить тему урока. Решить задачи и записать ход решения.",
    lessonDate: lesson.date,
    dueDate: dueDate.toISOString().slice(0, 10),
    status: index % 4 === 0 ? "done" : "open",
  };
  if (material) homework.materialId = material.id;
  return homework;
}

function generateHomework(count = 30) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом");
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = createHomework(i);
    if (!item) break;
    result.push(item);
  }
  return result;
}

function saveHomework() {
  fs.writeFileSync(homeworkFile, JSON.stringify(homework, null, 2), "utf8");
}

function loadHomework() {
  if (fs.existsSync(homeworkFile)) {
    const content = fs.readFileSync(homeworkFile, "utf8").trim();
    if (content !== "") {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error("В файле должен быть массив");
      }
      homework.length = 0;
      for (const item of data) {
        homework.push(item);
      }
      return getAllHomework();
    }
  }

  const data = generateHomework();
  homework.length = 0;
  for (const item of data) {
    homework.push(item);
  }
  saveHomework();
  return getAllHomework();
}

function getAllHomework() {
  return homework.map((item) => ({ ...item }));
}

function getHomeworkById(id) {
  const item = homework.find((item) => item.id === Number(id));
  if (!item) return null;
  return { ...item };
}

function addHomework(data) {
  const item = {
    id: Math.max(0, ...homework.map((item) => item.id)) + 1,
    classId: data.classId,
    subjectId: data.subjectId,
    teacherId: data.teacherId,
    lessonId: data.lessonId,
    title: data.title,
    text: data.text,
    lessonDate: data.lessonDate,
    dueDate: data.dueDate,
    status: data.status || "open",
  };
  if (data.materialId !== undefined) {
    item.materialId = data.materialId;
  }

  homework.push(item);
  saveHomework();
  return { ...item };
}

function updateHomework(id, data) {
  const index = homework.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  homework[index] = {
    ...homework[index],
    ...data,
    id: homework[index].id,
  };

  saveHomework();
  return { ...homework[index] };
}

function deleteHomework(id) {
  const index = homework.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  const item = homework.splice(index, 1)[0];
  saveHomework();
  return { ...item };
}

function getSortedHomework(field = "id", order = "asc", limit) {
  const result = getAllHomework().sort((a, b) => {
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

function searchHomework(filters = {}) {
  let result = getSortedHomework(filters.sortBy, filters.order);

  if (filters.id !== undefined && filters.id !== "") {
    result = result.filter((item) => item.id === Number(filters.id));
  }

  if (filters.classId !== undefined && filters.classId !== "") {
    result = result.filter((item) => item.classId === Number(filters.classId));
  }

  if (filters.subjectId !== undefined && filters.subjectId !== "") {
    result = result.filter(
      (item) => item.subjectId === Number(filters.subjectId),
    );
  }

  if (filters.teacherId !== undefined && filters.teacherId !== "") {
    result = result.filter(
      (item) => item.teacherId === Number(filters.teacherId),
    );
  }

  if (filters.lessonId !== undefined && filters.lessonId !== "") {
    result = result.filter(
      (item) => item.lessonId === Number(filters.lessonId),
    );
  }

  if (filters.title !== undefined && filters.title !== "") {
    result = result.filter((item) => item.title === filters.title);
  }

  if (filters.text !== undefined && filters.text !== "") {
    result = result.filter((item) => item.text === filters.text);
  }

  if (filters.lessonDate !== undefined && filters.lessonDate !== "") {
    result = result.filter((item) => item.lessonDate === filters.lessonDate);
  }

  if (filters.dueDate !== undefined && filters.dueDate !== "") {
    result = result.filter((item) => item.dueDate === filters.dueDate);
  }

  if (
    filters.status !== undefined &&
    filters.status !== "" &&
    filters.status !== "all"
  ) {
    result = result.filter((item) => item.status === filters.status);
  }

  if (filters.materialId !== undefined && filters.materialId !== "") {
    result = result.filter(
      (item) => item.materialId === Number(filters.materialId),
    );
  }

  if (filters.q) {
    const query = filters.q.toLowerCase();
    result = result.filter(
      (item) =>
        String(item.title || "")
          .toLowerCase()
          .includes(query) ||
        String(item.text || "")
          .toLowerCase()
          .includes(query),
    );
  }

  if (filters.from) {
    result = result.filter((item) => item.dueDate >= filters.from);
  }
  if (filters.to) {
    result = result.filter((item) => item.dueDate <= filters.to);
  }

  if (filters.limit !== undefined && filters.limit !== "") {
    return result.slice(0, Number(filters.limit));
  }
  return result;
}

loadHomework();

module.exports = {
  homework,
  homeworkFile,
  createHomework,
  generateHomework,
  saveHomework,
  loadHomework,
  getAllHomework,
  getHomeworkById,
  addHomework,
  updateHomework,
  deleteHomework,
  getSortedHomework,
  searchHomework,
};
