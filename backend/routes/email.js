const express = require('express');
const router = express.Router();

// Email sending feature has been removed.
// Keep a safe 404 handler so any existing calls fail clearly.
router.all('*', (req, res) => {
  res.status(404).json({ success: false, error: 'Email service removed' });
});

module.exports = router;
