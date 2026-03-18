/**
 * ApiKeyContext.jsx - Manages saved Gemini API keys
 * Keys are stored in localStorage only — never sent to a server at rest
 */
import { createContext, useContext, useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  getApiKeys,
  setApiKeys,
  getActiveKeyId,
  setActiveKeyId,
} from '../utils/storage';

const ApiKeyContext = createContext(null);

export const ApiKeyProvider = ({ children }) => {
  const [keys, setKeys] = useState(() => getApiKeys());
  const [activeKeyId, setActiveKeyIdState] = useState(() => {
    const savedId = getActiveKeyId();
    const savedKeys = getApiKeys();
    // Validate saved active id still exists
    if (savedId && savedKeys.find(k => k.id === savedId)) return savedId;
    return savedKeys.length > 0 ? savedKeys[0].id : null;
  });

  /** Persist keys to storage and update state */
  const persistKeys = useCallback((newKeys) => {
    setKeys(newKeys);
    setApiKeys(newKeys);
  }, []);

  /** Get the active API key value */
  const activeKey = keys.find(k => k.id === activeKeyId) || null;

  /** Add a new API key */
  const addKey = useCallback((label, keyValue) => {
    const newKey = {
      id: uuidv4(),
      label: label || `Key ${keys.length + 1}`,
      key: keyValue,
      addedAt: new Date().toISOString(),
    };
    const newKeys = [...keys, newKey];
    persistKeys(newKeys);

    // If no active key, set this as active
    if (!activeKeyId) {
      setActiveKeyIdState(newKey.id);
      setActiveKeyId(newKey.id);
    }
    return newKey;
  }, [keys, activeKeyId, persistKeys]);

  /** Delete an API key */
  const deleteKey = useCallback((id) => {
    const newKeys = keys.filter(k => k.id !== id);
    persistKeys(newKeys);

    // If the deleted key was active, switch to first remaining
    if (id === activeKeyId) {
      const nextId = newKeys.length > 0 ? newKeys[0].id : null;
      setActiveKeyIdState(nextId);
      setActiveKeyId(nextId);
    }
  }, [keys, activeKeyId, persistKeys]);

  /** Edit an API key's label or value */
  const editKey = useCallback((id, updates) => {
    const newKeys = keys.map(k => k.id === id ? { ...k, ...updates } : k);
    persistKeys(newKeys);
  }, [keys, persistKeys]);

  /** Switch the active API key */
  const switchKey = useCallback((id) => {
    if (keys.find(k => k.id === id)) {
      setActiveKeyIdState(id);
      setActiveKeyId(id);
    }
  }, [keys]);

  return (
    <ApiKeyContext.Provider value={{
      keys,
      activeKeyId,
      activeKey,
      addKey,
      deleteKey,
      editKey,
      switchKey,
      hasKeys: keys.length > 0,
    }}>
      {children}
    </ApiKeyContext.Provider>
  );
};

export const useApiKey = () => {
  const ctx = useContext(ApiKeyContext);
  if (!ctx) throw new Error('useApiKey must be used within ApiKeyProvider');
  return ctx;
};
