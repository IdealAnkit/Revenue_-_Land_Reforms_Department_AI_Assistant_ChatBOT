// Validate Route — performs a live API validation

const express = require('express');
const { GoogleGenAI } = require('@google/genai');
const { DEFAULT_MODEL } = require('../config');
const router = express.Router();

const getErrorStatus = (error) => error.status || error.statusCode || error.response?.status;

const validationError = (error) => {
  const status = getErrorStatus(error);
  const message = (error.message || '').toLowerCase();

  if (
    status === 401 ||
    message.includes('api_key_invalid') ||
    message.includes('api key not valid') ||
    message.includes('invalid api key')
  ) {
    return { status: 401, error: 'This Gemini API key is invalid or has been revoked.' };
  }

  if (status === 403) {
    return {
      status: 403,
      error: 'This API key is not allowed to use the Gemini API. Check its API restrictions and project permissions.',
    };
  }

  if (status === 429 || message.includes('quota') || message.includes('resource_exhausted')) {
    return { status: 429, error: 'Gemini accepted the key, but its quota or rate limit has been reached. Please try again later.' };
  }

  if (status === 404 || message.includes('not found') || message.includes('not supported')) {
    return {
      status: 502,
      error: 'The validation model is unavailable for this API key or is not currently supported by Gemini.',
    };
  }

  if (!status) {
    return { status: 503, error: 'Could not reach the Gemini API. Check the backend network connection and try again.' };
  }

  return { status: 502, error: 'Gemini could not validate this key. Please try again or check the backend logs.' };
};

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
    // Use the current Gemini SDK, matching the Python `google.genai` client.
    const client = new GoogleGenAI({ apiKey });
    await client.models.generateContent({
      model: DEFAULT_MODEL,
      contents: 'ping',
      config: { maxOutputTokens: 1 },
    });

    // If it succeeds, the key is valid and works
    res.json({ valid: true });
  } catch (error) {
    const details = validationError(error);
    console.error('API Key Validation Error:', getErrorStatus(error), error.message);
    res.status(details.status).json({
      valid: false,
      error: details.error,
    });
  }
});

module.exports = router;
