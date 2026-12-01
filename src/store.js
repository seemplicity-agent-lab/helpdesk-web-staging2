const crypto = require("crypto");

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 32).toString("hex");
}

function createStore() {
  const agentSalt = "f3a1c9e2";
  return {
    users: [
      { id: 1, email: "agent@helpdesk.test", name: "Avery Agent", role: "agent", salt: agentSalt, passwordHash: hashPassword("agent-password", agentSalt) },
    ],
    tickets: [
      { id: 1, title: "Printer on floor 3 is offline", description: "It shows <em>paper jam</em> but there is no jam.", status: "open", requester: "dana@example.test" },
      { id: 2, title: "VPN drops every hour", description: "Started after the client update.", status: "open", requester: "lee@example.test" },
      { id: 3, title: "Request: second monitor", description: "For the design team.", status: "closed", requester: "sam@example.test" },
    ],
    settings: { notifications: { email: true, slack: false }, theme: "light" },
    resetTokens: new Map(),
    nextTicketId: 4,
  };
}

module.exports = { createStore, hashPassword };
