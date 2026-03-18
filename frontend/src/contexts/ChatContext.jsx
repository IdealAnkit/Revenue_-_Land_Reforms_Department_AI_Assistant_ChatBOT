/**
 * ChatContext.jsx - Chat session management
 * Manages multiple conversations, message history, and AI calls
 */
import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  getChatSessions,
  setChatSessions,
  getActiveSessionId,
  setActiveSessionId,
} from '../utils/storage';
import { sendMessage as apiSendMessage } from '../utils/geminiApi';

const ChatContext = createContext(null);

const createNewSession = () => ({
  id: uuidv4(),
  title: 'New Chat',
  messages: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

/** Extract a readable title from the first user message */
const generateTitle = (message) => {
  const trimmed = message.trim();
  return trimmed.length > 50 ? trimmed.substring(0, 47) + '...' : trimmed;
};

export const ChatProvider = ({ children }) => {
  const [sessions, setSessions] = useState(() => {
    const saved = getChatSessions();
    if (saved.length === 0) {
      const initial = createNewSession();
      setChatSessions([initial]);
      return [initial];
    }
    return saved;
  });

  const [activeSessionId, setActiveSessionIdState] = useState(() => {
    const savedId = getActiveSessionId();
    const allSessions = getChatSessions();
    if (savedId && allSessions.find(s => s.id === savedId)) return savedId;
    return allSessions.length > 0 ? allSessions[0].id : null;
  });

  const [isLoading, setIsLoading] = useState(false);
  // error: { code, message, retryAfter?, pendingMessage?, pendingApiKey? }
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  /** Persist updated sessions */
  const persistSessions = useCallback((newSessions) => {
    setSessions(newSessions);
    setChatSessions(newSessions);
  }, []);

  const activeSession = sessions.find(s => s.id === activeSessionId) || null;

  /** Create a new chat session and switch to it */
  const newChat = useCallback(() => {
    const session = createNewSession();
    const newSessions = [session, ...sessions];
    persistSessions(newSessions);
    setActiveSessionIdState(session.id);
    setActiveSessionId(session.id);
    setError(null);
    return session;
  }, [sessions, persistSessions]);

  /** Switch to an existing session */
  const switchChat = useCallback((id) => {
    if (sessions.find(s => s.id === id)) {
      setActiveSessionIdState(id);
      setActiveSessionId(id);
      setError(null);
    }
  }, [sessions]);

  /** Delete a session */
  const deleteChat = useCallback((id) => {
    const newSessions = sessions.filter(s => s.id !== id);
    
    // If deleting active session, switch to first available or create new
    if (id === activeSessionId) {
      const remaining = newSessions;
      if (remaining.length === 0) {
        const fresh = createNewSession();
        persistSessions([fresh]);
        setActiveSessionIdState(fresh.id);
        setActiveSessionId(fresh.id);
      } else {
        persistSessions(remaining);
        setActiveSessionIdState(remaining[0].id);
        setActiveSessionId(remaining[0].id);
      }
    } else {
      persistSessions(newSessions);
    }
  }, [sessions, activeSessionId, persistSessions]);

  /** Send a message and get AI response */
  const sendMessage = useCallback(async (content, apiKey) => {
    if (!content.trim() || !apiKey || isLoading) return;
    setError(null);

    const userMsg = {
      id: uuidv4(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date().toISOString(),
    };

    // Add user message to session
    let updatedSessions = sessions.map(s => {
      if (s.id !== activeSessionId) return s;
      const newMessages = [...s.messages, userMsg];
      return {
        ...s,
        messages: newMessages,
        // Auto-title from first message
        title: s.messages.length === 0 ? generateTitle(content) : s.title,
        updatedAt: new Date().toISOString(),
      };
    });
    persistSessions(updatedSessions);

    setIsLoading(true);

    try {
      // Prepare history for Gemini (exclude any error messages)
      const currentSession = updatedSessions.find(s => s.id === activeSessionId);
      const history = currentSession.messages
        .filter(m => !m.isError)
        .slice(0, -1) // exclude the just-added user msg (sent separately)
        .map(m => ({ role: m.role === 'user' ? 'user' : 'model', content: m.content }));

      const { text } = await apiSendMessage(apiKey, history, content.trim());

      const aiMsg = {
        id: uuidv4(),
        role: 'model',
        content: text,
        timestamp: new Date().toISOString(),
      };

      updatedSessions = updatedSessions.map(s =>
        s.id === activeSessionId
          ? { ...s, messages: [...s.messages, aiMsg], updatedAt: new Date().toISOString() }
          : s
      );
      persistSessions(updatedSessions);
    } catch (err) {
      const errorCode = err.code || 'API_ERROR';
      // Include retryAfter and the pending message so the banner can auto-retry
      setError({
        code: errorCode,
        message: err.message,
        retryAfter: err.retryAfter || null,
        pendingMessage: content.trim(),
        pendingApiKey: apiKey,
      });
    } finally {
      setIsLoading(false);
    }
  }, [sessions, activeSessionId, isLoading, persistSessions]);

  /** Regenerate the last AI response */
  const regenerateLastResponse = useCallback(async (apiKey) => {
    if (!apiKey || isLoading) return;
    const session = sessions.find(s => s.id === activeSessionId);
    if (!session || session.messages.length < 2) return;

    // Find last user message
    const msgs = session.messages.filter(m => !m.isError);
    const lastUserIdx = [...msgs].reverse().findIndex(m => m.role === 'user');
    if (lastUserIdx === -1) return;
    const lastUserMsg = msgs[msgs.length - 1 - lastUserIdx];

    // Remove last AI message
    const trimmedMessages = session.messages.slice(0, -1);
    let updatedSessions = sessions.map(s =>
      s.id === activeSessionId
        ? { ...s, messages: trimmedMessages, updatedAt: new Date().toISOString() }
        : s
    );
    persistSessions(updatedSessions);

    setIsLoading(true);
    setError(null);

    try {
      const history = trimmedMessages
        .filter(m => !m.isError && m.id !== lastUserMsg.id)
        .map(m => ({ role: m.role === 'user' ? 'user' : 'model', content: m.content }));

      const { text } = await apiSendMessage(apiKey, history, lastUserMsg.content);

      const aiMsg = {
        id: uuidv4(),
        role: 'model',
        content: text,
        timestamp: new Date().toISOString(),
      };

      updatedSessions = updatedSessions.map(s =>
        s.id === activeSessionId
          ? { ...s, messages: [...s.messages, aiMsg], updatedAt: new Date().toISOString() }
          : s
      );
      persistSessions(updatedSessions);
    } catch (err) {
      setError({ code: err.code || 'API_ERROR', message: err.message });
    } finally {
      setIsLoading(false);
    }
  }, [sessions, activeSessionId, isLoading, persistSessions]);

  const clearError = useCallback(() => setError(null), []);

  return (
    <ChatContext.Provider value={{
      sessions,
      activeSession,
      activeSessionId,
      isLoading,
      error,
      newChat,
      switchChat,
      deleteChat,
      sendMessage,
      regenerateLastResponse,
      clearError,
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
};
