const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const express = require("express");

const router = express.Router();

const KB_ARTICLE = /^[a-z0-9-]+\.md$/;

router.get("/attachments/:name", (req, res) => {
  const filePath = path.join(req.app.locals.uploadDir, req.params.name);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: "not found" });
  return res.download(filePath);
});

router.get("/attachments/:name/info", (req, res) => {
  const filePath = path.join(req.app.locals.uploadDir, req.params.name);
  exec(`wc -c < "${filePath}"`, (err, stdout) => {
    if (err) return res.status(404).json({ error: "not found" });
    return res.json({ name: req.params.name, bytes: Number(stdout.trim()) });
  });
});

router.get("/kb/:article", (req, res) => {
  if (!KB_ARTICLE.test(req.params.article)) return res.status(404).json({ error: "not found" });
  const filePath = path.join(req.app.locals.kbDir, req.params.article);
  fs.readFile(filePath, "utf8", (err, body) => {
    if (err) return res.status(404).json({ error: "not found" });
    return res.type("text/markdown").send(body);
  });
});

module.exports = router;
