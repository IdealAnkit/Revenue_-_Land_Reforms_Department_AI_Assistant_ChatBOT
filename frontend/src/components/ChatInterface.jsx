/**
 * ChatInterface.jsx - Main chat area
 */
import { useEffect, useRef } from 'react';
import { useChat } from '../contexts/ChatContext';
import { useApiKey } from '../contexts/ApiKeyContext';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import ChatInput from './ChatInput';
import ApiLimitBanner from './ApiLimitBanner';

/* Shown before the first message */
const EmptyState = ({ onAsk }) => (
  <div className="flex flex-col items-center justify-center flex-1 p-8 text-center">
    {/* Emblem */}
    <div
      className="w-24 h-24 rounded-3xl flex items-center justify-center text-5xl mb-5 shadow-glow animate-pulse-glow border border-primary-600/30"
      style={{ background: 'linear-gradient(135deg, rgba(30,58,138,0.5), rgba(29,78,216,0.3))' }}
    >
      🏛️
    </div>

    {/* Title */}
    <p className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color: '#d97706' }}>
      Demo project
    </p>
    <h2 className="text-2xl font-bold gradient-text mb-1">
      Land Records AI Assistant
    </h2>
    <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
      Not a government website
    </p>

    {/* Accent line */}
    <div className="w-32 h-0.5 rounded-full my-3" style={{
      background: 'linear-gradient(90deg, #1d4ed8, #3b82f6)'
    }} />

    <p className="text-sm max-w-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
      Ask me about land records, property mutations, revenue matters, or tenancy issues.
    </p>

    {/* Suggested queries */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
      {[
        { emoji: '📋', label: 'How do I check my land records (ROR)?', cat: 'Land Records' },
        { emoji: '🔄', label: 'What is the process for property mutation?', cat: 'Mutation' },
        { emoji: '🗺️', label: 'How to apply for land survey / demarcation?', cat: 'Survey' },
        { emoji: '💰', label: 'How is land revenue calculated in my district?', cat: 'Revenue' },
        { emoji: '📜', label: 'What documents are needed for land registration?', cat: 'Registration' },
        { emoji: '⚖️', label: 'How to file a complaint about encroachment?', cat: 'Grievance' },
      ].map(({ emoji, label, cat }) => (
        <button
          key={label}
          onClick={() => onAsk(label)}
          className="glass glass-hover rounded-xl p-3 text-left transition-all group"
        >
          <div className="flex items-start gap-2">
            <span className="text-lg flex-shrink-0">{emoji}</span>
            <div>
              <p className="text-xs font-semibold mb-0.5" style={{ color: '#3b82f6' }}>{cat}</p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</p>
            </div>
          </div>
        </button>
      ))}
    </div>

    <p className="text-xs mt-6 opacity-40" style={{ color: 'var(--text-muted)' }}>
      This AI assistant is for informational purposes only.
    </p>
  </div>
);

const ChatInterface = ({ onAddKey, onSwitchKey, onNeedApiKey }) => {
  const { activeSession, isLoading, error, sendMessage } = useChat();
  const { activeKey } = useApiKey();
  const messagesEndRef = useRef(null);
  const messages = activeSession?.messages || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleAsk = (question) => {
    if (!activeKey) { onNeedApiKey?.(); return; }
    sendMessage(question, activeKey.key);
  };

  const lastAiIndex = [...messages].reverse().findIndex(m => m.role === 'model');
  const lastAiGlobalIndex = lastAiIndex === -1 ? -1 : messages.length - 1 - lastAiIndex;

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 overflow-y-auto py-4 space-y-1">
        {messages.length === 0 ? (
          <EmptyState onAsk={handleAsk} />
        ) : (
          messages.map((msg, i) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isLast={i === lastAiGlobalIndex && msg.role === 'model'}
            />
          ))
        )}
        {isLoading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {error?.code === 'QUOTA_EXCEEDED' && (
        <ApiLimitBanner onAddKey={onAddKey} onSwitchKey={onSwitchKey} />
      )}

      {error && error.code !== 'QUOTA_EXCEEDED' && (
        <div className="mx-4 mb-3 glass rounded-xl border border-red-500/30 px-4 py-3 text-sm text-red-400 animate-slide-in-up">
          ⚠️ {error.message}
        </div>
      )}

      <ChatInput onNeedApiKey={onNeedApiKey} />
    </div>
  );
};

export default ChatInterface;
