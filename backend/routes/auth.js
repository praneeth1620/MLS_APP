const express = require('express');
const router = express.Router();

// POST /api/auth/login
router.post('/auth/login', async (req, res) => {
  const { employeeId, password } = req.body || {};
  const db = req.app.locals.db;
  const users = (db.data && db.data.users) || [];

  const user = users.find((u) => String(u.employeeId) === String(employeeId) && u.password === password);
  if (!user) {
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  }

  const { password: _p, ...safe } = user;
  return res.json({ success: true, user: safe });
});

// POST /api/auth/create-user
// Body: { adminId, adminPassword, user: { employeeId, password, name, role } }
router.post('/auth/create-user', async (req, res) => {
  const { adminId, adminPassword, user } = req.body || {};
  const db = req.app.locals.db;
  db.data = db.data || {};
  db.data.users = db.data.users || [];

  const admin = db.data.users.find((u) => String(u.employeeId) === String(adminId) && u.password === adminPassword && u.role === 'admin');
  if (!admin) return res.status(403).json({ success: false, error: 'Unauthorized' });

  if (!user || !user.employeeId || !user.password) {
    return res.status(400).json({ success: false, error: 'Missing user fields' });
  }

  const exists = db.data.users.find((u) => String(u.employeeId) === String(user.employeeId));
  if (exists) return res.status(409).json({ success: false, error: 'Employee ID already exists' });

  const newUser = {
    id: `user-${Date.now()}`,
    employeeId: String(user.employeeId),
    password: String(user.password),
    role: user.role || 'staff',
    name: user.name || ''
  };

  db.data.users.push(newUser);
  try {
    await db.write();
  } catch (e) {
    console.error('Failed to write db', e);
    return res.status(500).json({ success: false, error: 'Failed to persist user' });
  }

  const { password: _p, ...safe } = newUser;
  return res.json({ success: true, user: safe });
});

// GET /api/auth/user/:employeeId - fetch user by employeeId
router.get('/auth/user/:employeeId', async (req, res) => {
  const { employeeId } = req.params || {};
  const db = req.app.locals.db;
  const users = (db.data && db.data.users) || [];
  const user = users.find((u) => String(u.employeeId) === String(employeeId));
  if (!user) return res.status(404).json({ success: false, error: 'Not found' });
  const { password: _p, ...safe } = user;
  return res.json({ success: true, user: safe });
});

// GET /api/auth/user-by-id/:id - fetch user by internal id
router.get('/auth/user-by-id/:id', async (req, res) => {
  const { id } = req.params || {};
  const db = req.app.locals.db;
  const users = (db.data && db.data.users) || [];
  const user = users.find((u) => String(u.id) === String(id));
  if (!user) return res.status(404).json({ success: false, error: 'Not found' });
  const { password: _p, ...safe } = user;
  return res.json({ success: true, user: safe });
});

module.exports = router;

