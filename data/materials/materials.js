const fs = require("fs");
const path = require("path");
const { getAllTopics } = require("../topics/topics");
const { getAllClasses } = require("../classes/classes");
const { getAllTeachers } = require("../teachers/teachers");

const materialsFile = path.join(__dirname, "materials.json");
const materials = [];

function createMaterial(
  index = Math.max(0, ...materials.map((item) => item.id)),
) {
  const topics = getAllTopics();
  const classes = getAllClasses();
  if (topics.length === 0 || classes.length === 0) return null;
  const topic = topics[index % topics.length];
  const teachers = getAllTeachers().filter(
    (item) => item.subjectId === topic.subjectId,
  );
  if (teachers.length === 0) return null;
  return {
    id: index + 1,
    title: "Материал: " + topic.title,
    description: "Определения, примеры и вопросы для самопроверки.",
    type: "notes",
    subjectId: topic.subjectId,
    topicId: topic.id,
    teacherId: teachers[0].id,
    classId: classes[index % classes.length].id,
    url: "",
  };
}

function generateMaterials(count = 15) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом");
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = createMaterial(i);
    if (!item) break;
    result.push(item);
  }
  return result;
}

function saveMaterials() {
  fs.writeFileSync(materialsFile, JSON.stringify(materials, null, 2), "utf8");
}

function loadMaterials() {
  if (fs.existsSync(materialsFile)) {
    const content = fs.readFileSync(materialsFile, "utf8").trim();
    if (content !== "") {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error("В файле должен быть массив");
      }
      materials.length = 0;
      for (const item of data) {
        materials.push(item);
      }
      return getAllMaterials();
    }
  }

  const data = generateMaterials();
  materials.length = 0;
  for (const item of data) {
    materials.push(item);
  }
  saveMaterials();
  return getAllMaterials();
}

function getAllMaterials() {
  return materials.map((item) => ({ ...item }));
}

function getMaterialById(id) {
  const item = materials.find((item) => item.id === Number(id));
  if (!item) return null;
  return { ...item };
}

function addMaterial(data) {
  const item = {
    id: Math.max(0, ...materials.map((item) => item.id)) + 1,
    title: data.title,
    description: data.description || "",
    type: data.type,
    subjectId: data.subjectId,
    topicId: data.topicId,
    teacherId: data.teacherId,
    classId: data.classId,
    url: data.url || "",
  };

  materials.push(item);
  saveMaterials();
  return { ...item };
}

function updateMaterial(id, data) {
  const index = materials.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  materials[index] = {
    ...materials[index],
    ...data,
    id: materials[index].id,
  };

  saveMaterials();
  return { ...materials[index] };
}

function deleteMaterial(id) {
  const index = materials.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  const item = materials.splice(index, 1)[0];
  saveMaterials();
  return { ...item };
}

function getSortedMaterials(field = "id", order = "asc", limit) {
  const result = getAllMaterials().sort((a, b) => {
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

function searchMaterials(filters = {}) {
  let result = getSortedMaterials(filters.sortBy, filters.order);

  if (filters.id !== undefined && filters.id !== "") {
    result = result.filter((item) => item.id === Number(filters.id));
  }

  if (filters.title !== undefined && filters.title !== "") {
    result = result.filter((item) => item.title === filters.title);
  }

  if (filters.description !== undefined && filters.description !== "") {
    result = result.filter((item) => item.description === filters.description);
  }

  if (filters.type !== undefined && filters.type !== "") {
    result = result.filter((item) => item.type === filters.type);
  }

  if (filters.subjectId !== undefined && filters.subjectId !== "") {
    result = result.filter(
      (item) => item.subjectId === Number(filters.subjectId),
    );
  }

  if (filters.topicId !== undefined && filters.topicId !== "") {
    result = result.filter((item) => item.topicId === Number(filters.topicId));
  }

  if (filters.teacherId !== undefined && filters.teacherId !== "") {
    result = result.filter(
      (item) => item.teacherId === Number(filters.teacherId),
    );
  }

  if (filters.classId !== undefined && filters.classId !== "") {
    result = result.filter((item) => item.classId === Number(filters.classId));
  }

  if (filters.url !== undefined && filters.url !== "") {
    result = result.filter((item) => item.url === filters.url);
  }

  if (filters.q) {
    const query = filters.q.toLowerCase();
    result = result.filter(
      (item) =>
        String(item.title || "")
          .toLowerCase()
          .includes(query) ||
        String(item.description || "")
          .toLowerCase()
          .includes(query),
    );
  }

  if (filters.limit !== undefined && filters.limit !== "") {
    return result.slice(0, Number(filters.limit));
  }
  return result;
}

loadMaterials();

module.exports = {
  materials,
  materialsFile,
  createMaterial,
  generateMaterials,
  saveMaterials,
  loadMaterials,
  getAllMaterials,
  getMaterialById,
  addMaterial,
  updateMaterial,
  deleteMaterial,
  getSortedMaterials,
  searchMaterials,
};
