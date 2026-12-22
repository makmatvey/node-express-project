function createHomeworkCardHTML(item) {
  return `
    <article class="panel sheet" data-item="homework" data-id="${item.id}">
      <div class="section-head">
        <h2>${escapeHtml(getName(schoolSubjects, item.subjectId))} · ${escapeHtml(item.title)}</h2>
        <span class="status info">${escapeHtml(statusText(item.status))}</span>
      </div>
      <p class="muted">
        ${escapeHtml(getName(schoolClasses, item.classId))} · До ${formatDate(item.dueDate)} ·
        ${escapeHtml(getName(schoolTeachers, item.teacherId))}
      </p>
      <p>${escapeHtml(item.text)}</p>
      <a class="text-link" href="${escapeHtml(pageUrl("homework-detail", { id: item.id }))}">Открыть задание</a>
      ${isTeacherPage ? `<div class="form-actions">
        <a class="secondary-button" href="${escapeHtml(pageUrl("homework-edit", { id: item.id }))}">Изменить</a>
        <a class="secondary-button" href="${escapeHtml(pageUrl("homework-delete", { id: item.id }))}">Удалить</a>
      </div>` : ""}
    </article>`;
}

if (document.querySelector("#homeworkList")) {
  const homeworkList = document.querySelector("#homeworkList");
  let requestNumber = 0;

  async function loadHomework() {
    const current = ++requestNumber;
    try {
      beginLoading();
      await loadFilters();
      const params = getLessonParams();
      if (fieldValue("statusFilter")) params.set("status", fieldValue("statusFilter"));
      params.set("sortBy", "dueDate");
      const response = await fetch("/homework?" + params);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ошибка загрузки заданий");
      if (current !== requestNumber) return;
      homeworkList.innerHTML = data.items.map((item) => createHomeworkCardHTML(item)).join("");
      finishLoading(data.count);
    } catch (error) {
      if (current !== requestNumber) return;
      homeworkList.innerHTML = "";
      showError(error);
    }
  }

  bindFilterEvents(loadHomework);
  loadHomework();
}

if (document.querySelector("#homeworkDetail")) {
  async function loadHomeworkDetail() {
    try {
      beginLoading();
      await loadFilters();
      const id = pageParams.get("id");
      if (!id) throw new Error("Выберите задание из списка домашних заданий.");
      const data = await getJSON("/homework/" + encodeURIComponent(id));
      const item = data.item;
      document.querySelector("#homeworkTitle").textContent = item.title;
      document.querySelector("#homeworkSubject").textContent = getName(schoolSubjects, item.subjectId);
      document.querySelector("#homeworkClass").textContent = getName(schoolClasses, item.classId);
      document.querySelector("#homeworkStatus").textContent = statusText(item.status);
      document.querySelector("#homeworkText").textContent = item.text;
      document.querySelector("#homeworkLessonDate").textContent = formatDate(item.lessonDate);
      document.querySelector("#homeworkDueDate").textContent = formatDate(item.dueDate);
      document.querySelector("#homeworkTeacher").textContent = getName(schoolTeachers, item.teacherId);
      const materialLink = document.querySelector("#homeworkMaterial");
      materialLink.hidden = !item.materialId;
      if (item.materialId) materialLink.href = pageUrl("material", { id: item.materialId });
      finishLoading(1);
    } catch (error) {
      showError(error);
    }
  }
  bindFilterEvents(loadHomeworkDetail);
  loadHomeworkDetail();
}
