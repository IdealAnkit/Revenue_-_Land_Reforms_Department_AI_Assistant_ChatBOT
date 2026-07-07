// Validate Route — performs a live API validation

const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const router = express.Router();

/**
 * POST /api/validate
 * Headers: x-api-key: <gemini_api_key>
 * Returns: { valid: boolean, error?: string }
 *
 * Performs a lightweight live API check to ensure the key is valid and working.
 */
router.post('/', async (req, res) => {
  const apiKey = (req.headers['x-api-key'] || '').trim();

  if (!apiKey) {
    return res.status(400).json({ valid: false, error: 'No API key provided.' });
  }



  try {
    // Perform a live API check
    const genAI = new GoogleGenerativeAI(apiKey);
    // Use gemini-2.5-flash-lite as the default model
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

    // We send a minimal request just to test authorization
    await model.generateContent('ping');

    // If it succeeds, the key is valid and works
    res.json({ valid: true });
  } catch (error) {
    console.error('API Key Validation Error:', error.message);
    res.json({
      valid: false,
      error: 'Invalid API key or API is unreachable. Please verify your Gemini API key.',
    });
  }
});

module.exports = router;
