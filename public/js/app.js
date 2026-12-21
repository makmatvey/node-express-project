// Общие функции для страниц. Формы и таблицы находятся в HTML.
let schoolClasses = [];
let schoolSubjects = [];
let schoolTeachers = [];
let schoolTopics = [];
let schoolStudents = [];
let filtersLoaded = false;

const pageParams = new URLSearchParams(location.search);
const isTeacherPage = document.body.dataset.role === "teacher" ||
  (document.body.dataset.role === "shared" && pageParams.get("view") === "teacher");

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDate(value) {
  if (!value) return "—";
  return new Date(value + "T00:00:00").toLocaleDateString("ru-RU");
}

function getName(items, id) {
  const item = items.find((item) => item.id === Number(id));
  if (!item) return "—";
  return item.name || item.fullName || item.title;
}

function averageGrade(items) {
  if (items.length === 0) return "—";
  let sum = 0;
  for (const item of items) sum += Number(item.value);
  return (sum / items.length).toFixed(1);
}

function statusText(value) {
  const names = {
    open: "Открыто", done: "Выполнено", present: "Присутствует",
    absent: "Отсутствует", late: "Опоздал", excused: "Уважительная причина",
  };
  return names[value] || value;
}

async function getJSON(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Ошибка загрузки данных");
  return result;
}

function fillSelect(id, items, all) {
  const select = document.querySelector("#" + id);
  if (!select) return;
  select.innerHTML = all ? '<option value="">Все</option>' : "";
  for (const item of items) {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name || item.fullName || item.title;
    if (id === "studentFilter") option.textContent += " · " + getName(schoolClasses, item.classId);
    select.append(option);
  }
  const selected = pageParams.get(select.name);
  if (selected) {
    if (!items.some((item) => String(item.id) === selected)) {
      const option = document.createElement("option");
      option.value = selected;
      option.textContent = "Запись не найдена";
      select.append(option);
    }
    select.value = selected;
  }
}

async function loadFilters() {
  if (filtersLoaded) return;

  // Это справочники для подписей и выпадающих списков, а не все данные проекта.
  schoolClasses = (await getJSON("/class")).items;
  schoolSubjects = (await getJSON("/subject")).items;
  schoolTeachers = (await getJSON("/teacher")).items;
  if (document.querySelector("#scheduleList, #diaryList, #classLessonsList, #lessonTopic, #materialTopic, #dashboardLessonsList")) {
    schoolTopics = (await getJSON("/topic")).items;
  }

  if (!isTeacherPage && document.querySelector("#studentFilter")) {
    schoolStudents = (await getJSON("/student")).items;
    fillSelect("studentFilter", schoolStudents, false);
  } else if (!isTeacherPage) {
    const id = pageParams.get("studentId") || "1";
    schoolStudents = [(await getJSON("/student/" + encodeURIComponent(id))).item];
  }
  fillSelect("teacherFilter", schoolTeachers, false);
  fillSelect("classFilter", schoolClasses, true);
  fillSelect("subjectFilter", schoolSubjects, true);

  const form = document.querySelector("#filterForm");
  if (form) {
    for (const input of form.querySelectorAll("input, select")) {
      if (pageParams.has(input.name)) input.value = pageParams.get(input.name);
    }
  }
  const studentField = document.querySelector("#studentField");
  const teacherField = document.querySelector("#teacherField");
  const classField = document.querySelector("#classField");
  if (studentField) studentField.hidden = isTeacherPage;
  if (teacherField) teacherField.hidden = !isTeacherPage;
  if (classField) classField.hidden = !isTeacherPage;
  filtersLoaded = true;
}

function fieldValue(id) {
  const field = document.querySelector("#" + id);
  return field ? field.value : "";
}

function getLessonParams() {
  const params = new URLSearchParams();
  const fields = { classId: "classFilter", subjectId: "subjectFilter", from: "fromDate", to: "toDate" };
  for (const key in fields) {
    const value = fieldValue(fields[key]);
    if (value) params.set(key, value);
  }
  if (isTeacherPage) {
    const teacherId = fieldValue("teacherFilter") || pageParams.get("teacherId") || "1";
    if (!schoolTeachers.some((item) => item.id === Number(teacherId))) throw new Error("Учитель не найден. Измените выбор.");
    params.set("teacherId", teacherId);
  } else {
    const student = schoolStudents.find((item) => item.id === Number(fieldValue("studentFilter")));
    if (!student) throw new Error("Ученик не найден. Измените выбор.");
    params.set("classId", student.classId);
  }
  return params;
}

