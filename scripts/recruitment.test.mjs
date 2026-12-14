import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:net";
import { test } from "node:test";
import { setTimeout } from "node:timers/promises";
import pg from "pg";

const database = process.env.TEST_RECRUITMENT_DATABASE_URL;
assert.ok(database, "Set TEST_RECRUITMENT_DATABASE_URL to a disposable PostgreSQL database.");

const founderPassword = "local-test-founder-678";
const department = "software-engineering";

async function availablePort() {
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const { port } = socket.address();
  await new Promise((resolve) => socket.close(resolve));
  return port;
}

function createApplication(email, extra = {}) {
  const form = new FormData();
  for (const [name, value] of Object.entries({
    isTalentPoolGeneral: "true",
    fullName: "Test Candidate",
    email,
    phoneWithCountryCode: "+8801000000000",
    cityCountry: "Dhaka, Bangladesh",
    preferredDepartmentSlug: department,
    experienceLevel: "1–2 years",
    technicalSkills: "TypeScript, SQL",
    currentStatus: "Employed",
    preferredEmployment: "Full-time",
    availability: "Immediately",
    coverLetter: "I would like to contribute to the engineering team.",
    weeklyHoursCommitment: "40+ hours / week (Full-Time)",
    screeningAnswers: JSON.stringify({
      "sq-why-udvranto": "I would like to work on practical software.",
      "sq-relevant-skills": "TypeScript and SQL.",
      "sq-completed-project": "I built a calendar and reminder app.",
    }),
    dataProcessingConsent: "true",
    talentPoolConsent: "true",
    ...extra,
  })) {
    form.set(name, value);
  }
  form.set("resume", new Blob(["%PDF-1.4\n%%EOF\n"], { type: "application/pdf" }), "resume.pdf");
  return form;
}

