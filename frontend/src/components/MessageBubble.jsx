/**
 * MessageBubble.jsx - Renders a single chat message
 * User messages: right-aligned colored bubble
 * AI messages: left-aligned glass card with markdown, copy, and regenerate buttons
 */
import { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useTheme } from '../contexts/ThemeContext';
import { useChat } from '../contexts/ChatContext';
import { useApiKey } from '../contexts/ApiKeyContext';

/** Copy-to-clipboard button */
const CopyButton = ({ text, className = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleCopy}
      title="Copy"
      className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-all hover:bg-white/10 ${className}`}
      style={{ color: 'var(--text-muted)' }}
    >
      {copied ? (
        <>
          <span>✅</span>
          <span>Copied!</span>
        </>
      ) : (
        <>
          <span>📋</span>
          <span>Copy</span>
        </>
      )}
    </button>
  );
};

/** Code block with syntax highlighting + copy button */
const CodeBlock = ({ children, className, theme }) => {
  const language = className?.replace('language-', '') || 'text';
  const codeString = String(children).replace(/\n$/, '');

  return (
    <div className="relative group rounded-xl overflow-hidden my-2 border" style={{ borderColor: 'var(--border)' }}>
      {/* Header bar */}
      <div
        className="flex items-center justify-between px-4 py-2 text-xs font-mono"
        style={{ background: 'rgba(0,0,0,0.3)', color: 'var(--text-muted)' }}
      >
        <span className="text-primary-400">{language}</span>
        <CopyButton text={codeString} />
      </div>
      <SyntaxHighlighter
        language={language}
        style={theme === 'dark' ? oneDark : oneLight}
        customStyle={{
          margin: 0,
          borderRadius: 0,
          fontSize: '0.8rem',
          background: theme === 'dark' ? '#0d0d1a' : '#f8f9ff',
        }}
        showLineNumbers={codeString.split('\n').length > 5}
      >
        {codeString}
      </SyntaxHighlighter>
    </div>
  );
};

const MessageBubble = ({ message, isLast }) => {
  const { theme } = useTheme();
  const { regenerateLastResponse, isLoading } = useChat();
  const { activeKey } = useApiKey();

  const isUser = message.role === 'user';
  const timeStr = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  const handleRegenerate = useCallback(() => {
    if (activeKey) regenerateLastResponse(activeKey.key);
  }, [activeKey, regenerateLastResponse]);

  if (isUser) {
    return (
      <div className="flex justify-end px-4 py-1.5 animate-slide-in-right">
        <div className="max-w-[75%]">
          <div
            className="px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed shadow-glow-sm"
            style={{
              background: 'linear-gradient(135deg, #1d4ed8, #1e40af)',
              color: 'white',
            }}
          >
            {message.content}
          </div>
          <p className="text-right text-xs mt-1 px-1" style={{ color: 'var(--text-muted)' }}>
            {timeStr}
          </p>
        </div>
      </div>
    );
  }

  // AI message
  return (
    <div className="flex items-start gap-3 px-4 py-1.5 animate-slide-in-left">
      <div className="flex-shrink-0 mt-1 w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-glow-sm border border-primary-600/30" style={{ background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)' }}>
        🏛️
      </div>

      <div className="max-w-[80%] min-w-0">
        <div
          className="glass rounded-2xl rounded-tl-sm px-4 py-3 text-sm"
          style={{ color: 'var(--text-primary)' }}
        >
          <div className="markdown-content">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ inline, className, children, ...props }) {
                  if (inline) {
                    return <code className={className} {...props}>{children}</code>;
                  }
                  return <CodeBlock className={className} theme={theme}>{children}</CodeBlock>;
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        </div>

        {/* Action bar */}
        <div className="flex items-center gap-1 mt-1.5 px-1">
          <p className="text-xs flex-1" style={{ color: 'var(--text-muted)' }}>{timeStr}</p>
          <CopyButton text={message.content} />
          {isLast && (
            <button
              onClick={handleRegenerate}
              disabled={isLoading}
              title="Regenerate response"
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-all hover:bg-white/10 disabled:opacity-40"
              style={{ color: 'var(--text-muted)' }}
            >
              <span>🔄</span>
              <span>Regenerate</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
