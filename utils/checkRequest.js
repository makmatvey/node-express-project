function checkBodyAndQuery(request, response, next) {
  // В query ожидаем обычные строки, без массивов и объектов.
  for (const key in request.query) {
    if (typeof request.query[key] !== "string") {
      response.status(400).json({
        ok: false,
        error: "Параметры запроса должны быть строками",
      });
      return;
    }
  }

  if (request.method === "POST" || request.method === "PUT") {
    const body = request.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      response.status(400).json({
        ok: false,
        error: "Ожидается JSON-объект в теле запроса",
      });
      return;
    }
  }

  next();
}

function checkId(request, response, next, id) {
  const number = Number(id);

  if (!/^\d+$/.test(id) || !Number.isSafeInteger(number) || number < 1) {
    response.status(400).json({
      ok: false,
      error: "ID должен быть положительным целым числом",
    });
    return;
  }

  next();
}

module.exports = { checkBodyAndQuery, checkId };
