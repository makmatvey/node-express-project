const express = require("express");
const app = express();

const { PORT, publicPath } = require("./config/config");

const homeworkRouter = require("./routes/homework");
const studentRouter = require("./routes/students");
const teacherRouter = require("./routes/teachers");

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

app.use("/homework", homeworkRouter);
app.use("/student", studentRouter);
app.use("/teacher", teacherRouter);

app.use(function (request, response) {
  response.status(404).json({
    ok: "false",
    error: "Маршрут не найден",
  });
});

const server = app.listen(PORT, function () {
  console.log(`http://localhost:${server.address().port}`);
});
