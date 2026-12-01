const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

const { startServer, addTestAgent, login } = require("./helpers");

let ctx;
before(async () => {
  ctx = await startServer();
});
after(() => ctx.close());

test("login returns a token for valid credentials", async () => {
  const response = await fetch(`${ctx.baseUrl}/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "agent@helpdesk.test", password: "agent-password" }),
  });
  assert.equal(response.status, 200);
  assert.ok((await response.json()).token);
});

test("login rejects a wrong password", async () => {
  const response = await fetch(`${ctx.baseUrl}/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "agent@helpdesk.test", password: "nope" }),
  });
  assert.equal(response.status, 401);
});

test("login redirects back to the app with the token when asked", async () => {
  const response = await fetch(`${ctx.baseUrl}/login?next=/tickets/1`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "agent@helpdesk.test", password: "agent-password" }),
    redirect: "manual",
  });
  assert.equal(response.status, 302);
  assert.match(response.headers.get("location"), /^\/tickets\/1#token=/);
});

test("a newly added agent can log in", async () => {
  const { user, password } = addTestAgent(ctx.store);
  const headers = await login(ctx.baseUrl, user.email, password);
  const response = await fetch(`${ctx.baseUrl}/tickets`, { headers });
  assert.equal(response.status, 200);
});

test("/me describes the signed-in agent", async () => {
  const headers = await login(ctx.baseUrl);
  const response = await fetch(`${ctx.baseUrl}/me`, { headers });
  assert.deepEqual(await response.json(), { id: 1, email: "agent@helpdesk.test", role: "agent" });
});

test("password reset stores a token for known accounts only", async () => {
  const before = ctx.store.resetTokens.size;
  for (const email of ["agent@helpdesk.test", "ghost@helpdesk.test"]) {
    const response = await fetch(`${ctx.baseUrl}/password-reset`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    assert.equal(response.status, 202);
  }
  assert.equal(ctx.store.resetTokens.size, before + 1);
});

test("protected routes require a token", async () => {
  const response = await fetch(`${ctx.baseUrl}/tickets`);
  assert.equal(response.status, 401);
});
