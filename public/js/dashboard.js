if (document.querySelector("#dashboardLessonsList")) {
  const dashboardLessonsList = document.querySelector("#dashboardLessonsList");
  const dashboardHomeworkList = document.querySelector("#dashboardHomeworkList");
  let requestNumber = 0;

  async function loadDashboard() {
    const current = ++requestNumber;
    try {
      beginLoading();
      await loadFilters();
      const params = getLessonParams();
      const today = new Date();
      const todayString = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
      const lessonParams = new URLSearchParams(params);
      lessonParams.set("date", todayString);
      const lessons = await getJSON("/lesson?" + lessonParams);
      const taskParams = new URLSearchParams(params);
      taskParams.set("status", "open");
      taskParams.set("sortBy", "dueDate");
      taskParams.set("limit", "5");
      const tasks = await getJSON("/homework?" + taskParams);

      let gradesHTML = "";
      let summaryHTML = "";
      let classesHTML = "";
      let gradeAverage = "—";
      if (isTeacherPage) {
        const allLessons = await getJSON("/lesson?" + params);
        const classParams = new URLSearchParams({ teacherId: params.get("teacherId") });
        if (params.has("classId")) classParams.set("id", params.get("classId"));
        const managed = params.has("subjectId") ? { items: [] } : await getJSON("/class?" + classParams);
        const ids = allLessons.items.map((item) => item.classId);
        for (const item of managed.items) ids.push(item.id);
        const classes = schoolClasses.filter((item) => ids.includes(item.id));
        for (const item of classes) {
          const students = await getJSON("/student?classId=" + item.id);
          classesHTML += createClassCardHTML(item, students.count);
        }
      } else {
        const grades = await getJSON("/grade?" + getGradeParams());
        const allLessons = (await getJSON("/lesson?" + params)).items;
        gradeAverage = averageGrade(grades.items);
        grades.items.sort((a, b) => b.date.localeCompare(a.date));
        gradesHTML = grades.items.map(function (item) {
          const lesson = allLessons.find((lesson) => lesson.id === item.lessonId);
          const subject = lesson ? getName(schoolSubjects, lesson.subjectId) : "—";
          return `<tr><td>${formatDate(item.date)}</td><td>${escapeHtml(subject)}</td><td>${escapeHtml(item.value)}</td></tr>`;
        }).join("");
        for (const subject of schoolSubjects) {
          const marks = grades.items.filter(function (item) {
            const lesson = allLessons.find((lesson) => lesson.id === item.lessonId);
            return lesson && lesson.subjectId === subject.id;
          });
          if (marks.length) summaryHTML += `<tr><td>${escapeHtml(subject.name)}</td><td>${averageGrade(marks)}</td></tr>`;
        }
      }
      if (current !== requestNumber) return;
      document.querySelector("#todayDate").textContent = formatDate(todayString);
      dashboardLessonsList.innerHTML = lessons.items.map((item) => createScheduleRowHTML(item)).join("");
      dashboardHomeworkList.innerHTML = tasks.items.map((item) => createHomeworkCardHTML(item)).join("");
      document.querySelector("#todayLessonsEmpty").hidden = lessons.count > 0;
      document.querySelector("#dashboardHomeworkEmpty").hidden = tasks.count > 0;
      if (isTeacherPage) {
        document.querySelector("#dashboardClassesList").innerHTML = classesHTML;
        document.querySelector("#dashboardClassesEmpty").hidden = Boolean(classesHTML);
      } else {
        document.querySelector("#dashboardGradesList").innerHTML = gradesHTML;
        document.querySelector("#dashboardSubjectsSummary").innerHTML = summaryHTML;
        document.querySelector("#dashboardGradeAverage").textContent = gradeAverage;
        document.querySelector("#dashboardGradesEmpty").hidden = Boolean(gradesHTML);
      }
      finishLoading(1);
    } catch (error) {
      if (current !== requestNumber) return;
      showError(error);
    }
  }
  bindFilterEvents(loadDashboard);
  loadDashboard();
}
