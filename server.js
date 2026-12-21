const express = require("express");
const app = express();

const { PORT, publicPath } = require("./config/config");

const homeworkRouter = require("./routes/homework");
const studentRouter = require("./routes/students");
const teacherRouter = require("./routes/teachers");
const classRouter = require("./routes/classes");
const subjectRouter = require("./routes/subjects");
const topicRouter = require("./routes/topics");
const lessonRouter = require("./routes/lessons");
const gradeRouter = require("./routes/grades");
const attendanceRouter = require("./routes/attendance");
const materialRouter = require("./routes/materials");
const userRouter = require("./routes/users");

app.use(function (request, response, next) {
  console.log(request.method, request.url);
  next();
});

// проверка для ci/cd
app.get("/health", (request, response) => {
  response.json({ ok: true });
});

app.use(express.static(publicPath));
app.use(express.json());

app.use("/api/homework", homeworkRouter);
app.use("/api/students", studentRouter);
app.use("/api/teachers", teacherRouter);
app.use("/api/classes", classRouter);
app.use("/api/subjects", subjectRouter);
app.use("/api/topics", topicRouter);
app.use("/api/lessons", lessonRouter);
app.use("/api/grades", gradeRouter);
app.use("/api/attendance", attendanceRouter);
app.use("/api/materials", materialRouter);
app.use("/api/users", userRouter);

// Старые адреса оставлены, чтобы существующие запросы продолжали работать.
app.use("/homework", homeworkRouter);
app.use("/student", studentRouter);
app.use("/teacher", teacherRouter);
app.use("/class", classRouter);
app.use("/subject", subjectRouter);
app.use("/topic", topicRouter);
app.use("/lesson", lessonRouter);
app.use("/grade", gradeRouter);
app.use("/attendance", attendanceRouter);
app.use("/material", materialRouter);
app.use("/user", userRouter);

app.use(function (request, response) {
  response.status(404).json({
    ok: false,
    error: "Маршрут не найден",
  });
});

app.use(function (error, request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  let status = 500;
  let message = "Не удалось обработать запрос";

  if (error.status >= 400 && error.status < 500) {
    status = error.status;
    message = error.message;
  } else {
    console.error(error);
  }

  if (status === 400) {
    message = "Некорректный JSON или параметры запроса";
  }

  response.status(status).json({
    ok: false,
    error: message,
  });
});

const server = app.listen(PORT, function () {
  console.log(`http://localhost:${server.address().port}`);
});
