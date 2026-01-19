const express = require('express');
const { nanoid } = require('nanoid');

const router = express.Router();

// GET /api/cases
router.get('/', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  let list = db.data.cases || [];
  if (req.query.category) {
    list = list.filter((c) => c.category === req.query.category);
  }
  res.json(list);
});

// GET /api/cases/:id
router.get('/:id', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const item = (db.data.cases || []).find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Case not found' });
  res.json(item);
});

// GET /api/cases/user/:userId
router.get('/user/:userId', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const userId = req.params.userId;
  const list = (db.data.cases || []).filter(
    (c) => c.clientId === userId || c.lawyerId === userId || (c.assignedTo || []).includes(userId)
  );
  res.json(list);
});

// POST /api/cases
router.post('/', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const payload = req.body;
  const now = new Date().toISOString();
  const newCase = Object.assign({}, payload, {
    id: nanoid(),
    createdAt: now,
    updatedAt: now,
  });
  db.data.cases.push(newCase);
  await db.write();
  res.status(201).json(newCase);
});

// PATCH /api/cases/:id
router.patch('/:id', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const idx = (db.data.cases || []).findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Case not found' });
  const updated = Object.assign({}, db.data.cases[idx], req.body, { updatedAt: new Date().toISOString() });
  db.data.cases[idx] = updated;
  await db.write();
  res.json(updated);
});

// DELETE /api/cases/:id
router.delete('/:id', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const prev = db.data.cases.length;
  db.data.cases = (db.data.cases || []).filter((c) => c.id !== req.params.id);
  if (db.data.cases.length === prev) return res.status(404).json({ message: 'Case not found' });
  await db.write();
  res.status(204).end();
});

// PATCH /api/cases/:id/status
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  const db = req.app.locals.db;
  await db.read();
  const idx = (db.data.cases || []).findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Case not found' });
  db.data.cases[idx].status = status;
  db.data.cases[idx].updatedAt = new Date().toISOString();
  await db.write();
  res.json(db.data.cases[idx]);
});

// POST /api/cases/:id/assign
router.post('/:id/assign', async (req, res) => {
  const { userIds } = req.body;
  const db = req.app.locals.db;
  await db.read();
  const idx = (db.data.cases || []).findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Case not found' });
  db.data.cases[idx].assignedTo = Array.from(new Set([...(db.data.cases[idx].assignedTo || []), ...(userIds || [])]));
  db.data.cases[idx].updatedAt = new Date().toISOString();
  await db.write();
  res.json(db.data.cases[idx]);
});

module.exports = router;
