// Тесты для CI/CD были сгенерены LLM

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");
const { test } = require("node:test");

test("server serves health, pages, assets and JSON 404", { timeout: 20000 }, async (t) => {
  const externalUrl = process.env.SMOKE_BASE_URL;
  let baseUrl = externalUrl;
  let logs = "";
  let child;

  if (!externalUrl) {
    child = spawn(process.execPath, ["server.js"], {
      cwd: path.join(__dirname, ".."),
      env: { ...process.env, PORT: "0" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    child.stdout.on("data", (chunk) => { logs += chunk; });
    child.stderr.on("data", (chunk) => { logs += chunk; });
    t.after(async () => {
      if (child.exitCode === null && child.signalCode === null) {
        const exited = once(child, "exit");
        child.kill();
        await exited;
      }
    });
  }

  let ready = false;
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (child) {
      assert.equal(child.exitCode, null, `Server exited:\n${logs}`);
      const match = logs.match(/http:\/\/localhost:(\d+)/);
      if (match) baseUrl = `http://127.0.0.1:${match[1]}`;
    }
    if (baseUrl) {
      try {
        const response = await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(1000) });
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), { ok: true });
        ready = true;
        break;
      } catch {
        // Retry until the app has bound its port (also used for Docker startup).
      }
    }
    await delay(100);
  }
  assert.ok(ready, `Server did not become ready: ${baseUrl || "no listening port"}\n${logs}`);

  for (const route of ["/", "/html/login.html", "/css/style.css", "/css/refresh.css", "/assets/study.svg", "/js/app.js", "/js/homework.js", "/js/schedule.js", "/js/grades.js", "/js/journal.js", "/js/materials.js", "/js/subjects.js", "/js/dashboard.js"]) {
    const response = await fetch(`${baseUrl}${route}`, { signal: AbortSignal.timeout(2000) });
    assert.equal(response.status, 200, route);
    assert.ok((await response.text()).length > 0, `${route} must not be empty`);
  }
  const missing = await fetch(`${baseUrl}/__smoke_missing__`, { signal: AbortSignal.timeout(2000) });
  assert.equal(missing.status, 404);
  assert.match(missing.headers.get("content-type"), /application\/json/);
  assert.equal(typeof (await missing.json()).error, "string");
});
