/**
 * ApiKeyModal.jsx - First-time API key entry modal
 * Branded for Department of Revenue and Land Reforms
 */
import { useState } from 'react';
import { validateApiKey } from '../utils/geminiApi';
import { useApiKey } from '../contexts/ApiKeyContext';

const ApiKeyModal = ({ onClose }) => {
  const { addKey } = useApiKey();
  const [keyValue, setKeyValue] = useState('');
  const [label, setLabel] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState('');
  const [showKey, setShowKey] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!keyValue.trim()) { setError('Please enter your Gemini API key.'); return; }
    setIsValidating(true);
    setError('');
    const result = await validateApiKey(keyValue.trim());
    setIsValidating(false);
    if (!result.valid) { setError(result.error || 'Invalid API key. Please check and try again.'); return; }
    addKey(label.trim() || 'My Gemini Key', keyValue.trim());
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal */}
      <div className="relative w-full max-w-md glass-strong rounded-2xl shadow-glow-lg animate-slide-in-up overflow-hidden">

        {/* Government top-strip (tricolour accent) */}
        <div className="h-1.5 w-full" style={{
          background: 'linear-gradient(90deg, #ff9933 33%, #ffffff 33%, #ffffff 66%, #138808 66%)'
        }} />

        <div className="p-8">
          {/* Emblem + Title */}
          <div className="flex flex-col items-center mb-6">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4 text-4xl shadow-glow border border-primary-600/30"
              style={{ background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)' }}
            >
              🏛️
            </div>
            <p className="text-xs font-semibold tracking-widest uppercase text-center mb-1"
               style={{ color: 'var(--text-muted)' }}>
              Government of India
            </p>
            <h1 className="text-xl font-bold gradient-text text-center leading-tight">
              Dept. of Revenue &amp; Land Reforms
            </h1>
            <p className="text-sm font-medium text-center mt-1"
               style={{ color: '#d97706' }}>
              AI Citizen Assistant
            </p>
            <p className="text-xs text-center mt-2 max-w-xs" style={{ color: 'var(--text-secondary)' }}>
              Enter your Google Gemini API key to access the AI assistant.
              Your key is stored securely in your browser only.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Key Label <span className="opacity-50">(optional)</span>
              </label>
              <input
                type="text"
                value={label}
                onChange={e => setLabel(e.target.value)}
                placeholder="e.g. Official Department Key"
                className="w-full px-4 py-2.5 rounded-xl glass border text-sm outline-none focus:ring-2 focus:ring-primary-500/50 transition-all"
                style={{ borderColor: 'var(--border)', color: 'var(--text-primary)', background: 'var(--surface)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Gemini API Key <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={keyValue}
                  onChange={e => { setKeyValue(e.target.value); setError(''); }}
                  placeholder="AIza..."
                  className="w-full px-4 py-2.5 pr-12 rounded-xl glass border text-sm outline-none focus:ring-2 focus:ring-primary-500/50 transition-all font-mono"
                  style={{ borderColor: error ? '#f87171' : 'var(--border)', color: 'var(--text-primary)', background: 'var(--surface)' }}
                  required
                />
                <button type="button" onClick={() => setShowKey(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100 transition-opacity">
                  {showKey ? '🙈' : '👁️'}
                </button>
              </div>
              {error && <p className="text-red-400 text-xs mt-1.5">{error}</p>}
            </div>

            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Get your free API key at{' '}
              <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer"
                className="text-primary-400 hover:text-primary-300 underline">
                Google AI Studio
              </a>
            </p>

            <button
              type="submit"
              disabled={isValidating}
              className="w-full py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-glow"
              style={{ background: 'linear-gradient(135deg, #1d4ed8, #1e40af)' }}
            >
              {isValidating ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Verifying...
                </span>
              ) : 'Access AI Assistant'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;
