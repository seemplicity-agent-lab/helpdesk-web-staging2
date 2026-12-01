const http = require("http");
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

const { startServer, login } = require("./helpers");

let ctx;
before(async () => {
  ctx = await startServer();
});
after(() => ctx.close());

test("downloads an attachment", async () => {
  const response = await fetch(`${ctx.baseUrl}/attachments/ticket-1-screenshot.txt`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-disposition"), /ticket-1-screenshot\.txt/);
});

test("missing attachment is a 404", async () => {
  const response = await fetch(`${ctx.baseUrl}/attachments/nope.txt`);
  assert.equal(response.status, 404);
});

test("reports attachment size", async () => {
  const response = await fetch(`${ctx.baseUrl}/attachments/ticket-1-screenshot.txt/info`);
  assert.deepEqual(await response.json(), { name: "ticket-1-screenshot.txt", bytes: 36 });
});

test("serves knowledge-base articles", async () => {
  const response = await fetch(`${ctx.baseUrl}/kb/reset-vpn.md`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Resetting the VPN client/);
});

test("rejects knowledge-base names outside the article format", async () => {
  const response = await fetch(`${ctx.baseUrl}/kb/README`);
  assert.equal(response.status, 404);
});

test("webhook test delivers a payload", async () => {
  const received = [];
  const receiver = http.createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      received.push(JSON.parse(body));
      res.writeHead(204).end();
    });
  });
  await new Promise((resolve) => receiver.listen(0, resolve));
  const headers = await login(ctx.baseUrl);
  try {
    const response = await fetch(`${ctx.baseUrl}/webhooks/test`, {
      method: "POST",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify({ url: `http://127.0.0.1:${receiver.address().port}/hook` }),
    });
    assert.deepEqual(await response.json(), { delivered: true, status: 204 });
    assert.equal(received[0].event, "ticket.test");
  } finally {
    await new Promise((resolve) => receiver.close(resolve));
  }
});
