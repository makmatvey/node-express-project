const homeworkForm = document.querySelector("#homeworkForm");
const manageStatus = document.querySelector("#manageStatus");
const reloadHomework = document.querySelector("#reloadHomework");
const deleteButton = document.querySelector("#deleteHomework");
const homeworkId = pageParams.get("id");
const editingHomework = location.pathname.endsWith("homework-edit.html");
let homeworkLessons = [];

async function sendHomework(url, method, data) {
  const response = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Не удалось сохранить изменения");
  return result;
}

async function loadHomeworkForm() {
  reloadHomework.hidden = true;
  manageStatus.textContent = "Загрузка…";
  try {
    for (const link of document.querySelectorAll(".homework-back")) {
      link.href = pageUrl("teacher-homework");
    }
    if ((editingHomework || deleteButton) && !homeworkId) {
      throw new Error("Выберите задание из списка домашних заданий.");
    }
    const item = homeworkId ? (await getJSON("/homework/" + encodeURIComponent(homeworkId))).item : null;
    if (deleteButton) {
      document.querySelector("#deleteTitle").textContent = item.title;
      document.querySelector("#deleteText").textContent = item.text + " · До " + formatDate(item.dueDate);
      document.querySelector("#deletePanel").hidden = false;
    } else {
      schoolClasses = (await getJSON("/class")).items;
      schoolSubjects = (await getJSON("/subject")).items;
      schoolTeachers = (await getJSON("/teacher")).items;
      homeworkLessons = (await getJSON("/lesson?sortBy=date&order=desc")).items;
      const select = document.querySelector("#homeworkLesson");
      select.innerHTML = '<option value="">Выберите урок</option>';
      for (const lesson of homeworkLessons) {
        const option = document.createElement("option");
        option.value = lesson.id;
        option.textContent = formatDate(lesson.date) + " · " + lesson.time + " · " +
          getName(schoolClasses, lesson.classId) + " · " + getName(schoolSubjects, lesson.subjectId) +
          " · " + getName(schoolTeachers, lesson.teacherId);
        select.append(option);
      }
      if (item) {
        for (const key of ["lessonId", "title", "dueDate", "text", "status"]) {
          homeworkForm.elements[key].value = item[key];
        }
      } else if (pageParams.has("lessonId")) {
        select.value = pageParams.get("lessonId");
      }
      homeworkForm.hidden = false;
      if (!homeworkLessons.length) throw new Error("В расписании нет уроков. Сначала добавьте урок через API.");
    }
    manageStatus.textContent = "";
  } catch (error) {
    manageStatus.textContent = error.message;
    reloadHomework.hidden = false;
  }
}

if (homeworkForm) {
  homeworkForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const button = homeworkForm.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      const fields = homeworkForm.elements;
      const lesson = homeworkLessons.find((item) => item.id === Number(fields.lessonId.value));
      if (!lesson) throw new Error("Выберите урок из списка.");
      const data = {
        lessonId: lesson.id, classId: lesson.classId, subjectId: lesson.subjectId,
        teacherId: lesson.teacherId, lessonDate: lesson.date,
        title: fields.title.value.trim(), text: fields.text.value.trim(),
        dueDate: fields.dueDate.value, status: fields.status.value,
      };
      if (!data.title || !data.text) throw new Error("Заполните название и текст задания.");
      if (data.dueDate < lesson.date) throw new Error("Срок выполнения не может быть раньше урока.");
      manageStatus.textContent = "Сохранение…";
      await sendHomework(editingHomework ? "/homework/" + encodeURIComponent(homeworkId) : "/homework", editingHomework ? "PUT" : "POST", data);
      location.href = pageUrl("teacher-homework", { teacherId: lesson.teacherId });
    } catch (error) {
      manageStatus.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
}

if (deleteButton) {
  deleteButton.addEventListener("click", async function () {
    deleteButton.disabled = true;
    try {
      manageStatus.textContent = "Удаление…";
      await sendHomework("/homework/" + encodeURIComponent(homeworkId), "DELETE");
      location.href = pageUrl("teacher-homework");
    } catch (error) {
      manageStatus.textContent = error.message;
      deleteButton.disabled = false;
    }
  });
}

reloadHomework.addEventListener("click", loadHomeworkForm);
loadHomeworkForm();
