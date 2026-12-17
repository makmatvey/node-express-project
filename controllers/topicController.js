const path = require("path");

const {
  getAllTopics,
  getTopicById,
  addTopic,
  deleteTopic,
  updateTopic,
  getSortedTopics,
  searchTopics,
} = require("../data/topics/topics");

function getTopicsPage(request, response) {
  response.sendFile(path.join(__dirname, "..", "public", "html", "subjects.html"));
}

function getTopicsJSON(request, response) {
  const items = getAllTopics();

  response.json({
    count: items.length,
    items: items,
  });
}

function getTopicByIdHandler(request, response) {
  const id = request.params.id;

  const topic = getTopicById(id);

  if (!topic) {
    response.status(404).json({
      ok: false,
      error: "Тема с таким ID не найдена",
    });

    return;
  }

  response.json({
    ok: true,
    item: topic,
  });
}

function updateTopicHandler(request, response) {
  const id = request.params.id;
  const body = request.body;

  const topic = updateTopic(id, body);

  if (!topic) {
    response.status(404).json({
      ok: false,
      error: "Тема с таким ID не найдена",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Тема с ID ${id} успешно обновлена`,
    item: topic,
  });
}

function deleteTopicHandler(request, response) {
  const id = request.params.id;

  const topic = deleteTopic(id);

  if (!topic) {
    response.status(404).json({
      ok: false,
      error: "Тема с таким ID не найдена",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Тема с ID ${id} успешно удалена`,
  });
}

function getSortedTopicsHandler(request, response) {
  const items = getSortedTopics(
    request.query.sortBy,
    request.query.order,
    request.query.limit,
  );

  response.json({
    count: items.length,
    items: items,
  });
}

function searchTopicsHandler(request, response) {
  const items = searchTopics(request.query);

  response.json({
    count: items.length,
    items,
  });
}

function createTopicHandler(request, response) {
  const body = request.body || {};

  if (
    !body.title ||
    !body.subjectId
  ) {
    response.status(400).json({
      ok: false,
      error: "Нужны поля title, subjectId",
    });
    return;
  }

  const topic = addTopic(body);

  response.status(201).json({
    ok: true,
    message: "Тема создана",
    item: topic,
  });
}

module.exports = {
  getTopicsPage,
  getTopicsJSON,
  getTopicByIdHandler,
  updateTopicHandler,
  deleteTopicHandler,
  getSortedTopicsHandler,
  searchTopicsHandler,
  createTopicHandler,
};

