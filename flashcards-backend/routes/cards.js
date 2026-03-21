const express = require('express');
const { db } = require('../database');
const authenticate = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// Verify that a deck belongs to the authenticated user
function ownsDeck(deckId, userId, callback) {
  db.get('SELECT id FROM decks WHERE id = ? AND user_id = ?', [deckId, userId], callback);
}

// Verify that a card belongs to the authenticated user (via deck ownership)
function ownsCard(cardId, userId, callback) {
  db.get(
    `SELECT cards.id FROM cards
     JOIN decks ON cards.deck_id = decks.id
     WHERE cards.id = ? AND decks.user_id = ?`,
    [cardId, userId],
    callback
  );
}

// GET /api/cards              → all cards for the authenticated user
// GET /api/cards?deck_id=X   → cards for a specific deck
router.get('/', (req, res) => {
  const { deck_id } = req.query;

  if (deck_id) {
    ownsDeck(deck_id, req.user.id, (err, deck) => {
      if (err) return res.status(500).json({ error: 'Internal server error' });
      if (!deck) return res.status(403).json({ error: 'Deck not found or access denied' });

      db.all(
        'SELECT * FROM cards WHERE deck_id = ? ORDER BY created_at ASC',
        [deck_id],
        (err2, rows) => {
          if (err2) return res.status(500).json({ error: 'Failed to fetch cards' });
          res.json(rows);
        }
      );
    });
  } else {
    // All cards for the user, across all their decks
    db.all(
      `SELECT cards.* FROM cards
       JOIN decks ON cards.deck_id = decks.id
       WHERE decks.user_id = ?
       ORDER BY cards.deck_id ASC, cards.created_at ASC`,
      [req.user.id],
      (err, rows) => {
        if (err) return res.status(500).json({ error: 'Failed to fetch cards' });
        res.json(rows);
      }
    );
  }
});

// POST /api/cards
router.post('/', (req, res) => {
  const { deck_id, front, back, metadata } = req.body;
  if (!deck_id || front === undefined || back === undefined) {
    return res.status(400).json({ error: 'deck_id, front, and back are required' });
  }

  ownsDeck(deck_id, req.user.id, (err, deck) => {
    if (err) return res.status(500).json({ error: 'Internal server error' });
    if (!deck) return res.status(403).json({ error: 'Deck not found or access denied' });

    const metaStr = metadata !== undefined ? JSON.stringify(metadata) : null;

    db.run(
      'INSERT INTO cards (deck_id, front, back, metadata) VALUES (?, ?, ?, ?)',
      [deck_id, front, back, metaStr],
      function (err2) {
        if (err2) return res.status(500).json({ error: 'Failed to create card' });
        db.get('SELECT * FROM cards WHERE id = ?', [this.lastID], (err3, row) => {
          if (err3) return res.status(500).json({ error: 'Failed to fetch created card' });
          res.status(201).json(row);
        });
      }
    );
  });
});

// PUT /api/cards/:id
router.put('/:id', (req, res) => {
  const { front, back, metadata } = req.body;

  ownsCard(req.params.id, req.user.id, (err, card) => {
    if (err) return res.status(500).json({ error: 'Internal server error' });
    if (!card) return res.status(404).json({ error: 'Card not found or access denied' });

    db.get('SELECT * FROM cards WHERE id = ?', [req.params.id], (err2, existing) => {
      if (err2) return res.status(500).json({ error: 'Internal server error' });

      const newFront = front !== undefined ? front : existing.front;
      const newBack = back !== undefined ? back : existing.back;
      const metaStr = metadata !== undefined ? JSON.stringify(metadata) : existing.metadata;

      db.run(
        'UPDATE cards SET front = ?, back = ?, metadata = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [newFront, newBack, metaStr, req.params.id],
        function (err3) {
          if (err3) return res.status(500).json({ error: 'Failed to update card' });
          db.get('SELECT * FROM cards WHERE id = ?', [req.params.id], (err4, row) => {
            if (err4) return res.status(500).json({ error: 'Failed to fetch updated card' });
            res.json(row);
          });
        }
      );
    });
  });
});

// DELETE /api/cards/:id
router.delete('/:id', (req, res) => {
  ownsCard(req.params.id, req.user.id, (err, card) => {
    if (err) return res.status(500).json({ error: 'Internal server error' });
    if (!card) return res.status(404).json({ error: 'Card not found or access denied' });

    db.run('DELETE FROM cards WHERE id = ?', [req.params.id], function (err2) {
      if (err2) return res.status(500).json({ error: 'Failed to delete card' });
      res.json({ message: 'Card deleted' });
    });
  });
});

module.exports = router;