test("recruitment production routes", { timeout: 60_000 }, async (t) => {
  const db = new pg.Client({ connectionString: database });
  await db.connect();
  const schema = `recruitment_test_${randomUUID().replaceAll("-", "")}`;
  let schemaCreated = false;
  let server;
  let serverOutput = "";
  try {
    await db.query(`CREATE SCHEMA "${schema}"`);
    schemaCreated = true;
    const connection = new URL(database);
    connection.searchParams.set("options", `-c search_path=${schema}`);
    const port = await availablePort();
    const origin = `http://127.0.0.1:${port}`;
    server = spawn(process.execPath, [".next/standalone/server.js"], {
      env: {
        ...process.env,
        PORT: String(port),
        HOSTNAME: "127.0.0.1",
        RECRUITMENT_DATABASE_URL: connection.toString(),
        RECRUITMENT_LEGACY_DIR: "",
        RECRUITMENT_ADMIN_PASSWORD: founderPassword,
        RECRUITMENT_ADMIN_EMAIL: "founder@example.test",
        RESEND_API_KEY: "",
        RECRUITMENT_SLACK_WEBHOOK_URL: "",
        TRUSTED_CLIENT_IP_HEADER: "",
        CRON_SECRET: "local-test-cron-secret",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    for (const stream of [server.stdout, server.stderr]) {
      stream.setEncoding("utf8").on("data", (chunk) => { serverOutput += chunk; });
    }

    const endpoint = (name) => `${origin}/api/recruitment/${name}`;
    const post = (route, body, token) => fetch(endpoint(route), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    const get = (route, token) => fetch(endpoint(route), {
      headers: { Authorization: `Bearer ${token}` },
    });
    const apply = (email, fields) => fetch(endpoint("apply"), {
      method: "POST",
      body: createApplication(email, fields),
    });
    const login = (email, password) => post("admin/auth", { action: "login", email, password });
    let ready = false;
    for (let attempt = 0; attempt < 60; attempt++) {
      if (server.exitCode !== null) break;
      const response = await fetch(endpoint("public")).catch(() => null);
      if (response?.ok) {
        ready = true;
        break;
      }
      await setTimeout(200);
    }
    assert.ok(ready, `Standalone server failed to start:\n${serverOutput}`);

    const founderLogin = await login("founder@example.test", founderPassword);
    assert.equal(founderLogin.status, 200, serverOutput);
    const { token: founder } = await founderLogin.json();

    await t.test("overlapping submissions keep both records and files", async () => {
      const responses = await Promise.all([apply("one@example.test"), apply("two@example.test")]);
      assert.deepEqual(responses.map((response) => response.status), [202, 202]);
      assert.deepEqual(await Promise.all(responses.map((response) => response.json())), [{ ok: true }, { ok: true }]);
      assert.equal((await apply("one@example.test")).status, 202);
      const overview = await get("admin/overview", founder);
      assert.equal(overview.status, 200);
      const { applications } = await overview.json();
      assert.deepEqual(applications.map((app) => app.email).sort(), ["one@example.test", "two@example.test"]);
      assert.ok(applications.every((app) => !("coverLetter" in app) && !("documents" in app)));
      for (const app of applications) {
        const response = await get(`admin/applications?id=${app.id}`, founder);
        assert.equal(response.status, 200);
        const { application } = await response.json();
        const cv = await get(`resumes/${application.documents[0].id}`, founder);
        assert.equal(cv.status, 200);
        assert.equal(await cv.text(), "%PDF-1.4\n%%EOF\n");
      }
    });

    await t.test("disabling a reviewer invalidates their current session", async () => {
      const email = "reviewer@example.test";
      const password = "local-test-reviewer-678";
      const created = await post("admin/users", { action: "create_user", name: "Reviewer", email, password, role: "HR_ADMIN" }, founder);
      assert.equal(created.status, 200, serverOutput);
      const { adminUsers } = await created.json();
      const reviewer = adminUsers.find((user) => user.email === email);
      const signedIn = await login(email, password);
      assert.equal(signedIn.status, 200);
      const { token } = await signedIn.json();
      assert.equal((await get("admin/overview", token)).status, 200);
      assert.equal((await post("admin/users", { action: "toggle_active", userId: reviewer.id }, founder)).status, 200);
      assert.equal((await get("admin/overview", token)).status, 401);
    });

    await t.test("consent, screening and cutoff are enforced", async () => {
      assert.equal((await apply("consent@example.test", { talentPoolConsent: "false" })).status, 400);
      assert.equal((await apply("screening@example.test", { screeningAnswers: "{}" })).status, 400);
      const yesterday = new Date(Date.now() - 2 * 86_400_000).toISOString().slice(0, 10);
      const created = await post("admin/jobs", {
        action: "create_job",
        title: "Test Deadline Role",
        departmentSlug: department,
        recruitmentStatus: "ACTIVELY_HIRING",
        applicationDeadline: yesterday,
      }, founder);
      assert.equal(created.status, 200);
      const { job } = await created.json();
      const response = await apply("deadline@example.test", { isTalentPoolGeneral: "false", jobSlug: job.slug });
      assert.equal(response.status, 400);
      const { positions } = await (await fetch(endpoint("public"))).json();
      assert.equal(positions.find((position) => position.slug === job.slug).recruitmentStatus, "CLOSED");
      assert.ok((await (await fetch(`${origin}/sitemap.xml`)).text()).includes(`/careers/${job.slug}`));
    });

    await t.test("scheduled interviews retain the selected time and report email failure", async () => {
      const { applications } = await (await get("admin/overview", founder)).json();
      const applicationId = applications[0].id;
      const scheduledAt = "2030-01-05T10:00:00+06:00";
      const submitted = await post("admin/applications", {
        action: "schedule_interview", applicationId, scheduledAt, durationMinutes: 30, sendInvitationEmail: true,
      }, founder);
      assert.equal(submitted.status, 200);
      const { application, emailResult } = await submitted.json();
      assert.equal(application.interviews[0].scheduledAt, "2030-01-05T04:00:00.000Z");
      assert.equal(application.interviews[0].durationMinutes, 30);
      assert.equal(emailResult.delivered, false);
      assert.equal((await post("admin/applications", {
        action: "schedule_interview", applicationId, scheduledAt: "2030-01-05T10:00", durationMinutes: 30,
      }, founder)).status, 400);
    });

    await t.test("retention purges the expired application and its file", async () => {
      const { applications } = await (await get("admin/overview", founder)).json();
      const applicationId = applications[0].id;
      const { application } = await (await get(`admin/applications?id=${applicationId}`, founder)).json();
      await db.query(`UPDATE "${schema}".recruitment_state
        SET data = jsonb_set(data, '{applications,0,retentionExpiresAt}', '"2000-01-01T00:00:00Z"'::jsonb)
        WHERE id = 1`);
      const result = await get("maintenance", "local-test-cron-secret");
      assert.equal(result.status, 200);
      assert.deepEqual(await result.json(), { ok: true, purged: 1 });
      assert.equal((await get(`admin/applications?id=${applicationId}`, founder)).status, 404);
      assert.equal((await get(`resumes/${application.documents[0].id}`, founder)).status, 404);
    });

    await t.test("oversized request bodies are rejected", async () => {
      const response = await fetch(endpoint("apply"), { method: "POST", body: new Uint8Array(4_500_000) });
      assert.equal(response.status, 413);
    });
  } finally {
    if (server && server.exitCode === null) {
      const finished = once(server, "exit");
      server.kill();
      await finished;
    }
    if (schemaCreated) await db.query(`DROP SCHEMA "${schema}" CASCADE`);
    await db.end();
  }
});
