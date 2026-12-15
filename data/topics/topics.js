const fs = require("fs");
const path = require("path");
const { getAllSubjects } = require("../subjects/subjects");

const topicsFile = path.join(__dirname, "topics.json");
const topics = [];

function createTopic(index = Math.max(0, ...topics.map((item) => item.id))) {
  const subjects = getAllSubjects();
  if (subjects.length === 0) return null;
  const subject = subjects[index % subjects.length];
  const titles = {
    Алгебра: [
      "Логарифмические уравнения",
      "Квадратные уравнения",
      "Линейные уравнения",
    ],
    Геометрия: ["Треугольники", "Площади фигур", "Многогранники"],
    Физика: ["Механические волны", "Электрический ток", "Законы Ньютона"],
    "Английский язык": ["Cinema", "Travel", "Education"],
    Информатика: ["Алгоритмы", "Массивы", "Функции"],
  };
  const subjectTopics = titles[subject.name] || [
    "Введение",
    "Практика",
    "Повторение",
  ];
  return {
    id: index + 1,
    title:
      subjectTopics[Math.floor(index / subjects.length) % subjectTopics.length],
    subjectId: subject.id,
    description: "Изучение и закрепление темы",
  };
}

function generateTopics(count = 15) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом");
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = createTopic(i);
    if (!item) break;
    result.push(item);
  }
  return result;
}

function saveTopics() {
  fs.writeFileSync(topicsFile, JSON.stringify(topics, null, 2), "utf8");
}

function loadTopics() {
  if (fs.existsSync(topicsFile)) {
    const content = fs.readFileSync(topicsFile, "utf8").trim();
    if (content !== "") {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error("В файле должен быть массив");
      }
      topics.length = 0;
      for (const item of data) {
        topics.push(item);
      }
      return getAllTopics();
    }
  }

  const data = generateTopics();
  topics.length = 0;
  for (const item of data) {
    topics.push(item);
  }
  saveTopics();
  return getAllTopics();
}

function getAllTopics() {
  return topics.map((item) => ({ ...item }));
}

function getTopicById(id) {
  const item = topics.find((item) => item.id === Number(id));
  if (!item) return null;
  return { ...item };
}

function addTopic(data) {
  const item = {
    id: Math.max(0, ...topics.map((item) => item.id)) + 1,
    title: data.title,
    subjectId: data.subjectId,
    description: data.description || "",
  };

  topics.push(item);
  saveTopics();
  return { ...item };
}

function updateTopic(id, data) {
  const index = topics.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  topics[index] = {
    ...topics[index],
    ...data,
    id: topics[index].id,
  };

  saveTopics();
  return { ...topics[index] };
}

function deleteTopic(id) {
  const index = topics.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  const item = topics.splice(index, 1)[0];
  saveTopics();
  return { ...item };
}

function getSortedTopics(field = "id", order = "asc", limit) {
  const result = getAllTopics().sort((a, b) => {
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

function searchTopics(filters = {}) {
  let result = getSortedTopics(filters.sortBy, filters.order);

  if (filters.id !== undefined && filters.id !== "") {
    result = result.filter((item) => item.id === Number(filters.id));
  }

  if (filters.title !== undefined && filters.title !== "") {
    result = result.filter((item) => item.title === filters.title);
  }

  if (filters.subjectId !== undefined && filters.subjectId !== "") {
    result = result.filter(
      (item) => item.subjectId === Number(filters.subjectId),
    );
  }

  if (filters.description !== undefined && filters.description !== "") {
    result = result.filter((item) => item.description === filters.description);
  }

  if (filters.q) {
    const query = filters.q.toLowerCase();
    result = result.filter(
      (item) =>
        String(item.title || "")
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

loadTopics();

module.exports = {
  topics,
  topicsFile,
  createTopic,
  generateTopics,
  saveTopics,
  loadTopics,
  getAllTopics,
  getTopicById,
  addTopic,
  updateTopic,
  deleteTopic,
  getSortedTopics,
  searchTopics,
};
