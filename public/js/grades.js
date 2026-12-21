if (document.querySelector("#gradesList")) {
  const gradesList = document.querySelector("#gradesList");
  const subjectsSummary = document.querySelector("#subjectsSummary");
  let requestNumber = 0;

  async function loadGrades() {
    const current = ++requestNumber;
    try {
      beginLoading();
      await loadFilters();
      const params = getGradeParams();
      params.set("sortBy", "date");
      params.set("order", "desc");
      const response = await fetch("/grade?" + params);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ошибка загрузки оценок");
      const lessons = (await getJSON("/lesson?" + getLessonParams())).items;
      if (current !== requestNumber) return;

      gradesList.innerHTML = data.items.map(function (item) {
        const lesson = lessons.find((lesson) => lesson.id === item.lessonId);
        const subject = lesson ? getName(schoolSubjects, lesson.subjectId) : "—";
        return `<tr><td>${formatDate(item.date)}</td><td>${escapeHtml(subject)}</td><td>${escapeHtml(item.value)}</td><td>${escapeHtml(item.comment)}</td></tr>`;
      }).join("");

      let summaryHTML = "";
      for (const subject of schoolSubjects) {
        const marks = data.items.filter(function (item) {
          const lesson = lessons.find((lesson) => lesson.id === item.lessonId);
          return lesson && lesson.subjectId === subject.id;
        });
        if (marks.length > 0) {
          summaryHTML += `<tr><td>${escapeHtml(subject.name)}</td><td>${averageGrade(marks)}</td><td>${marks.length}</td></tr>`;
        }
      }
      subjectsSummary.innerHTML = summaryHTML;
      document.querySelector("#averageGrade").textContent = averageGrade(data.items);
      finishLoading(data.count);
    } catch (error) {
      if (current !== requestNumber) return;
      gradesList.innerHTML = "";
      subjectsSummary.innerHTML = "";
      showError(error);
    }
  }
  bindFilterEvents(loadGrades);
  loadGrades();
}
