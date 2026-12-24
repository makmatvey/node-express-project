function analyticsNumber(value) {
  if (value === null) return "—";
  return Number(value).toLocaleString("ru-RU", { maximumFractionDigits: 1 });
}

function analyticsDate(value) {
  return formatDate(value).slice(0, 5);
}

function gradeColor(value) {
  if (value === null) return "none";
  if (value < 4) return "low";
  if (value < 6) return "fair";
  if (value < 8) return "good";
  return "high";
}

function analyticsAverage(grades) {
  if (grades.length === 0) return null;
  return Number(averageGrade(grades));
}

function renderTrend(grades, lessons) {
  const dates = [];
  for (const lesson of lessons) {
    if (!dates.includes(lesson.date)) dates.push(lesson.date);
  }

  let gridHTML = "";
  for (let value = 0; value <= 10; value += 2) {
    const y = 220 - value * 18;
    gridHTML += `<line class="analytics-gridline" x1="48" x2="682" y1="${y}" y2="${y}" />
      <text x="26" y="${y + 4}" text-anchor="end">${value}</text>`;
  }

  let path = "";
  let pointsHTML = "";
  let datesHTML = "";
  let description = "";
  let hasPrevious = false;
  let daysWithGrades = 0;
  const labelStep = Math.max(1, Math.ceil(dates.length / 5));

  for (let i = 0; i < dates.length; i++) {
    const marks = grades.filter((item) => item.date === dates[i]);
    const average = analyticsAverage(marks);
    let x = 360;
    if (dates.length > 1) x = 48 + (i * 624) / (dates.length - 1);

    if (i % labelStep === 0 || i === dates.length - 1) {
      datesHTML += `<text x="${x}" y="250" text-anchor="middle">${analyticsDate(dates[i])}</text>`;
    }
    if (average === null) {
      hasPrevious = false;
      continue;
    }

    const y = 220 - average * 18;
    if (hasPrevious) path += `L${x},${y} `;
    else path += `M${x},${y} `;
    hasPrevious = true;
    daysWithGrades++;
    const label = analyticsDate(dates[i]) + ": " + analyticsNumber(average);
    description += label + "; ";
    pointsHTML += `<g tabindex="0" aria-label="${label}"><title>${label}</title>
      <circle class="analytics-point" cx="${x}" cy="${y}" r="5" />
      <text class="analytics-point-label" x="${x}" y="${y - 13}" text-anchor="middle">${analyticsNumber(average)}</text></g>`;
  }

  document.querySelector("#trendSummary").textContent =
    "Средний балл по дням. Пробелы — дни без оценок.";
  if (daysWithGrades === 0) {
    document.querySelector("#analyticsTrend").innerHTML =
      '<p class="analytics-empty">За этот период пока нет оценок.</p>';
    return;
  }
  if (daysWithGrades === 1) {
    document.querySelector("#trendSummary").textContent =
      "Оценки есть за один день. Динамика появится после следующих уроков.";
  }
  document.querySelector("#analyticsTrend").innerHTML =
    `<svg viewBox="0 0 720 264" role="img" aria-labelledby="trendTitle trendDescription">
    <title id="trendTitle">Средний балл по дням, шкала от 0 до 10</title>
    <desc id="trendDescription">${escapeHtml(description)}</desc>
    ${gridHTML}<path class="analytics-line" d="${path}" />${pointsHTML}${datesHTML}</svg>`;
}

function renderDistribution(grades) {
  const counts = [];
  let maximum = 1;
  for (let value = 1; value <= 10; value++) {
    const count = grades.filter((item) => Number(item.value) === value).length;
    counts.push(count);
    if (count > maximum) maximum = count;
  }

  let html = "";
  for (let i = 0; i < counts.length; i++) {
    const value = i + 1;
    const height = (counts[i] / maximum) * 100;
    html += `<div class="analytics-column"><span>${counts[i]}</span>
      <div class="analytics-bar-slot"><div class="analytics-bar heat-${gradeColor(value)}" style="height:${height}%" title="Оценка ${value}: ${counts[i]}"></div></div>
      <span>${value}</span><span class="sr">Оценок: ${counts[i]}</span></div>`;
  }
  document.querySelector("#analyticsDistribution").innerHTML = html;
  document.querySelector("#distributionSummary").textContent =
    "Всего оценок: " + grades.length;
}

