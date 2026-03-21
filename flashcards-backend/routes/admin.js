const express = require('express');
const bcrypt = require('bcrypt');
const { db } = require('../database');

const router = express.Router();

// Require ADMIN_SECRET env var if set
router.use((req, res, next) => {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return next(); // no secret set = local dev, allow all
  const auth = req.headers.authorization;
  if (!auth || auth !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});

// GET /api/admin/users — list all users with deck/card counts
router.get('/users', (req, res) => {
  db.all(`
    SELECT u.id, u.username, u.created_at,
      COUNT(DISTINCT d.id) AS deck_count,
      COUNT(DISTINCT c.id) AS card_count
    FROM users u
    LEFT JOIN decks d ON d.user_id = u.id
    LEFT JOIN cards c ON c.deck_id = d.id
    GROUP BY u.id
    ORDER BY u.id
  `, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// POST /api/admin/reset-password — reset a user's password
router.post('/reset-password', async (req, res) => {
  const { userId, newPassword } = req.body;
  if (!userId || !newPassword) return res.status(400).json({ error: 'userId and newPassword required' });
  if (newPassword.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  try {
    const hash = await bcrypt.hash(newPassword, 10);
    db.run('UPDATE users SET password_hash = ? WHERE id = ?', [hash, userId], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
      res.json({ ok: true });
    });
  } catch {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/admin/users/:id — delete a user and all their data
router.delete('/users/:id', (req, res) => {
  db.run('DELETE FROM users WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ ok: true });
  });
});

module.exports = router;
