# helpdesk-web

Support ticket tracker for a small helpdesk team: tickets, attachments, a knowledge base, team settings and outgoing webhooks.

> This repository is part of a hiring exercise and is **intentionally insecure**. Do not deploy it.

## Run

```bash
npm ci
npm test
npm start
```

Sign in with `POST /login` (`agent@helpdesk.test` / `agent-password`) and send the returned token as `Authorization: Bearer <token>`.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/login`, `/password-reset`; GET `/me` | Accounts |
| GET/POST/PATCH | `/tickets`, `/tickets/:id`, `/tickets/search?q=` | Tickets (HTML view when the client asks for it) |
| GET | `/attachments/:name`, `/attachments/:name/info` | Ticket attachments |
| GET | `/kb/:article` | Knowledge-base articles |
| GET/PUT | `/settings` | Team settings |
| POST | `/webhooks/test` | Send a test event to a webhook URL |
