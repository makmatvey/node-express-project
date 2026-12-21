function createMaterialCardHTML(item) {
  const types = { notes: "Конспект", textbook: "Учебник", video: "Видео", link: "Ссылка" };
  return `
    <article class="panel sheet">
      <h2>${escapeHtml(item.title)}</h2>
      <p class="muted">${escapeHtml(getName(schoolSubjects, item.subjectId))} · ${escapeHtml(getName(schoolClasses, item.classId))} · ${escapeHtml(types[item.type] || item.type)}</p>
      <p>${escapeHtml(item.description)}</p>
      <a class="text-link" href="${escapeHtml(pageUrl("material", { id: item.id }))}">Открыть материал</a>
    </article>`;
}

if (document.querySelector("#materialsList")) {
  const materialsList = document.querySelector("#materialsList");
  let requestNumber = 0;

  async function loadMaterials() {
    const current = ++requestNumber;
    try {
      beginLoading();
      await loadFilters();
      const params = getLessonParams();
      const response = await fetch("/material?" + params);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ошибка загрузки материалов");
      if (current !== requestNumber) return;
      materialsList.innerHTML = data.items.map((item) => createMaterialCardHTML(item)).join("");
      finishLoading(data.count);
    } catch (error) {
      if (current !== requestNumber) return;
      materialsList.innerHTML = "";
      showError(error);
    }
  }
  bindFilterEvents(loadMaterials);
  loadMaterials();
}

if (document.querySelector("#materialDetail")) {
  async function loadMaterialDetail() {
    try {
      beginLoading();
      await loadFilters();
      const id = pageParams.get("id");
      if (!id) throw new Error("Выберите материал из списка.");
      const data = await getJSON("/material/" + encodeURIComponent(id));
      const item = data.item;
      document.querySelector("#materialTitle").textContent = item.title;
      document.querySelector("#materialText").textContent = item.description;
      document.querySelector("#materialSubject").textContent = getName(schoolSubjects, item.subjectId);
      document.querySelector("#materialTopic").textContent = getName(schoolTopics, item.topicId);
      document.querySelector("#materialTeacher").textContent = getName(schoolTeachers, item.teacherId);
      document.querySelector("#materialClass").textContent = getName(schoolClasses, item.classId);

      const link = document.querySelector("#materialLink");
      link.hidden = true;
      document.querySelector("#missingLink").hidden = false;
      try {
        const url = new URL(item.url);
        if (url.protocol === "http:" || url.protocol === "https:") {
          link.href = url.href;
          link.hidden = false;
          document.querySelector("#missingLink").hidden = true;
        }
      } catch {
        // Если ссылки нет, оставляем текстовое сообщение.
      }
      finishLoading(1);
    } catch (error) {
      showError(error);
    }
  }
  bindFilterEvents(loadMaterialDetail);
  loadMaterialDetail();
}
