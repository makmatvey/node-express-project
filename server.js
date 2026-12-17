const express = require("express");
const app = express();

const { PORT, publicPath } = require("./config/config");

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

app.use(function (request, response) {
  response.status(404).json({
    ok: "false",
    error: "Маршрут не найден",
  });
});

const server = app.listen(PORT, function () {
  console.log(`http://localhost:${server.address().port}`);
});
