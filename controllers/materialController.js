const path = require("path");

const {
  getAllMaterials,
  getMaterialById,
  addMaterial,
  deleteMaterial,
  updateMaterial,
  getSortedMaterials,
  searchMaterials,
} = require("../data/materials/materials");

function getMaterialsPage(request, response) {
  response.sendFile(path.join(__dirname, "..", "public", "html", "materials.html"));
}

function getMaterialsJSON(request, response) {
  const items = getAllMaterials();

  response.json({
    count: items.length,
    items: items,
  });
}

function getMaterialByIdHandler(request, response) {
  const id = request.params.id;

  const material = getMaterialById(id);

  if (!material) {
    response.status(404).json({
      ok: false,
      error: "Материал с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    item: material,
  });
}

function updateMaterialHandler(request, response) {
  const id = request.params.id;
  const body = request.body;

  const material = updateMaterial(id, body);

  if (!material) {
    response.status(404).json({
      ok: false,
      error: "Материал с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Материал с ID ${id} успешно обновлён`,
    item: material,
  });
}

function deleteMaterialHandler(request, response) {
  const id = request.params.id;

  const material = deleteMaterial(id);

  if (!material) {
    response.status(404).json({
      ok: false,
      error: "Материал с таким ID не найден",
    });

    return;
  }

  response.json({
    ok: true,
    message: `Материал с ID ${id} успешно удалён`,
  });
}

function getSortedMaterialsHandler(request, response) {
  const items = getSortedMaterials(
    request.query.sortBy,
    request.query.order,
    request.query.limit,
  );

  response.json({
    count: items.length,
    items: items,
  });
}

function searchMaterialsHandler(request, response) {
  const items = searchMaterials(request.query);

  response.json({
    count: items.length,
    items,
  });
}

function createMaterialHandler(request, response) {
  const body = request.body || {};

  if (
    !body.title ||
    !body.type ||
    !body.subjectId ||
    !body.topicId ||
    !body.teacherId ||
    !body.classId
  ) {
    response.status(400).json({
      ok: false,
      error: "Нужны поля title, type, subjectId, topicId, teacherId, classId",
    });
    return;
  }

  const material = addMaterial(body);

  response.status(201).json({
    ok: true,
    message: "Материал создан",
    item: material,
  });
}

module.exports = {
  getMaterialsPage,
  getMaterialsJSON,
  getMaterialByIdHandler,
  updateMaterialHandler,
  deleteMaterialHandler,
  getSortedMaterialsHandler,
  searchMaterialsHandler,
  createMaterialHandler,
};

