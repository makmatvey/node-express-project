function createGradeFormHTML(studentId, lesson, grade) {
  return `<form class="journal-form stack" data-resource="grade" data-id="${grade ? grade.id : ""}"
      data-student-id="${studentId}" data-lesson-id="${lesson.id}" data-date="${lesson.date}">
    <label class="field"><span>${grade ? "Оценка" : "Новая оценка"}</span>
      <input name="value" type="number" min="1" max="10" step="1" required value="${grade ? grade.value : ""}"></label>
    <label class="field"><span>Комментарий к оценке</span>
      <input name="comment" maxlength="1000" value="${escapeHtml(grade ? grade.comment : "")}"></label>
    <div class="form-actions"><button type="submit" class="secondary-button">${grade ? "Сохранить" : "Добавить"}</button>
      ${grade ? '<button type="button" class="secondary-button" data-delete-grade>Удалить</button>' : ""}</div>
    <p class="small" role="status" aria-live="polite"></p>
  </form>`;
}

function createAttendanceFormHTML(studentId, lesson, entry) {
  const statuses = { "": "Не отмечено", present: "Присутствует", absent: "Отсутствует", late: "Опоздал", excused: "Уважительная причина" };
  const options = Object.entries(statuses).map(([value, label]) =>
    `<option value="${value}"${value === (entry ? entry.status : "") ? " selected" : ""}>${label}</option>`).join("");
  return `<form class="journal-form stack" data-resource="attendance" data-id="${entry ? entry.id : ""}"
      data-student-id="${studentId}" data-lesson-id="${lesson.id}">
    <label class="field"><span>Посещаемость</span><select name="status">${options}</select></label>
    <label class="field"><span>Комментарий к посещаемости</span>
      <input name="comment" maxlength="1000" value="${escapeHtml(entry ? entry.comment : "")}"></label>
    <button type="submit" class="secondary-button">Сохранить посещаемость</button>
    <p class="small" role="status" aria-live="polite"></p>
  </form>`;
}

async function saveJournalForm(form, deletingGrade = false) {
  const status = form.querySelector('[role="status"]');
  const buttons = form.querySelectorAll("button");
  for (const button of buttons) button.disabled = true;
  try {
    const resource = form.dataset.resource;
    const id = form.dataset.id;
    let method = id ? "PUT" : "POST";
    const data = {
      studentId: Number(form.dataset.studentId), lessonId: Number(form.dataset.lessonId),
      comment: form.elements.comment.value.trim(),
    };
    if (resource === "grade") {
      data.value = Number(form.elements.value.value);
      data.date = form.dataset.date;
      if (deletingGrade) method = "DELETE";
      else if (!Number.isInteger(data.value) || data.value < 1 || data.value > 10) {
        throw new Error("Введите целую оценку от 1 до 10");
      }
    } else {
      data.status = form.elements.status.value;
      if (!data.status) {
        if (!id) {
          status.textContent = "Выберите статус посещаемости";
          return;
        }
        method = "DELETE";
      }
    }
    status.textContent = "Сохранение…";
    const response = await fetch("/" + resource + (id ? "/" + id : ""), {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: method === "DELETE" ? undefined : JSON.stringify(data),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Не удалось сохранить запись");
    if (resource === "grade" && method === "DELETE") {
      form.remove();
    } else if (resource === "grade" && method === "POST") {
      form.insertAdjacentHTML("beforebegin", createGradeFormHTML(data.studentId, { id: data.lessonId, date: data.date }, result.item));
      form.reset();
      status.textContent = "Оценка добавлена";
    } else {
      form.dataset.id = method === "DELETE" ? "" : String(result.item.id);
      if (method === "DELETE") form.elements.comment.value = "";
      status.textContent = "Сохранено";
    }
  } catch (error) {
    status.textContent = error.message;
  } finally {
    for (const button of buttons) button.disabled = false;
  }
}

const journalTable = document.querySelector("#lessonStudentsList");
if (journalTable) {
  journalTable.addEventListener("submit", function (event) {
    const form = event.target.closest(".journal-form");
    if (!form) return;
    event.preventDefault();
    saveJournalForm(form);
  });
  journalTable.addEventListener("click", function (event) {
    const button = event.target.closest("[data-delete-grade]");
    if (button && confirm("Удалить эту оценку?")) saveJournalForm(button.closest("form"), true);
  });
}
