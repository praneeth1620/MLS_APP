const express = require('express');
const { nanoid } = require('nanoid');

const router = express.Router();

// POST /api/chatbot/message
router.post('/message', async (req, res) => {
  const { message, sessionId } = req.body;
  const db = req.app.locals.db;
  await db.read();

  // very small rule-based assistant: echo back with a short reply
  const userMsg = {
    id: nanoid(),
    role: 'user',
    content: message,
    timestamp: new Date().toISOString(),
  };

  let session = null;
  if (sessionId) {
    session = (db.data.chatbotSessions || []).find((s) => s.id === sessionId);
  }
  if (!session) {
    session = {
      id: nanoid(),
      userId: req.body.userId || 'anonymous',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.data.chatbotSessions.push(session);
  }

  session.messages.push(userMsg);

  const assistantMsg = {
    id: nanoid(),
    role: 'assistant',
    content: `Echo: ${message}`,
    timestamp: new Date().toISOString(),
  };
  session.messages.push(assistantMsg);
  session.updatedAt = new Date().toISOString();

  await db.write();

  res.json(assistantMsg);
});

// GET /api/chatbot/session/:id
router.get('/session/:id', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const session = (db.data.chatbotSessions || []).find((s) => s.id === req.params.id);
  if (!session) return res.status(404).json({ message: 'Session not found' });
  res.json(session);
});

// GET /api/chatbot/sessions/:userId
router.get('/sessions/:userId', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const list = (db.data.chatbotSessions || []).filter((s) => s.userId === req.params.userId);
  res.json(list);
});

// POST /api/chatbot/session
router.post('/session', async (req, res) => {
  const { userId } = req.body;
  const db = req.app.locals.db;
  await db.read();
  const now = new Date().toISOString();
  const newSession = {
    id: nanoid(),
    userId: userId || 'anonymous',
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
  db.data.chatbotSessions.push(newSession);
  await db.write();
  res.status(201).json(newSession);
});

// DELETE /api/chatbot/session/:id
router.delete('/session/:id', async (req, res) => {
  const db = req.app.locals.db;
  await db.read();
  const prev = db.data.chatbotSessions.length;
  db.data.chatbotSessions = (db.data.chatbotSessions || []).filter((s) => s.id !== req.params.id);
  if (db.data.chatbotSessions.length === prev) return res.status(404).json({ message: 'Session not found' });
  await db.write();
  res.status(204).end();
});

// GET /api/chatbot/session/:id/history
router.get('/session/:id/history', async (req, res) => {
  const limit = parseInt(req.query.limit || '50', 10);
  const db = req.app.locals.db;
  await db.read();
  const session = (db.data.chatbotSessions || []).find((s) => s.id === req.params.id);
  if (!session) return res.status(404).json({ message: 'Session not found' });
  const history = (session.messages || []).slice(-limit);
  res.json(history);
});

module.exports = router;
