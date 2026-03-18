/**
 * ApiLimitBanner.jsx - Shows when Gemini rate limit is hit
 * Displays a live countdown and auto-retry button for the pending message
 */
import { useState, useEffect, useCallback } from 'react';
import { useApiKey } from '../contexts/ApiKeyContext';
import { useChat } from '../contexts/ChatContext';

const ApiLimitBanner = ({ onAddKey, onSwitchKey }) => {
  const { clearError, error, sendMessage } = useChat();
  const { keys, activeKeyId, switchKey, activeKey } = useApiKey();

  // Countdown state — start from retryAfter returned by the API (default 30s)
  const initialSeconds = error?.retryAfter || 30;
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isRetrying, setIsRetrying] = useState(false);

  // Other keys to quickly switch to
  const otherKeys = keys.filter(k => k.id !== activeKeyId);

  // Live countdown
  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setInterval(() => {
      setSeconds(s => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [seconds]);

  // Auto-retry the SAME message once the countdown reaches 0
  const handleRetry = useCallback(async () => {
    if (!error?.pendingMessage || !error?.pendingApiKey || isRetrying) return;
    setIsRetrying(true);
    clearError();
    await sendMessage(error.pendingMessage, error.pendingApiKey);
    setIsRetrying(false);
  }, [error, clearError, sendMessage, isRetrying]);

  // Auto-trigger retry when countdown hits 0
  useEffect(() => {
    if (seconds === 0 && error?.pendingMessage) {
      handleRetry();
    }
  }, [seconds]); // eslint-disable-line

  const progress = Math.round((seconds / initialSeconds) * 100);

  return (
    <div className="mx-4 mb-3 animate-slide-in-up">
      <div className="glass rounded-2xl border border-amber-500/30 p-4 bg-amber-500/5">
        <div className="flex items-start gap-3">
          {/* Countdown ring */}
          <div className="flex-shrink-0 relative w-10 h-10">
            <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(245,158,11,0.2)" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15" fill="none"
                stroke="#f59e0b" strokeWidth="3"
                strokeDasharray={`${2 * Math.PI * 15}`}
                strokeDashoffset={`${2 * Math.PI * 15 * (1 - progress / 100)}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-amber-400">
              {seconds}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-amber-400">
              Rate Limit — Auto-retrying in {seconds}s
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {isRetrying
                ? '⏳ Sending your message...'
                : seconds === 0
                ? '🔄 Retrying now...'
                : `Free tier limit hit. Your message will be sent automatically when ready.`}
            </p>

            {/* Quick action buttons */}
            <div className="flex flex-wrap gap-2 mt-3">
              {/* Manual retry now */}
              {seconds > 0 && error?.pendingMessage && (
                <button
                  onClick={handleRetry}
                  disabled={isRetrying}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30 transition-all disabled:opacity-50"
                >
                  ↩ Retry Now
                </button>
              )}

              {/* Switch to another key */}
              {otherKeys.length > 0 && (
                <button
                  onClick={() => { switchKey(otherKeys[0].id); clearError(); }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary-600/80 hover:bg-primary-500 text-white transition-all"
                >
                  Switch to "{otherKeys[0].label}"
                </button>
              )}
              <button
                onClick={onSwitchKey}
                className="px-3 py-1.5 rounded-lg text-xs font-medium glass border hover:bg-white/10 transition-all"
                style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
              >
                🔄 Switch Key
              </button>
              <button
                onClick={onAddKey}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-primary-600 to-accent-purple text-white hover:opacity-90 transition-all"
              >
                + Add Key
              </button>
            </div>
          </div>

          {/* Dismiss */}
          <button
            onClick={clearError}
            className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity text-sm leading-none"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApiLimitBanner;
