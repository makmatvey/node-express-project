if (document.querySelector("#subjectsList")) {
  const subjectsList = document.querySelector("#subjectsList");
  let requestNumber = 0;

  async function loadSubjects() {
    const current = ++requestNumber;
    try {
      beginLoading();
      await loadFilters();
      const params = getLessonParams();
      const lessons = await getJSON("/lesson?" + params);
      const materials = await getJSON("/material?" + params);
      const subjectIds = lessons.items.map((item) => item.subjectId);
      const subjects = schoolSubjects.filter((item) => subjectIds.includes(item.id));
      let html = "";
      for (const subject of subjects) {
        const topics = await getJSON("/topic?subjectId=" + subject.id);
        html += `<section class="panel sheet"><h2>${escapeHtml(subject.name)}</h2><p>${escapeHtml(subject.description)}</p>`;
        for (const topic of topics.items) {
          html += `<article><h3>${escapeHtml(topic.title)}</h3><p>${escapeHtml(topic.description)}</p>`;
          const topicMaterials = materials.items.filter((item) => item.topicId === topic.id);
          for (const material of topicMaterials) {
            html += `<a class="text-link" href="${escapeHtml(pageUrl("material", { id: material.id }))}">${escapeHtml(material.title)}</a><br>`;
          }
          html += "</article>";
        }
        html += "</section>";
      }
      if (current !== requestNumber) return;
      subjectsList.innerHTML = html;
      finishLoading(subjects.length);
    } catch (error) {
      if (current !== requestNumber) return;
      subjectsList.innerHTML = "";
      showError(error);
    }
  }
  bindFilterEvents(loadSubjects);
  loadSubjects();
}
