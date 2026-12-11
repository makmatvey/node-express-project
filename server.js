const express = require("express");
const app = express();

const { PORT, publicPath } = require("./config/config");
const { error } = require("node:console");

app.use(function (request, response, next) {
  console.log(request.method, request.url);
  next();
});

app.use(express.static(publicPath));
app.use(express.json());

app.use(function (request, response) {
  response.status(404).json({
    ok: "false",
    error: "Маршрут не найден",
  });
});

app.listen(PORT, function () {
  console.log(`http://localhost:${PORT}`);
});
