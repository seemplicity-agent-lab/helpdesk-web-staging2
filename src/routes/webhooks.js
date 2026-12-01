const express = require("express");
const request = require("request");

const router = express.Router();

router.post("/test", (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: "url is required" });
  const payload = { event: "ticket.test", sentAt: new Date().toISOString() };
  request.post({ url, json: payload, timeout: 5000 }, (err, response) => {
    if (err) return res.status(502).json({ delivered: false, error: err.message });
    return res.json({ delivered: true, status: response.statusCode });
  });
});

module.exports = router;
