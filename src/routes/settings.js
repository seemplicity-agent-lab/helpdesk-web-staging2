const express = require("express");
const _ = require("lodash");

const router = express.Router();

router.get("/", (req, res) => res.json(req.app.locals.store.settings));

router.put("/", (req, res) => {
  if (req.user.role !== "agent") return res.status(403).json({ error: "forbidden" });
  const store = req.app.locals.store;
  _.merge(store.settings, req.body);
  return res.json(store.settings);
});

module.exports = router;
