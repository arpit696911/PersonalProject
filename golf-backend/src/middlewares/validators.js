/**
 * Mutates and rigidly sanitizes incoming score creation payloads cleanly.
 * Protects controller from dealing with malicious strings or SQL injection attempts.
 */
const sanitizeScoreRequest = (req, res, next) => {
  let { score_value, date_played } = req.body;
  
  if (score_value === undefined) return res.status(400).json({ error: 'Score is required' });
  
  // Strict cast to base-10 integer and boundary verification
  const val = parseInt(score_value, 10);
  if (isNaN(val) || val < 1 || val > 45) {
     return res.status(400).json({ error: 'Score must be a whole number between 1 and 45' });
  }
  
  // Date validation preventing invalid stamps
  if (!date_played || typeof date_played !== 'string') {
     return res.status(400).json({ error: 'Valid date_played string is required' });
  }

  const stamp = Date.parse(date_played);
  if (isNaN(stamp)) {
     return res.status(400).json({ error: 'Invalid date format' });
  }
  
  const playedDate = new Date(stamp);
  if (playedDate > new Date()) {
     return res.status(400).json({ error: 'Date played cannot be in the future' });
  }
  
  // Purify payload exactly for the controller
  req.body.score_value = val;
  req.body.date_played = playedDate.toISOString().slice(0, 10);
  
  next();
};

/**
 * Protects exactly required constraints for Draw Publishing
 */
const sanitizeDrawPublishMode = (req, res, next) => {
    let { drawnNumbers } = req.body;
    
    if (!drawnNumbers || !Array.isArray(drawnNumbers) || drawnNumbers.length !== 5) {
      return res.status(400).json({ error: 'Must provide exactly 5 numbers' });
    }

    // Ensure they are strictly unique integers bounded properly 1-45
    const sanitized = [];
    const unique = new Set();
    
    for (let num of drawnNumbers) {
        const val = parseInt(num, 10);
        if (isNaN(val) || val < 1 || val > 45 || unique.has(val)) {
            return res.status(400).json({ error: 'Drawn numbers must be unique, valid base-10 integers between 1 and 45' });
        }
        unique.add(val);
        sanitized.push(val);
    }
    
    // Always sort array predictably mapping for easier controller validation
    req.body.drawnNumbers = sanitized.sort((a, b) => a - b);
    next();
}

module.exports = { sanitizeScoreRequest, sanitizeDrawPublishMode };
