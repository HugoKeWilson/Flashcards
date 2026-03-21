const express = require('express');
const { db } = require('../database');
const authenticate = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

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

// POST /api/reviews
router.post('/', (req, res) => {
  const { card_id, rating, next_review_date } = req.body;
  if (!card_id || rating === undefined) {
    return res.status(400).json({ error: 'card_id and rating are required' });
  }

  ownsCard(card_id, req.user.id, (err, card) => {
    if (err) return res.status(500).json({ error: 'Internal server error' });
    if (!card) return res.status(404).json({ error: 'Card not found or access denied' });

    db.run(
      'INSERT INTO reviews (card_id, rating, next_review_date) VALUES (?, ?, ?)',
      [card_id, rating, next_review_date || null],
      function (err2) {
        if (err2) return res.status(500).json({ error: 'Failed to record review' });
        db.get('SELECT * FROM reviews WHERE id = ?', [this.lastID], (err3, row) => {
          if (err3) return res.status(500).json({ error: 'Failed to fetch review' });
          res.status(201).json(row);
        });
      }
    );
  });
});

// GET /api/reviews/due?deck_id=X
// Returns cards whose most recent next_review_date is <= today,
// plus cards that have never been reviewed (new cards).
router.get('/due', (req, res) => {
  const { deck_id } = req.query;
  if (!deck_id) {
    return res.status(400).json({ error: 'deck_id query parameter is required' });
  }

  // Verify deck ownership
  db.get(
    'SELECT id FROM decks WHERE id = ? AND user_id = ?',
    [deck_id, req.user.id],
    (err, deck) => {
      if (err) return res.status(500).json({ error: 'Internal server error' });
      if (!deck) return res.status(403).json({ error: 'Deck not found or access denied' });

      const today = new Date().toISOString().slice(0, 10);

      // New cards (never reviewed) + cards whose latest review is due today or earlier
      db.all(
        `SELECT cards.*,
                latest.last_reviewed_at,
                latest.next_review_date
         FROM cards
         LEFT JOIN (
           SELECT card_id,
                  MAX(reviewed_at) AS last_reviewed_at,
                  next_review_date
           FROM reviews
           WHERE card_id IN (SELECT id FROM cards WHERE deck_id = ?)
           GROUP BY card_id
         ) AS latest ON cards.id = latest.card_id
         WHERE cards.deck_id = ?
           AND (latest.card_id IS NULL OR latest.next_review_date <= ?)
         ORDER BY cards.created_at ASC`,
        [deck_id, deck_id, today],
        (err2, rows) => {
          if (err2) return res.status(500).json({ error: 'Failed to fetch due cards' });
          res.json(rows);
        }
      );
    }
  );
});

module.exports = router;