function getGradeParams() {
  const params = getLessonParams();
  if (!isTeacherPage) params.set("studentId", fieldValue("studentFilter"));
  return params;
}

function pageUrl(page, values = {}) {
  const query = new URLSearchParams();
  const studentId = fieldValue("studentFilter") || pageParams.get("studentId");
  const teacherId = fieldValue("teacherFilter") || pageParams.get("teacherId");
  if (studentId) query.set("studentId", studentId);
  if (teacherId) query.set("teacherId", teacherId);
  if (["subjects", "material", "homework-detail"].includes(page)) {
    query.set("view", isTeacherPage ? "teacher" : "student");
  }
  for (const key in values) query.set(key, values[key]);
  return `/html/${page}.html?${query}`;
}

function updateProfile() {
  let person;
  let description;
  if (isTeacherPage) {
    const id = fieldValue("teacherFilter") || pageParams.get("teacherId") || "1";
    person = schoolTeachers.find((item) => item.id === Number(id));
    if (person) description = "Учитель · " + getName(schoolSubjects, person.subjectId);
  } else {
    const id = fieldValue("studentFilter") || pageParams.get("studentId") || "1";
    person = schoolStudents.find((item) => item.id === Number(id));
    if (person) description = "Ученик · " + getName(schoolClasses, person.classId);
  }
  if (!person) return;
  document.querySelector(".profile-name").textContent = person.fullName;
  document.querySelector(".profile-meta").textContent = description;
  document.querySelector(".profile .avatar").textContent = person.fullName.split(" ").map((part) => part[0]).slice(0, 2).join("");
  document.querySelector("#pageSubtitle").textContent = person.fullName + " · " + description;
}

function updateLinks() {
  const studentId = fieldValue("studentFilter") || pageParams.get("studentId");
  const teacherId = fieldValue("teacherFilter") || pageParams.get("teacherId");
  for (const link of document.querySelectorAll("a[href]")) {
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || (!url.pathname.endsWith(".html") && url.pathname !== "/")) continue;
    if (studentId) url.searchParams.set("studentId", studentId);
    if (teacherId) url.searchParams.set("teacherId", teacherId);
    if (["subjects.html", "material.html", "homework-detail.html"].some((file) => url.pathname.endsWith(file))) {
      url.searchParams.set("view", isTeacherPage ? "teacher" : "student");
    }
    link.href = url.pathname + url.search + url.hash;
  }
}

function beginLoading() {
  document.querySelector("#status").textContent = "Загрузка…";
  document.querySelector("#status").setAttribute("role", "status");
  document.querySelector("#results").hidden = true;
  document.querySelector("#emptyState").hidden = true;
  document.querySelector("#retryButton").hidden = true;
  document.querySelector("#resultsCount").textContent = "";
}

function finishLoading(count) {
  document.querySelector("#status").textContent = "";
  document.querySelector("#results").hidden = count === 0;
  document.querySelector("#emptyState").hidden = count !== 0;
  document.querySelector("#resultsCount").textContent = "Найдено: " + count;
  updateProfile();
  updateLinks();
}

function showError(error) {
  let message = error.message;
  if (error.name === "TypeError" || error.name === "TimeoutError") {
    message = "Не удалось связаться с сервером. Повторите загрузку.";
  }
  document.querySelector("#status").textContent = message;
  document.querySelector("#status").setAttribute("role", "alert");
  document.querySelector("#results").hidden = true;
  document.querySelector("#retryButton").hidden = false;
}

function bindFilterEvents(load) {
  const form = document.querySelector("#filterForm");
  if (form) {
    function saveFilters() {
      const params = new URLSearchParams(location.search);
      for (const [key, value] of new FormData(form)) {
        if (key === "teacherId" && !isTeacherPage) continue;
        if (key === "studentId" && isTeacherPage) continue;
        if (value) params.set(key, value);
        else params.delete(key);
      }
      history.replaceState(null, "", location.pathname + "?" + params);
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      saveFilters();
      load();
    });
    form.addEventListener("reset", function () {
      setTimeout(function () {
        saveFilters();
        load();
      }, 0);
    });
  }
  document.querySelector("#retryButton").addEventListener("click", load);
  window.addEventListener("pageshow", function (event) { if (event.persisted) load(); });
}
