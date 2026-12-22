const { getStudentById } = require("../data/students/students");
const { getLessonById } = require("../data/lessons/lessons");

function checkJournalEntry(data) {
  if (!Number.isSafeInteger(data.studentId) || !Number.isSafeInteger(data.lessonId)) {
    return "Укажите числовые ID ученика и урока";
  }
  const student = getStudentById(data.studentId);
  const lesson = getLessonById(data.lessonId);
  if (!student || !lesson || student.classId !== lesson.classId) {
    return "Ученик должен учиться в классе выбранного урока";
  }
  if (data.comment !== undefined && (typeof data.comment !== "string" || data.comment.length > 1000)) {
    return "Комментарий должен быть строкой до 1000 символов";
  }
  return "";
}

function checkGrade(data) {
  const error = checkJournalEntry(data);
  if (error) return error;
  if (!Number.isInteger(data.value) || data.value < 1 || data.value > 10) {
    return "Оценка должна быть целым числом от 1 до 10";
  }
  if (typeof data.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data.date) ||
      !Number.isFinite(Date.parse(data.date)) || new Date(data.date).toISOString().slice(0, 10) !== data.date) {
    return "Укажите корректную дату оценки";
  }
  return "";
}

function checkAttendance(data) {
  const error = checkJournalEntry(data);
  if (error) return error;
  if (!["present", "absent", "late", "excused"].includes(data.status)) {
    return "Выберите допустимый статус посещаемости";
  }
  return "";
}

module.exports = { checkGrade, checkAttendance };
