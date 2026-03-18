/**
 * ChatInput.jsx - Auto-resizing textarea with send button
 * Branded for Dept. of Revenue and Land Reforms
 */
import { useState, useRef, useEffect } from 'react';
import { useChat } from '../contexts/ChatContext';
import { useApiKey } from '../contexts/ApiKeyContext';

const ChatInput = ({ onNeedApiKey }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);
  const { sendMessage, isLoading } = useChat();
  const { activeKey } = useApiKey();

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    if (!activeKey) { onNeedApiKey?.(); return; }
    sendMessage(input.trim(), activeKey.key);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="px-4 pb-4 pt-2">
      <div
        className="glass rounded-2xl border p-3 flex items-end gap-3 transition-all focus-within:ring-2 focus-within:ring-primary-600/40 focus-within:border-primary-600/30"
        style={{ borderColor: 'var(--border)' }}
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            activeKey
              ? 'Ask about land records, property, revenue... (Enter to send)'
              : 'Add an API key to access the assistant...'
          }
          disabled={isLoading}
          rows={1}
          className="flex-1 resize-none bg-transparent outline-none text-sm leading-relaxed disabled:opacity-50"
          style={{ color: 'var(--text-primary)', maxHeight: '180px', overflowY: 'auto' }}
        />

        {/* Send button — Government blue */}
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center shadow-glow-sm transition-all hover:scale-105 hover:shadow-glow disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          style={{ background: 'linear-gradient(135deg, #1d4ed8, #1e40af)' }}
        >
          {isLoading ? (
            <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
          ) : (
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
            </svg>
          )}
        </button>
      </div>

      <p className="text-center text-xs mt-2 opacity-40" style={{ color: 'var(--text-muted)' }}>
        For official queries please visit your nearest Revenue Office. AI responses are informational only.
      </p>
    </div>
  );
};

export default ChatInput;
