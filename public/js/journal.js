function createClassCardHTML(item, count) {
  return `
    <article class="panel sheet">
      <h2>${escapeHtml(item.name)}</h2>
      <p>Учеников: ${count}</p>
      <p>Классный руководитель: ${escapeHtml(getName(schoolTeachers, item.teacherId))}</p>
      <a class="text-link" href="${escapeHtml(pageUrl("class", { classId: item.id }))}">Открыть класс</a>
    </article>`;
}

if (document.querySelector("#journalList")) {
  const journalList = document.querySelector("#journalList");
  let requestNumber = 0;

  async function loadJournal() {
    const current = ++requestNumber;
    try {
      beginLoading();
      await loadFilters();
      const params = getLessonParams();
      const lessons = await getJSON("/lesson?" + params);
      const classIds = lessons.items.map((item) => item.classId);
      if (!params.has("subjectId")) {
        const classParams = new URLSearchParams({ teacherId: params.get("teacherId") });
        if (params.has("classId")) classParams.set("id", params.get("classId"));
        const managed = await getJSON("/class?" + classParams);
        for (const item of managed.items) classIds.push(item.id);
      }
      const classes = schoolClasses.filter((item) => classIds.includes(item.id));
      let html = "";
      for (const item of classes) {
        const students = await getJSON("/student?classId=" + item.id);
        html += createClassCardHTML(item, students.count);
      }
      if (current !== requestNumber) return;
      journalList.innerHTML = html;
      finishLoading(classes.length);
    } catch (error) {
      if (current !== requestNumber) return;
      journalList.innerHTML = "";
      showError(error);
    }
  }
  bindFilterEvents(loadJournal);
  loadJournal();
}

if (document.querySelector("#studentsList")) {
  const studentsList = document.querySelector("#studentsList");
  const classLessonsList = document.querySelector("#classLessonsList");
  let requestNumber = 0;

  async function loadClass() {
    const current = ++requestNumber;
    try {
      beginLoading();
      await loadFilters();
      const params = getLessonParams();
      let classId = params.get("classId");
      if (!classId) {
        const lessons = await getJSON("/lesson?" + params);
        if (lessons.count === 0) {
          if (current === requestNumber) finishLoading(0);
          return;
        }
        classId = lessons.items[0].classId;
        params.set("classId", classId);
      }
      const schoolClass = (await getJSON("/class/" + encodeURIComponent(classId))).item;
      const students = await getJSON("/student?classId=" + encodeURIComponent(classId));
      const grades = await getJSON("/grade?" + params);
      const attendance = await getJSON("/attendance?" + params);
      const lessons = await getJSON("/lesson?" + params);
      if (current !== requestNumber) return;
      document.querySelector("#className").textContent = schoolClass.name;
      document.querySelector("#classTeacher").textContent = getName(schoolTeachers, schoolClass.teacherId);
      studentsList.innerHTML = students.items.map(function (student) {
        const marks = grades.items.filter((item) => item.studentId === student.id);
        const missed = attendance.items.filter((item) => item.studentId === student.id && item.status === "absent");
        return `
          <tr>
            <td>${escapeHtml(student.fullName)}</td>
            <td>${averageGrade(marks)}</td>
            <td>${marks.map((item) => escapeHtml(item.value)).join(", ") || "—"}</td>
            <td>${missed.length}</td>
          </tr>`;
      }).join("");
      classLessonsList.innerHTML = lessons.items.map((item) => createScheduleRowHTML(item)).join("");
      finishLoading(students.count);
    } catch (error) {
      if (current !== requestNumber) return;
      studentsList.innerHTML = "";
      classLessonsList.innerHTML = "";
      showError(error);
    }
  }
  bindFilterEvents(loadClass);
  loadClass();
}

if (document.querySelector("#lessonStudentsList")) {
  const lessonStudentsList = document.querySelector("#lessonStudentsList");

  async function loadLesson() {
    try {
      beginLoading();
      await loadFilters();
      const id = pageParams.get("id");
      if (!id) throw new Error("Выберите урок из расписания.");
      const lesson = (await getJSON("/lesson/" + encodeURIComponent(id))).item;
      const students = await getJSON("/student?classId=" + lesson.classId);
      const grades = await getJSON("/grade?lessonId=" + lesson.id);
      const attendance = await getJSON("/attendance?lessonId=" + lesson.id);
      const tasks = await getJSON("/homework?lessonId=" + lesson.id);

      document.querySelector("#lessonTitle").textContent = getName(schoolClasses, lesson.classId) + " · " + getName(schoolSubjects, lesson.subjectId);
      document.querySelector("#lessonDate").textContent = formatDate(lesson.date) + " · " + lesson.time;
      document.querySelector("#lessonRoom").textContent = lesson.room;
      document.querySelector("#lessonTopic").textContent = getName(schoolTopics, lesson.topicId);
      document.querySelector("#lessonTeacher").textContent = getName(schoolTeachers, lesson.teacherId);
      lessonStudentsList.innerHTML = students.items.map(function (student) {
        const entry = attendance.items.find((item) => item.studentId === student.id);
        const marks = grades.items.filter((item) => item.studentId === student.id);
        return `
          <tr>
            <td>${escapeHtml(student.fullName)}</td>
            <td>${entry ? escapeHtml(statusText(entry.status)) : "Не отмечено"}</td>
            <td>${marks.map((item) => escapeHtml(item.value)).join(", ") || "—"}</td>
            <td>${entry ? escapeHtml(entry.comment) : ""}</td>
          </tr>`;
      }).join("");
      document.querySelector("#lessonHomeworkList").innerHTML = tasks.items.map((item) => createHomeworkCardHTML(item)).join("");
      document.querySelector("#lessonHomeworkEmpty").hidden = tasks.count > 0;
      finishLoading(1);
    } catch (error) {
      showError(error);
    }
  }
  bindFilterEvents(loadLesson);
  loadLesson();
}
