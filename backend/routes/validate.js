// Validate Route — format-only validation (NO quota consumed)
// Real API auth validation happens naturally on the first chat message.
// Making a generateContent call just to validate wastes rate limits.

const express = require('express');
const router = express.Router();

/**
 * POST /api/validate
 * Headers: x-api-key: <gemini_api_key>
 * Returns: { valid: boolean, error?: string }
 *
 * Only checks the key format: Gemini/Google API keys start with 'AIza'
 * and are ~39 characters. No network call to Google is made here.
 */
router.post('/', (req, res) => {
  const apiKey = (req.headers['x-api-key'] || '').trim();

  if (!apiKey) {
    return res.status(400).json({ valid: false, error: 'No API key provided.' });
  }

  // Gemini / Google API keys always start with 'AIza' and are 35+ characters
  if (!apiKey.startsWith('AIza') || apiKey.length < 35) {
    return res.json({
      valid: false,
      error: 'API key format looks invalid. Gemini keys start with "AIza" and are ~39 characters long.',
    });
  }

  // Format is correct — accept it. Auth errors will surface on the first chat message.
  res.json({ valid: true });
});

module.exports = router;
