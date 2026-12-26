/**
 * geminiApi.js - Client-side wrapper for the backend Gemini proxy
 * Makes POST requests to /api/chat with the user's API key in the header
 */

// In production the API runs in the same Vercel project as the site.
const API_BASE = (import.meta.env.DEV && import.meta.env.VITE_API_URL) || '/api';

/**
 * Send a message through the Gemini API via our backend proxy
 * @param {string} apiKey - Gemini API key from localStorage
 * @param {Array<{role: 'user'|'model', content: string}>} history - Conversation history
 * @param {string} message - New user message
 * @param {string} [model] - Gemini model to use (the server picks the default)
 * @returns {Promise<{text: string}>}
 * @throws {Error} with .code property: QUOTA_EXCEEDED | INVALID_API_KEY | API_ERROR | MISSING_API_KEY
 */
export const sendMessage = async (apiKey, history, message, model) => {
  const response = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify({ message, history, model }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    const err = new Error(data.message || 'Failed to get response');
    err.code = data.error || 'API_ERROR';
    if (data.retryAfter) err.retryAfter = data.retryAfter; // pass countdown to context
    throw err;
  }

  return { text: data.message };
};

/**
 * Validate a Gemini API key via the backend
 * @param {string} apiKey
 * @returns {Promise<{valid: boolean, warning?: string, error?: string}>}
 */
export const validateApiKey = async (apiKey) => {
  try {
    const response = await fetch(`${API_BASE}/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
    });
    return await response.json();
  } catch {
    return { valid: false, error: 'Network error. Please check your connection.' };
  }
};
