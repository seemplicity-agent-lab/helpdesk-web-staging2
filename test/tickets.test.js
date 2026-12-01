const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

const { startServer, login } = require("./helpers");

let ctx;
let headers;
before(async () => {
  ctx = await startServer();
  headers = await login(ctx.baseUrl);
});
after(() => ctx.close());

test("lists tickets filtered by status", async () => {
  const response = await fetch(`${ctx.baseUrl}/tickets?status=closed`, { headers });
  const tickets = await response.json();
  assert.deepEqual(tickets.map((ticket) => ticket.id), [3]);
});

test("search matches ticket titles", async () => {
  const response = await fetch(`${ctx.baseUrl}/tickets/search?q=vpn`, { headers });
  const tickets = await response.json();
  assert.deepEqual(tickets.map((ticket) => ticket.id), [2]);
});

test("search without matches is a 404", async () => {
  const response = await fetch(`${ctx.baseUrl}/tickets/search?q=keyboard`, { headers });
  assert.equal(response.status, 404);
});

test("ticket renders as HTML with its formatted description", async () => {
  const response = await fetch(`${ctx.baseUrl}/tickets/1`, { headers: { ...headers, accept: "text/html" } });
  const body = await response.text();
  assert.equal(response.status, 200);
  assert.match(body, /<em>paper jam<\/em>/);
});

test("create and update a ticket", async () => {
  const created = await fetch(`${ctx.baseUrl}/tickets`, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify({ title: "Badge reader broken", requester: "kim@example.test" }),
  });
  assert.equal(created.status, 201);
  const { id } = await created.json();

  const updated = await fetch(`${ctx.baseUrl}/tickets/${id}`, {
    method: "PATCH",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify({ status: "closed", requester: "someone-else@example.test" }),
  });
  const ticket = await updated.json();
  assert.equal(ticket.status, "closed");
  assert.equal(ticket.requester, "kim@example.test");
});

test("settings merge nested values", async () => {
  const response = await fetch(`${ctx.baseUrl}/settings`, {
    method: "PUT",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify({ notifications: { slack: true } }),
  });
  const settings = await response.json();
  assert.deepEqual(settings.notifications, { email: true, slack: true });
  assert.equal(settings.theme, "light");
});
