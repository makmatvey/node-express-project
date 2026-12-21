function createScheduleRowHTML(item) {
  let subject = escapeHtml(getName(schoolSubjects, item.subjectId));
  if (isTeacherPage) {
    subject = `<a class="text-link" href="${escapeHtml(pageUrl("lesson", { id: item.id }))}">${subject}</a>`;
  }
  return `
    <tr>
      <td>${formatDate(item.date)}</td>
      <td>${escapeHtml(item.time)}</td>
      <td>${escapeHtml(getName(schoolClasses, item.classId))}</td>
      <td>${subject}<br><span class="muted">${escapeHtml(getName(schoolTopics, item.topicId))}</span></td>
      <td>${escapeHtml(getName(schoolTeachers, item.teacherId))}</td>
      <td>${escapeHtml(item.room)}</td>
    </tr>`;
}

if (document.querySelector("#scheduleList")) {
  const scheduleList = document.querySelector("#scheduleList");
  let requestNumber = 0;

  async function loadSchedule() {
    const current = ++requestNumber;
    try {
      beginLoading();
      await loadFilters();
      const params = getLessonParams();
      params.set("sortBy", "date");
      const response = await fetch("/lesson?" + params);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ошибка загрузки расписания");
      if (current !== requestNumber) return;
      scheduleList.innerHTML = data.items.map((item) => createScheduleRowHTML(item)).join("");
      finishLoading(data.count);
    } catch (error) {
      if (current !== requestNumber) return;
      scheduleList.innerHTML = "";
      showError(error);
    }
  }
  bindFilterEvents(loadSchedule);
  loadSchedule();
}

if (document.querySelector("#diaryList")) {
  const diaryList = document.querySelector("#diaryList");
  let requestNumber = 0;

  async function loadDiary() {
    const current = ++requestNumber;
    try {
      beginLoading();
      await loadFilters();
      const params = getLessonParams();
      params.set("sortBy", "date");
      const lessons = await getJSON("/lesson?" + params);
      const grades = await getJSON("/grade?" + getGradeParams());
      // Здесь нужны задания к урокам, поэтому не фильтруем их по сроку сдачи.
      params.delete("from");
      params.delete("to");
      const homework = await getJSON("/homework?" + params);
      if (current !== requestNumber) return;

      diaryList.innerHTML = lessons.items.map(function (lesson) {
        const tasks = homework.items.filter((item) => item.lessonId === lesson.id);
        const marks = grades.items.filter((item) => item.lessonId === lesson.id);
        const taskLinks = tasks.map((item) =>
          `<a class="text-link" href="${escapeHtml(pageUrl("homework-detail", { id: item.id }))}">${escapeHtml(item.title)}</a>`).join("<br>");
        return `
          <tr>
            <td>${formatDate(lesson.date)}</td>
            <td>${escapeHtml(lesson.time)}</td>
            <td>${escapeHtml(getName(schoolSubjects, lesson.subjectId))}<br>${escapeHtml(getName(schoolTopics, lesson.topicId))}</td>
            <td>${taskLinks || "—"}</td>
            <td>${marks.map((item) => escapeHtml(item.value)).join(", ") || "—"}</td>
          </tr>`;
      }).join("");
      finishLoading(lessons.count);
    } catch (error) {
      if (current !== requestNumber) return;
      diaryList.innerHTML = "";
      showError(error);
    }
  }
  bindFilterEvents(loadDiary);
  loadDiary();
}
