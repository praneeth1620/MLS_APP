# MLS App — Backend

This is a lightweight development backend for the MLS mobile app. It uses Express and `lowdb` (JSON file storage) so you can run it locally without external services.

Quick start:

```bash
cd backend
npm install
npm run dev   # uses nodemon
```

The server listens on port `3000` by default and exposes the API under `/api`:

- `GET /api/cases`
- `POST /api/cases`
- `GET /api/cases/:id`
- `PATCH /api/cases/:id`
- `PATCH /api/cases/:id/status`
- `POST /api/cases/:id/assign`

- `GET /api/work`
- `POST /api/work`
- `GET /api/work/:id`
- `PATCH /api/work/:id`
- `PATCH /api/work/:id/status`
- `POST /api/work/:id/complete`

- `POST /api/chatbot/message`
- `POST /api/chatbot/session`
- `GET /api/chatbot/session/:id`
- `GET /api/chatbot/sessions/:userId`
- `GET /api/chatbot/session/:id/history`

- Authentication endpoints (local dev):
	- `POST /api/auth/login`
	- `POST /api/auth/create-user` (admin only)

Data is stored in `backend/db.json`.

Email sending has been removed from this backend; the previous `/api/send-employee-id` endpoint is no longer available.
