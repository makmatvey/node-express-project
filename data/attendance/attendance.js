const fs = require("fs");
const path = require("path");
const { getRandom } = require("../../utils/utils");
const { getAllStudents } = require("../students/students");
const { getAllLessons } = require("../lessons/lessons");

const attendanceFile = path.join(__dirname, "attendance.json");
const attendance = [];

function createAttendance(
  index = Math.max(0, ...attendance.map((item) => item.id)),
) {
  const students = getAllStudents();
  if (students.length === 0) return null;
  const student = students[index % students.length];
  const lessons = getAllLessons().filter(
    (item) => item.classId === student.classId,
  );
  if (lessons.length === 0) return null;
  const lesson = lessons[Math.floor(index / students.length) % lessons.length];
  const statuses = ["absent", "late", "excused"];
  let status = "present";
  if (getRandom(1, 10) <= 2) {
    status = statuses[getRandom(0, statuses.length - 1)];
  }
  return {
    id: index + 1,
    studentId: student.id,
    lessonId: lesson.id,
    status: status,
    comment: "",
  };
}

function generateAttendance(count = 180) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом");
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = createAttendance(i);
    if (!item) break;
    result.push(item);
  }
  return result;
}

function saveAttendance() {
  fs.writeFileSync(attendanceFile, JSON.stringify(attendance, null, 2), "utf8");
}

function loadAttendance() {
  if (fs.existsSync(attendanceFile)) {
    const content = fs.readFileSync(attendanceFile, "utf8").trim();
    if (content !== "") {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error("В файле должен быть массив");
      }
      attendance.length = 0;
      for (const item of data) {
        attendance.push(item);
      }
      return getAllAttendance();
    }
  }

  const data = generateAttendance();
  attendance.length = 0;
  for (const item of data) {
    attendance.push(item);
  }
  saveAttendance();
  return getAllAttendance();
}

function getAllAttendance() {
  return attendance.map((item) => ({ ...item }));
}

function getAttendanceById(id) {
  const item = attendance.find((item) => item.id === Number(id));
  if (!item) return null;
  return { ...item };
}

function addAttendance(data) {
  const item = {
    id: Math.max(0, ...attendance.map((item) => item.id)) + 1,
    studentId: data.studentId,
    lessonId: data.lessonId,
    status: data.status,
    comment: data.comment || "",
  };

  attendance.push(item);
  saveAttendance();
  return { ...item };
}

function updateAttendance(id, data) {
  const index = attendance.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  attendance[index] = {
    ...attendance[index],
    ...data,
    id: attendance[index].id,
  };

  saveAttendance();
  return { ...attendance[index] };
}

function deleteAttendance(id) {
  const index = attendance.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  const item = attendance.splice(index, 1)[0];
  saveAttendance();
  return { ...item };
}

function getSortedAttendance(field = "id", order = "asc", limit) {
  const result = getAllAttendance().sort((a, b) => {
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

function searchAttendance(filters = {}) {
  let result = getSortedAttendance(filters.sortBy, filters.order);

  // Для фильтров журнала используем данные связанных уроков.
  if (filters.classId || filters.subjectId || filters.teacherId || filters.from || filters.to) {
    let lessons = getAllLessons();
    if (filters.classId) lessons = lessons.filter((item) => item.classId === Number(filters.classId));
    if (filters.subjectId) lessons = lessons.filter((item) => item.subjectId === Number(filters.subjectId));
    if (filters.teacherId) lessons = lessons.filter((item) => item.teacherId === Number(filters.teacherId));
    if (filters.from) lessons = lessons.filter((item) => item.date >= filters.from);
    if (filters.to) lessons = lessons.filter((item) => item.date <= filters.to);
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

  if (
    filters.status !== undefined &&
    filters.status !== "" &&
    filters.status !== "all"
  ) {
    result = result.filter((item) => item.status === filters.status);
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

  if (filters.limit !== undefined && filters.limit !== "") {
    return result.slice(0, Number(filters.limit));
  }
  return result;
}

loadAttendance();

module.exports = {
  attendance,
  attendanceFile,
  createAttendance,
  generateAttendance,
  saveAttendance,
  loadAttendance,
  getAllAttendance,
  getAttendanceById,
  addAttendance,
  updateAttendance,
  deleteAttendance,
  getSortedAttendance,
  searchAttendance,
};
