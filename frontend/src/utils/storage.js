/**
 * storage.js - LocalStorage helpers with typed wrappers
 * All app data lives in the browser — API keys, chat sessions, preferences
 */

const KEYS = {
  API_KEYS: 'geminichat_api_keys',
  ACTIVE_KEY: 'geminichat_active_key',
  CHAT_SESSIONS: 'geminichat_sessions',
  ACTIVE_SESSION: 'geminichat_active_session',
  THEME: 'geminichat_theme',
};

/** Generic getter with default */
const get = (key, defaultValue = null) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
};

/** Generic setter */
const set = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('localStorage write error:', e);
  }
};

// ---- API Key management ----
/**
 * @returns {Array<{id, label, key, addedAt}>}
 */
export const getApiKeys = () => get(KEYS.API_KEYS, []);

export const setApiKeys = (keys) => set(KEYS.API_KEYS, keys);

export const getActiveKeyId = () => get(KEYS.ACTIVE_KEY, null);

export const setActiveKeyId = (id) => set(KEYS.ACTIVE_KEY, id);

// ---- Chat Sessions ----
/**
 * @returns {Array<{id, title, messages, createdAt, updatedAt}>}
 */
export const getChatSessions = () => get(KEYS.CHAT_SESSIONS, []);

export const setChatSessions = (sessions) => set(KEYS.CHAT_SESSIONS, sessions);

export const getActiveSessionId = () => get(KEYS.ACTIVE_SESSION, null);

export const setActiveSessionId = (id) => set(KEYS.ACTIVE_SESSION, id);

// ---- Theme ----
export const getTheme = () => get(KEYS.THEME, 'dark');

export const setTheme = (theme) => set(KEYS.THEME, theme);