function renderAttendance(attendance, students, lessons) {
  const statuses = ["present", "late", "excused", "absent"];
  const labels = [
    "Присутствовали",
    "Опоздали",
    "По уважительной причине",
    "Отсутствовали",
  ];
  const colors = [
    "var(--brand)",
    "var(--analytics-blue)",
    "var(--analytics-amber)",
    "var(--analytics-red)",
  ];
  const counts = [];
  for (const status of statuses) {
    counts.push(attendance.filter((item) => item.status === status).length);
  }

  let percent = "—";
  if (attendance.length > 0) {
    percent =
      analyticsNumber(((counts[0] + counts[1]) / attendance.length) * 100) +
      "%";
  }
  let legendHTML = "";
  const segments = [];
  let start = 0;
  for (let i = 0; i < statuses.length; i++) {
    let end = start;
    if (attendance.length > 0) end += (counts[i] / attendance.length) * 100;
    segments.push(`${colors[i]} ${start}% ${end}%`);
    start = end;
    legendHTML += `<li><span class="analytics-dot" style="background:${colors[i]}"></span><span>${labels[i]}</span><strong>${counts[i]}</strong></li>`;
  }

  document.querySelector("#attendanceRing").style.background = "var(--line)";
  if (attendance.length > 0) {
    document.querySelector("#attendanceRing").style.background =
      "conic-gradient(" + segments.join(",") + ")";
  }
  document.querySelector("#attendanceValue").textContent = percent;
  document.querySelector("#attendanceRingValue").textContent = percent;
  document.querySelector("#attendanceFoot").textContent =
    attendance.length + " отметок посещаемости";
  document.querySelector("#attendanceLegend").innerHTML = legendHTML;
  const missing = Math.max(
    0,
    students.length * lessons.length - attendance.length,
  );
  document.querySelector("#attendanceNote").textContent =
    "Процент учитывает присутствие и опоздания среди внесённых отметок. Без отметки: " +
    missing +
    ".";
}

function renderHeatmap(students, lessons, grades, attendance) {
  const visibleLessons = lessons.slice(-20);
  let headHTML = '<tr><th scope="col">Ученик</th>';
  for (const lesson of visibleLessons) {
    const url = pageUrl("lesson", { id: lesson.id });
    const subject = getName(schoolSubjects, lesson.subjectId);
    headHTML += `<th scope="col"><a class="text-link" href="${escapeHtml(url)}" title="${escapeHtml(subject + " · " + lesson.time)}">${analyticsDate(lesson.date)}<small>${escapeHtml(subject)}</small></a></th>`;
  }
  headHTML += '<th scope="col">Средний</th></tr>';
  document.querySelector("#heatmapHead").innerHTML = headHTML;

  let html = "";
  for (const student of students) {
    html += `<tr><th scope="row">${escapeHtml(student.fullName)}</th>`;
    for (const lesson of visibleLessons) {
      const marks = grades.filter(
        (item) => item.studentId === student.id && item.lessonId === lesson.id,
      );
      const entry = attendance.find(
        (item) => item.studentId === student.id && item.lessonId === lesson.id,
      );
      const average = analyticsAverage(marks);
      let label = analyticsNumber(average);
      if (
        average === null &&
        entry &&
        (entry.status === "absent" || entry.status === "excused")
      )
        label = "Н";
      let detail =
        student.fullName +
        " · " +
        analyticsDate(lesson.date) +
        " · " +
        getName(schoolSubjects, lesson.subjectId);
      detail += ": " + marks.map((item) => item.value).join(", ");
      if (marks.length === 0) detail += "нет оценки";
      if (entry) detail += " · " + statusText(entry.status);
      html += `<td><span class="heat-cell heat-${gradeColor(average)}" tabindex="0" aria-label="${escapeHtml(detail)}" title="${escapeHtml(detail)}">${label}</span></td>`;
    }
    const marks = grades.filter((item) => item.studentId === student.id);
    html += `<td class="analytics-average">${analyticsNumber(analyticsAverage(marks))}</td></tr>`;
  }
  document.querySelector("#heatmapBody").innerHTML = html;
  document.querySelector("#heatmapNote").textContent =
    "Средний балл ученика за урок. Нажмите на дату, чтобы открыть урок.";
  if (lessons.length > 20) {
    document.querySelector("#heatmapNote").textContent +=
      " Показаны последние 20 уроков.";
  }
}

