/**
 * SettingsPanel.jsx - Slide-in drawer for full API key management
 * Add, view, switch, edit, and delete API keys
 */
import { useState } from 'react';
import { useApiKey } from '../contexts/ApiKeyContext';
import { validateApiKey } from '../utils/geminiApi';

const KeyCard = ({ apiKey, isActive, onSwitch, onDelete, onEdit }) => {
  const [showKey, setShowKey] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editLabel, setEditLabel] = useState(apiKey.label);
  const [editValue, setEditValue] = useState(apiKey.key);

  const handleSaveEdit = () => {
    onEdit(apiKey.id, { label: editLabel.trim() || apiKey.label, key: editValue.trim() || apiKey.key });
    setIsEditing(false);
  };

  // Mask the key for display
  const maskedKey = `${apiKey.key.substring(0, 8)}${'•'.repeat(16)}${apiKey.key.slice(-4)}`;

  return (
    <div
      className={`glass rounded-xl p-4 border transition-all mb-3 ${
        isActive ? 'border-primary-500/40 shadow-glow-sm' : ''
      }`}
      style={{ borderColor: isActive ? undefined : 'var(--border)' }}
    >
      {isEditing ? (
        <div className="space-y-2">
          <input
            type="text"
            value={editLabel}
            onChange={e => setEditLabel(e.target.value)}
            placeholder="Label"
            className="w-full px-3 py-2 rounded-lg glass border text-sm outline-none focus:ring-2 focus:ring-primary-500/50"
            style={{ borderColor: 'var(--border)', color: 'var(--text-primary)', background: 'var(--surface)' }}
          />
          <input
            type="text"
            value={editValue}
            onChange={e => setEditValue(e.target.value)}
            placeholder="API Key"
            className="w-full px-3 py-2 rounded-lg glass border text-sm outline-none focus:ring-2 focus:ring-primary-500/50 font-mono"
            style={{ borderColor: 'var(--border)', color: 'var(--text-primary)', background: 'var(--surface)' }}
          />
          <div className="flex gap-2">
            <button onClick={handleSaveEdit} className="flex-1 py-1.5 rounded-lg bg-primary-600 text-white text-xs font-medium hover:bg-primary-500 transition-all">
              Save
            </button>
            <button onClick={() => setIsEditing(false)} className="flex-1 py-1.5 rounded-lg glass border text-xs transition-all" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-gray-500'}`} />
              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {apiKey.label}
              </span>
              {isActive && <span className="text-xs px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">Active</span>}
            </div>
            <div className="flex gap-1">
              <button onClick={() => setIsEditing(true)} className="w-6 h-6 rounded-md flex items-center justify-center text-xs hover:bg-white/10 transition-all" style={{ color: 'var(--text-muted)' }} title="Edit">✏️</button>
              <button onClick={() => onDelete(apiKey.id)} className="w-6 h-6 rounded-md flex items-center justify-center text-xs hover:bg-red-500/20 transition-all" style={{ color: 'var(--text-muted)' }} title="Delete">🗑️</button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <code className="flex-1 text-xs font-mono truncate" style={{ color: 'var(--text-muted)' }}>
              {showKey ? apiKey.key : maskedKey}
            </code>
            <button
              onClick={() => setShowKey(v => !v)}
              className="text-xs hover:opacity-100 opacity-50 transition-opacity"
            >
              {showKey ? '🙈' : '👁️'}
            </button>
          </div>

          {!isActive && (
            <button
              onClick={() => onSwitch(apiKey.id)}
              className="mt-3 w-full py-1.5 rounded-lg text-xs font-medium glass border hover:bg-white/10 transition-all"
              style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
            >
              Switch to this key
            </button>
          )}
        </>
      )}
    </div>
  );
};

const SettingsPanel = ({ isOpen, onClose }) => {
  const { keys, activeKeyId, addKey, deleteKey, editKey, switchKey } = useApiKey();
  const [newLabel, setNewLabel] = useState('');
  const [newKeyValue, setNewKeyValue] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState('');
  const [showNewKey, setShowNewKey] = useState(false);
  const [success, setSuccess] = useState('');

  const handleAddKey = async (e) => {
    e.preventDefault();
    if (!newKeyValue.trim()) { setError('Please enter an API key.'); return; }
    setIsValidating(true);
    setError('');
    setSuccess('');

    const result = await validateApiKey(newKeyValue.trim());
    setIsValidating(false);

    if (!result.valid) {
      setError(result.error || 'Invalid API key.');
      return;
    }

    addKey(newLabel.trim() || `Key ${keys.length + 1}`, newKeyValue.trim());
    setNewLabel('');
    setNewKeyValue('');
    setSuccess('✅ API key added successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" onClick={onClose} />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-80 z-50 flex flex-col glass border-l transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ borderColor: 'var(--border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h2 className="font-bold text-sm gradient-text">API Key Settings</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Manage your Gemini API keys</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all"
            style={{ color: 'var(--text-muted)' }}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Add new key */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
              Add New Key
            </h3>
            <form onSubmit={handleAddKey} className="space-y-2.5">
              <input
                type="text"
                value={newLabel}
                onChange={e => setNewLabel(e.target.value)}
                placeholder="Label (optional)"
                className="w-full px-3 py-2.5 rounded-xl glass border text-sm outline-none focus:ring-2 focus:ring-primary-500/50 transition-all"
                style={{ borderColor: 'var(--border)', color: 'var(--text-primary)', background: 'var(--surface)' }}
              />
              <div className="relative">
                <input
                  type={showNewKey ? 'text' : 'password'}
                  value={newKeyValue}
                  onChange={e => { setNewKeyValue(e.target.value); setError(''); }}
                  placeholder="Gemini API Key (AIza...)"
                  className="w-full px-3 py-2.5 pr-10 rounded-xl glass border text-sm outline-none focus:ring-2 focus:ring-primary-500/50 transition-all font-mono"
                  style={{ borderColor: error ? '#f87171' : 'var(--border)', color: 'var(--text-primary)', background: 'var(--surface)' }}
                />
                <button type="button" onClick={() => setShowNewKey(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100 transition-opacity text-sm">
                  {showNewKey ? '🙈' : '👁️'}
                </button>
              </div>
              {error && <p className="text-red-400 text-xs">{error}</p>}
              {success && <p className="text-emerald-400 text-xs">{success}</p>}
              <button
                type="submit"
                disabled={isValidating}
                className="w-full py-2.5 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-primary-600 to-accent-purple hover:opacity-90 transition-all disabled:opacity-60"
              >
                {isValidating ? '⏳ Validating...' : '+ Add Key'}
              </button>
            </form>
          </div>

          <hr style={{ borderColor: 'var(--border)' }} />

          {/* Existing keys */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
              Saved Keys ({keys.length})
            </h3>
            {keys.length === 0 ? (
              <p className="text-xs text-center py-6" style={{ color: 'var(--text-muted)' }}>No API keys saved yet.</p>
            ) : (
              keys.map(k => (
                <KeyCard
                  key={k.id}
                  apiKey={k}
                  isActive={k.id === activeKeyId}
                  onSwitch={switchKey}
                  onDelete={deleteKey}
                  onEdit={editKey}
                />
              ))
            )}
          </div>

          {/* Info */}
          <div className="glass rounded-xl p-3 border" style={{ borderColor: 'var(--border)' }}>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              🔒 <strong>Secure:</strong> Your API keys are stored only in your browser's local storage and never transmitted to any server except directly to Google's Gemini API.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default SettingsPanel;
