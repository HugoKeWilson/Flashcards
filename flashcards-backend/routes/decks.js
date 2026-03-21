const express = require('express');
const { db } = require('../database');
const authenticate = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// GET /api/decks
router.get('/', (req, res) => {
  db.all(
    'SELECT * FROM decks WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch decks' });
      res.json(rows);
    }
  );
});

// POST /api/decks
router.post('/', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }

  db.run(
    'INSERT INTO decks (user_id, name) VALUES (?, ?)',
    [req.user.id, name.trim()],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to create deck' });
      db.get('SELECT * FROM decks WHERE id = ?', [this.lastID], (err2, row) => {
        if (err2) return res.status(500).json({ error: 'Failed to fetch created deck' });
        res.status(201).json(row);
      });
    }
  );
});

// PUT /api/decks/:id
router.put('/:id', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }

  db.get('SELECT * FROM decks WHERE id = ?', [req.params.id], (err, deck) => {
    if (err) return res.status(500).json({ error: 'Internal server error' });
    if (!deck) return res.status(404).json({ error: 'Deck not found' });
    if (deck.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    db.run(
      "UPDATE decks SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [name.trim(), req.params.id],
      function (err2) {
        if (err2) return res.status(500).json({ error: 'Failed to update deck' });
        db.get('SELECT * FROM decks WHERE id = ?', [req.params.id], (err3, row) => {
          if (err3) return res.status(500).json({ error: 'Failed to fetch updated deck' });
          res.json(row);
        });
      }
    );
  });
});

// DELETE /api/decks/:id
router.delete('/:id', (req, res) => {
  db.get('SELECT * FROM decks WHERE id = ?', [req.params.id], (err, deck) => {
    if (err) return res.status(500).json({ error: 'Internal server error' });
    if (!deck) return res.status(404).json({ error: 'Deck not found' });
    if (deck.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    db.run('DELETE FROM decks WHERE id = ?', [req.params.id], function (err2) {
      if (err2) return res.status(500).json({ error: 'Failed to delete deck' });
      res.json({ message: 'Deck deleted' });
    });
  });
});

module.exports = router;
