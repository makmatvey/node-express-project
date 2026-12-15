const fs = require("fs");
const path = require("path");
const { getAllTopics } = require("../topics/topics");
const { getAllClasses } = require("../classes/classes");
const { getAllTeachers } = require("../teachers/teachers");

const lessonsFile = path.join(__dirname, "lessons.json");
const lessons = [];

function createLesson(index = Math.max(0, ...lessons.map((item) => item.id))) {
  const topics = getAllTopics();
  const classes = getAllClasses();
  if (topics.length === 0 || classes.length === 0) return null;
  const topic = topics[index % topics.length];
  const teachers = getAllTeachers().filter(
    (item) => item.subjectId === topic.subjectId,
  );
  if (teachers.length === 0) return null;
  const times = ["08:30", "09:25", "10:30", "11:25", "12:20"];
  const date = new Date("2026-12-07T00:00:00Z");
  const day = Math.floor(index / 15);
  date.setUTCDate(date.getUTCDate() + day + Math.floor(day / 5) * 2);
  return {
    id: index + 1,
    classId: classes[Math.floor(index / 5) % classes.length].id,
    subjectId: topic.subjectId,
    teacherId: teachers[0].id,
    topicId: topic.id,
    date: date.toISOString().slice(0, 10),
    time: times[index % times.length],
    room: String(201 + (index % 5)),
  };
}

function generateLessons(count = 75) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом");
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = createLesson(i);
    if (!item) break;
    result.push(item);
  }
  return result;
}

function saveLessons() {
  fs.writeFileSync(lessonsFile, JSON.stringify(lessons, null, 2), "utf8");
}

function loadLessons() {
  if (fs.existsSync(lessonsFile)) {
    const content = fs.readFileSync(lessonsFile, "utf8").trim();
    if (content !== "") {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error("В файле должен быть массив");
      }
      lessons.length = 0;
      for (const item of data) {
        lessons.push(item);
      }
      return getAllLessons();
    }
  }

  const data = generateLessons();
  lessons.length = 0;
  for (const item of data) {
    lessons.push(item);
  }
  saveLessons();
  return getAllLessons();
}

function getAllLessons() {
  return lessons.map((item) => ({ ...item }));
}

function getLessonById(id) {
  const item = lessons.find((item) => item.id === Number(id));
  if (!item) return null;
  return { ...item };
}

function addLesson(data) {
  const item = {
    id: Math.max(0, ...lessons.map((item) => item.id)) + 1,
    classId: data.classId,
    subjectId: data.subjectId,
    teacherId: data.teacherId,
    topicId: data.topicId,
    date: data.date,
    time: data.time,
    room: data.room,
  };

  lessons.push(item);
  saveLessons();
  return { ...item };
}

function updateLesson(id, data) {
  const index = lessons.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  lessons[index] = {
    ...lessons[index],
    ...data,
    id: lessons[index].id,
  };

  saveLessons();
  return { ...lessons[index] };
}

function deleteLesson(id) {
  const index = lessons.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  const item = lessons.splice(index, 1)[0];
  saveLessons();
  return { ...item };
}

function getSortedLessons(field = "id", order = "asc", limit) {
  const result = getAllLessons().sort((a, b) => {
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

function searchLessons(filters = {}) {
  let result = getSortedLessons(filters.sortBy, filters.order);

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

  if (filters.topicId !== undefined && filters.topicId !== "") {
    result = result.filter((item) => item.topicId === Number(filters.topicId));
  }

  if (filters.date !== undefined && filters.date !== "") {
    result = result.filter((item) => item.date === filters.date);
  }

  if (filters.time !== undefined && filters.time !== "") {
    result = result.filter((item) => item.time === filters.time);
  }

  if (filters.room !== undefined && filters.room !== "") {
    result = result.filter((item) => item.room === filters.room);
  }

  if (filters.q) {
    const query = filters.q.toLowerCase();
    result = result.filter((item) =>
      String(item.room || "")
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

loadLessons();

module.exports = {
  lessons,
  lessonsFile,
  createLesson,
  generateLessons,
  saveLessons,
  loadLessons,
  getAllLessons,
  getLessonById,
  addLesson,
  updateLesson,
  deleteLesson,
  getSortedLessons,
  searchLessons,
};
