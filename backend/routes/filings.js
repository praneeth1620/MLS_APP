const express = require('express');
const router = express.Router();

// GET /api/filings
router.get('/', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  res.json(db.data.filings || []);
});

// PATCH /api/filings/:id
router.patch('/:id', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const idx = (db.data.filings || []).findIndex((f) => f.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Filing not found' });
  
  const updated = Object.assign({}, db.data.filings[idx], req.body);
  db.data.filings[idx] = updated;
  await db.write();
  res.json(updated);
});

module.exports = router;
