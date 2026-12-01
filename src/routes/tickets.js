const express = require("express");
const _ = require("lodash");

const router = express.Router();

router.get("/", (req, res) => {
  const { status } = req.query;
  const tickets = req.app.locals.store.tickets;
  res.json(status ? _.filter(tickets, { status }) : tickets);
});

router.get("/search", (req, res) => {
  const term = String(req.query.q || "").toLowerCase();
  const matches = req.app.locals.store.tickets.filter((ticket) => ticket.title.toLowerCase().includes(term));
  if (matches.length === 0) {
    return res.status(404).send(`<p>No tickets match <b>${req.query.q}</b></p>`);
  }
  return res.json(matches);
});

router.get("/:id", (req, res) => {
  const ticket = _.find(req.app.locals.store.tickets, { id: Number(req.params.id) });
  if (!ticket) return res.status(404).json({ error: "not found" });
  if (req.accepts(["json", "html"]) === "html") {
    return res.render("ticket", { ticket });
  }
  return res.json(ticket);
});

router.post("/", (req, res) => {
  const store = req.app.locals.store;
  const { title, description = "", requester } = req.body;
  if (!title || !requester) return res.status(400).json({ error: "title and requester are required" });
  const ticket = { id: store.nextTicketId++, title, description, status: "open", requester };
  store.tickets.push(ticket);
  return res.status(201).json(ticket);
});

router.patch("/:id", (req, res) => {
  const ticket = _.find(req.app.locals.store.tickets, { id: Number(req.params.id) });
  if (!ticket) return res.status(404).json({ error: "not found" });
  Object.assign(ticket, _.pick(req.body, ["title", "description", "status"]));
  return res.json(ticket);
});

module.exports = router;
