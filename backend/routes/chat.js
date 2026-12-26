// Chat Route — proxies messages to Google Gemini API
// API key is passed in x-api-key header from the frontend (stored in localStorage)

const express = require('express');
const { GoogleGenAI } = require('@google/genai');
const { DEFAULT_MODEL, SYSTEM_INSTRUCTION } = require('../config');
const router = express.Router();

/**
 * Parse the retryDelay (in seconds) from a Gemini 429 error's details array.
 * The SDK exposes errorDetails on the error object.
 * Falls back to 30 seconds if not found.
 */
const parseRetryDelay = (err) => {
  try {
    const details = err.errorDetails || [];
    const retryInfo = details.find(
      (d) => d['@type'] && d['@type'].includes('RetryInfo')
    );
    if (retryInfo && retryInfo.retryDelay) {
      return parseInt(String(retryInfo.retryDelay).replace('s', ''), 10) || 30;
    }

    // Fallback: try to extract from message string e.g. "retry in 30.5s"
    const match = (err.message || '').match(/retry[^\d]*(\d+(?:\.\d+)?)\s*s/i);
    if (match) return Math.ceil(parseFloat(match[1]));
  } catch (_) {}
  return 30;
};

/**
 * POST /api/chat
 * Body: { message: string, history: Array<{role, content}>, model?: string }
 * Headers: x-api-key: <gemini_api_key>
 */
router.post('/', async (req, res) => {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(400).json({
      error: 'MISSING_API_KEY',
      message: 'No API key provided. Please add a Gemini API key in settings.',
    });
  }

  const { message, history = [], model = DEFAULT_MODEL } = req.body;

  if (!message || typeof message !== 'string' || message.trim() === '') {
    return res.status(400).json({ error: 'INVALID_MESSAGE', message: 'Message is required.' });
  }

  try {
    const client = new GoogleGenAI({ apiKey });

    // Build the complete conversation in the current Gemini SDK format.
    const contents = history.map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));
    contents.push({ role: 'user', parts: [{ text: message.trim() }] });

    const response = await client.models.generateContent({
      model,
      contents,
      config: { systemInstruction: SYSTEM_INSTRUCTION, maxOutputTokens: 8192, temperature: 0.4 },
    });
    const text = response.text;

    res.json({
      success: true,
      message: text,
      model,
      usage: response.usageMetadata || null,
    });
  } catch (err) {
    console.error('Gemini API Error:', err.status, err.message?.slice(0, 120));

    const errMsg = (err.message || '').toLowerCase();

    // Rate limit / quota — parse retryDelay from API response
    if (
      err.status === 429 ||
      errMsg.includes('429') ||
      errMsg.includes('quota') ||
      errMsg.includes('rate') ||
      errMsg.includes('resource_exhausted')
    ) {
      const retryAfter = parseRetryDelay(err);
      return res.status(429).json({
        error: 'QUOTA_EXCEEDED',
        message: `Rate limit reached. Retry in ${retryAfter}s.`,
        retryAfter, // seconds client should wait before retrying
      });
    }

    // Invalid API key
    if (
      err.status === 400 ||
      err.status === 401 ||
      err.status === 403 ||
      errMsg.includes('api_key_invalid') ||
      errMsg.includes('api key not valid')
    ) {
      return res.status(401).json({
        error: 'INVALID_API_KEY',
        message: 'The provided API key is invalid.',
      });
    }

    res.status(500).json({
      error: 'API_ERROR',
      message: err.message || 'Failed to get a response from Gemini.',
    });
  }
});

module.exports = router;