function renderSupport(students, grades, attendance) {
  let html = "";
  let count = 0;
  for (const student of students) {
    const marks = grades.filter((item) => item.studentId === student.id);
    const average = analyticsAverage(marks);
    const missed = attendance.filter(
      (item) => item.studentId === student.id && item.status === "absent",
    ).length;
    const lowAverage = average !== null && average < 6;
    if (lowAverage || missed >= 2) {
      count++;
      let advice = "Обсудить пропущенные уроки";
      if (lowAverage) advice = "Повторить темы с оценками ниже 6";
      html += `<tr><th scope="row">${escapeHtml(student.fullName)}</th>
        <td><span class="heat-cell heat-${gradeColor(average)}">${analyticsNumber(average)}</span></td>
        <td>${missed}</td><td>${advice}</td></tr>`;
    }
  }
  document.querySelector("#supportBody").innerHTML = html;
  document.querySelector("#supportValue").textContent = count;
  document.querySelector("#supportCount").textContent =
    count + " из " + students.length;
  document.querySelector("#supportTable").hidden = count === 0;
  document.querySelector("#supportEmpty").hidden = count > 0;
}

if (document.querySelector("#analyticsTrend")) {
  let requestNumber = 0;

  async function loadAnalytics() {
    const current = ++requestNumber;
    try {
      beginLoading();
      await loadFilters();
      const classFilter = document.querySelector("#classFilter");
      if (
        !classFilter.value &&
        !pageParams.has("classId") &&
        schoolClasses.length > 0
      ) {
        classFilter.value = schoolClasses[0].id;
      }
      const schoolClass = schoolClasses.find(
        (item) => item.id === Number(classFilter.value),
      );
      if (!schoolClass) throw new Error("Выберите существующий класс.");
      const from = fieldValue("fromDate");
      const to = fieldValue("toDate");
      if (from && to && from > to)
        throw new Error("Дата начала должна быть не позже даты окончания.");

      const params = getLessonParams();
      const lessons = (await getJSON("/lesson?" + params)).items;
      const students = (await getJSON("/student?classId=" + schoolClass.id))
        .items;
      const grades = (await getJSON("/grade?" + params)).items;
      const attendance = (await getJSON("/attendance?" + params)).items;
      if (current !== requestNumber) return;
      lessons.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      students.sort((a, b) => a.fullName.localeCompare(b.fullName, "ru"));

      let subtitle = schoolClass.name + " · Все предметы учителя";
      if (fieldValue("subjectFilter"))
        subtitle =
          schoolClass.name +
          " · " +
          getName(schoolSubjects, fieldValue("subjectFilter"));
      if (lessons.length > 0)
        subtitle +=
          " · " +
          formatDate(lessons[0].date) +
          "–" +
          formatDate(lessons[lessons.length - 1].date);
      document.querySelector("#analyticsSubtitle").textContent = subtitle;
      document.querySelector("#averageValue").textContent = analyticsNumber(
        analyticsAverage(grades),
      );
      document.querySelector("#averageFoot").textContent =
        grades.length + " оценок · шкала от 1 до 10";
      document.querySelector("#studentValue").textContent = students.length;
      document.querySelector("#studentFoot").textContent =
        lessons.length + " уроков за выбранный период";
      document.querySelector("#classAnalyticsLink").href = pageUrl("class", {
        classId: schoolClass.id,
        subjectId: fieldValue("subjectFilter"),
      });

      renderTrend(grades, lessons);
      renderDistribution(grades);
      renderAttendance(attendance, students, lessons);
      renderHeatmap(students, lessons, grades, attendance);
      renderSupport(students, grades, attendance);

      finishLoading(
        lessons.length > 0 && students.length > 0 ? lessons.length : 0,
      );
      document.querySelector("#resultsCount").textContent =
        "В отчёте: " +
        students.length +
        " учеников, " +
        lessons.length +
        " уроков. Только внесённые данные журнала.";
    } catch (error) {
      if (current !== requestNumber) return;
      showError(error);
    }
  }

  bindFilterEvents(loadAnalytics);
  loadAnalytics();
}
