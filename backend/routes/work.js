const express = require('express');
const { nanoid } = require('nanoid');

const router = express.Router();

// GET /api/work
router.get('/', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  res.json(db.data.work || []);
});

// GET /api/work/:id
router.get('/:id', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const item = (db.data.work || []).find((w) => w.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Work item not found' });
  res.json(item);
});

// GET /api/work/user/:userId
router.get('/user/:userId', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const userId = req.params.userId;
  const list = (db.data.work || []).filter((w) => w.assignedTo === userId || w.assignedBy === userId);
  res.json(list);
});

// GET /api/work/case/:caseId
router.get('/case/:caseId', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const caseId = req.params.caseId;
  const list = (db.data.work || []).filter((w) => w.caseId === caseId);
  res.json(list);
});

// POST /api/work
router.post('/', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const payload = req.body;
  const now = new Date().toISOString();
  const newWork = Object.assign({}, payload, {
    id: nanoid(),
    createdAt: now,
    updatedAt: now,
  });
  db.data.work.push(newWork);
  await db.write();
  res.status(201).json(newWork);
});

// PATCH /api/work/:id
router.patch('/:id', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const idx = (db.data.work || []).findIndex((w) => w.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Work item not found' });
  const updated = Object.assign({}, db.data.work[idx], req.body, { updatedAt: new Date().toISOString() });
  db.data.work[idx] = updated;
  await db.write();
  res.json(updated);
});

// DELETE /api/work/:id
router.delete('/:id', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const prev = db.data.work.length;
  db.data.work = (db.data.work || []).filter((w) => w.id !== req.params.id);
  if (db.data.work.length === prev) return res.status(404).json({ message: 'Work item not found' });
  await db.write();
  res.status(204).end();
});

// PATCH /api/work/:id/status
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  const db = req.app.locals.db;
  await db.read();
  const idx = (db.data.work || []).findIndex((w) => w.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Work item not found' });
  db.data.work[idx].status = status;
  db.data.work[idx].updatedAt = new Date().toISOString();
  await db.write();
  res.json(db.data.work[idx]);
});

// POST /api/work/:id/complete
router.post('/:id/complete', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const idx = (db.data.work || []).findIndex((w) => w.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Work item not found' });
  db.data.work[idx].status = 'completed';
  db.data.work[idx].completedAt = new Date().toISOString();
  db.data.work[idx].updatedAt = new Date().toISOString();
  await db.write();
  res.json(db.data.work[idx]);
});

module.exports = router;
