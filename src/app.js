const path = require("path");
const express = require("express");

const { requireAuth } = require("./auth");
const authRoutes = require("./routes/auth");
const ticketRoutes = require("./routes/tickets");
const attachmentRoutes = require("./routes/attachments");
const settingsRoutes = require("./routes/settings");
const webhookRoutes = require("./routes/webhooks");
const { createStore } = require("./store");

function createApp(options = {}) {
  const app = express();
  app.locals.store = options.store || createStore();
  app.locals.uploadDir = options.uploadDir || path.join(__dirname, "..", "uploads");
  app.locals.kbDir = options.kbDir || path.join(__dirname, "..", "kb");

  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "..", "views"));
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  app.use(authRoutes);
  app.use(attachmentRoutes);
  app.use("/tickets", requireAuth, ticketRoutes);
  app.use("/settings", requireAuth, settingsRoutes);
  app.use("/webhooks", requireAuth, webhookRoutes);

  app.get("/health", (req, res) => res.json({ ok: true }));
  return app;
}

module.exports = { createApp };
