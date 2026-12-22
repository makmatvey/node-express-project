const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");
const { test } = require("node:test");

test("all resources support CRUD, filtering and persistence in an isolated copy", { timeout: 30000 }, async (t) => {
  const source = path.join(__dirname, "..");
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "parra-api-"));
  let child;
  let logs = "";
  async function stop() {
    if (child && child.exitCode === null && child.signalCode === null) {
      const exited = once(child, "exit");
      child.kill();
      await exited;
    }
  }
  t.after(async () => {
    await stop();
    fs.rmSync(sandbox, { recursive: true, force: true });
  });
  for (const name of ["server.js", "config", "controllers", "data", "routes", "utils"]) {
    fs.cpSync(path.join(source, name), path.join(sandbox, name), { recursive: true });
  }
  async function start() {
    logs = "";
    child = spawn(process.execPath, ["server.js"], {
      cwd: sandbox,
      env: { ...process.env, PORT: "0", NODE_PATH: path.join(source, "node_modules") },
      stdio: ["ignore", "pipe", "pipe"],
    });
    child.stdout.on("data", (chunk) => { logs += chunk; });
    child.stderr.on("data", (chunk) => { logs += chunk; });
    for (let attempt = 0; attempt < 100; attempt++) {
      assert.equal(child.exitCode, null, logs);
      const match = logs.match(/http:\/\/localhost:(\d+)/);
      if (match) return `http://127.0.0.1:${match[1]}`;
      await delay(50);
    }
    assert.fail(`Server startup timed out: ${logs}`);
  }
  let base = await start();
  async function request(route, method = "GET", body) {
    const response = await fetch(`${base}${route}`, {
      method,
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(2000),
    });
    return { status: response.status, body: await response.json() };
  }
  const names = ["homework", "students", "teachers", "classes", "subjects", "topics", "lessons", "grades", "attendance", "materials", "users"];
  const created = [];
  for (const name of names) {
    await t.test(name, async () => {
      const route = `/api/${name}`;
      const list = await request(route);
      assert.equal(list.status, 200, route);
      assert.equal(list.body.count, list.body.items.length);
      const sample = list.body.items[0];
      assert.ok(sample);
      const detail = await request(`${route}/${sample.id}`);
      assert.equal(detail.status, 200);
      assert.deepEqual(detail.body.item, sample);
      const filtered = await request(`${route}?id=${sample.id}&limit=1`);
      assert.deepEqual(filtered.body.items, [sample]);
      assert.equal((await request(`${route}/0`)).status, 400);
      assert.equal((await request(`${route}/9999999`)).status, 404);
      assert.equal((await request(route, "POST", {})).status, 400);
      assert.equal((await request(route, "POST", [])).status, 400);
      assert.equal((await request(`${route}?q=x&q=y`)).status, 400);
      const payload = { ...sample };
      if (name === "attendance") {
        const student = (await request(`/api/students/${sample.studentId}`)).body.item;
        const lessons = (await request(`/api/lessons?classId=${student.classId}`)).body.items;
        const available = lessons.find((lesson) => !list.body.items.some((entry) => entry.studentId === student.id && entry.lessonId === lesson.id));
        assert.ok(available, "a free attendance slot is available");
        payload.lessonId = available.id;
      }
      const added = await request(route, "POST", payload);
      assert.equal(added.status, 201, JSON.stringify(added.body));
      const id = added.body.item.id;
      const originalId = sample.id;
      assert.notEqual(id, originalId);
      const key = ["title", "fullName", "name", "comment"].find((field) => field in sample) || "room";
      const updated = await request(`${route}/${id}`, "PUT", { [key]: "API test updated", id: originalId });
      assert.equal(updated.status, 200);
      assert.equal(updated.body.item.id, id);
      assert.equal(updated.body.item[key], "API test updated");
      created.push({ route, id, key });
    });
  }
  for (const legacy of ["homework", "student", "teacher", "class", "subject", "topic", "lesson", "grade", "attendance", "material", "user"]) {
    assert.equal((await request(`/${legacy}/1`)).status, 200, legacy);
  }
  const invalid = await fetch(`${base}/api/homework`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{" });
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).ok, false);
  await t.test("journal validates grades, membership and duplicate attendance", async () => {
    const grade = (await request("/api/grades/1")).body.item;
    for (const value of [0, 11, 5.5, "8"]) {
      assert.equal((await request("/api/grades", "POST", { ...grade, value })).status, 400);
      assert.equal((await request(`/api/grades/${grade.id}`, "PUT", { value })).status, 400);
    }
    assert.equal((await request(`/api/grades/${grade.id}`, "PUT", { date: "2026-02-30" })).status, 400);
    const lessons = (await request("/api/lessons")).body.items;
    const student = (await request(`/api/students/${grade.studentId}`)).body.item;
    const wrongLesson = lessons.find((lesson) => lesson.classId !== student.classId);
    assert.equal((await request("/api/grades", "POST", { ...grade, lessonId: wrongLesson.id })).status, 400);
    const attendance = (await request("/api/attendance/1")).body.item;
    assert.equal((await request("/api/attendance", "POST", attendance)).status, 409);
    assert.equal((await request(`/api/attendance/${attendance.id}`, "PUT", { status: "unknown" })).status, 400);
    assert.equal((await request(`/api/attendance/${attendance.id}`, "PUT", { studentId: 999999 })).status, 400);
    const added = await request("/api/grades", "POST", { ...grade, value: 9 });
    assert.equal(added.status, 201);
    assert.equal((await request(`/api/grades/${added.body.item.id}`, "PUT", { value: 7 })).body.item.value, 7);
    assert.equal((await request(`/api/grades/${added.body.item.id}`, "DELETE")).status, 200);
    const after = (await request(`/api/grades/${grade.id}`)).body.item;
    assert.deepEqual(after, grade);
  });
  await stop();
  base = await start();
  for (const { route, id, key } of created) {
    const persisted = await request(`${route}/${id}`);
    assert.equal(persisted.body.item[key], "API test updated");
    assert.equal((await request(`${route}/${id}`, "DELETE")).status, 200);
    assert.equal((await request(`${route}/${id}`)).status, 404);
    assert.equal((await request(`${route}/${id}`, "PUT", {})).status, 404);
    assert.equal((await request(`${route}/${id}`, "DELETE")).status, 404);
  }

  await t.test("journal filters use the linked lesson", async () => {
    const lessons = (await request("/api/lessons")).body.items;
    const filters = [
      { classId: "1" },
      { subjectId: "2" },
      { teacherId: "3" },
      { classId: "1", subjectId: "1", teacherId: "1" },
      { classId: "999999" },
    ];
    for (const resource of ["grades", "attendance"]) {
      const records = (await request(`/api/${resource}`)).body.items;
      for (const filter of filters) {
        const matching = lessons.filter((lesson) =>
          Object.entries(filter).every(([key, value]) => lesson[key] === Number(value)));
        const ids = matching.map((lesson) => lesson.id);
        const expected = records.filter((item) => ids.includes(item.lessonId));
        const actual = await request(`/api/${resource}?${new URLSearchParams(filter)}`);
        assert.equal(actual.status, 200);
        assert.deepEqual(actual.body.items, expected);
      }
    }
    const attendance = await request("/api/attendance?from=2099-01-01");
    assert.deepEqual(attendance.body.items, []);
  });
});
