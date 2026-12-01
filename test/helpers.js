const path = require("path");

const { createApp } = require("../src/app");
const { createStore, hashPassword } = require("../src/store");

const FIXTURES = path.join(__dirname, "..");

async function startServer() {
  const store = createStore();
  const app = createApp({
    store,
    uploadDir: path.join(FIXTURES, "uploads"),
    kbDir: path.join(FIXTURES, "kb"),
  });
  const server = await new Promise((resolve) => {
    const listening = app.listen(0, () => resolve(listening));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  return { store, server, baseUrl, close: () => new Promise((resolve) => server.close(resolve)) };
}

function addTestAgent(store) {
  const password = Math.random().toString(36).slice(2);
  const salt = "test-salt";
  const user = { id: store.users.length + 1, email: `agent${store.users.length + 1}@helpdesk.test`, name: "Test Agent", role: "agent", salt, passwordHash: hashPassword(password, salt) };
  store.users.push(user);
  return { user, password };
}

async function login(baseUrl, email = "agent@helpdesk.test", password = "agent-password") {
  const response = await fetch(`${baseUrl}/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const { token } = await response.json();
  return { authorization: `Bearer ${token}` };
}

module.exports = { startServer, addTestAgent, login };
