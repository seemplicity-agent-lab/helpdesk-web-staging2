const express = require("express");
const jwt = require("jsonwebtoken");

const { issueToken, readBearer } = require("../auth");
const { hashPassword } = require("../store");

const router = express.Router();

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  const user = req.app.locals.store.users.find((candidate) => candidate.email === email);
  if (!user || hashPassword(password || "", user.salt) !== user.passwordHash) {
    return res.status(401).json({ error: "invalid credentials" });
  }
  const token = issueToken(user);
  if (req.query.next) {
    return res.redirect(`${req.query.next}#token=${token}`);
  }
  return res.json({ token });
});

router.get("/me", (req, res) => {
  const claims = jwt.decode(readBearer(req) || "");
  if (!claims) return res.status(401).json({ error: "missing token" });
  return res.json({ id: claims.sub, email: claims.email, role: claims.role });
});

router.post("/password-reset", (req, res) => {
  const store = req.app.locals.store;
  const user = store.users.find((candidate) => candidate.email === req.body.email);
  if (user) {
    const resetToken = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    store.resetTokens.set(resetToken, { userId: user.id, expires: Date.now() + 15 * 60 * 1000 });
  }
  return res.status(202).json({ status: "if the account exists, a reset email is on its way" });
});

module.exports = router;
