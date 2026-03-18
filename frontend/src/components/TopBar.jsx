/**
 * TopBar.jsx - Fixed top navigation bar
 * New chat, session title, export PDF, settings, theme toggle
 */
import { useTheme } from '../contexts/ThemeContext';
import { useChat } from '../contexts/ChatContext';
import { useApiKey } from '../contexts/ApiKeyContext';
import { exportChatAsPdf } from '../utils/exportPdf';

const TopBar = ({ onMenuToggle, onOpenSettings, onNewChat }) => {
  const { theme, toggleTheme } = useTheme();
  const { activeSession } = useChat();
  const { activeKey } = useApiKey();

  const handleExportPdf = async () => {
    if (!activeSession || activeSession.messages.length === 0) {
      alert('No messages to export!');
      return;
    }
    await exportChatAsPdf(activeSession.messages, activeSession.title);
  };

  return (
    <header
      className="flex items-center gap-3 px-4 py-2.5 border-b glass z-10"
      style={{ borderColor: 'var(--border)' }}
    >
      {/* Hamburger (mobile) */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all text-sm"
        style={{ color: 'var(--text-secondary)' }}
      >
        ☰
      </button>

      {/* Department header */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        {/* Emblem */}
        <div className="hidden sm:flex flex-shrink-0 items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-primary-700 to-primary-900 shadow-glow-sm text-lg">
          🏛️
        </div>
        <div className="min-w-0">
          <h1 className="text-xs font-bold truncate leading-tight gradient-text">
            Dept. of Revenue &amp; Land Reforms
          </h1>
          <p className="text-xs truncate leading-tight" style={{ color: 'var(--text-muted)' }}>
            {activeSession?.title && activeSession.title !== 'New Chat'
              ? activeSession.title
              : activeKey
              ? `Key: ${activeKey.label}`
              : 'AI Assistant'}
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-1">
        {/* New Chat */}
        <button
          onClick={onNewChat}
          title="New Chat"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium glass border hover:bg-white/10 transition-all"
          style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
        >
          <span>✨</span>
          <span>New Chat</span>
        </button>

        {/* Export PDF */}
        <button
          onClick={handleExportPdf}
          title="Export Chat as PDF"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium glass border hover:bg-white/10 transition-all"
          style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
        >
          <span>📄</span>
          <span className="hidden sm:inline">Export PDF</span>
        </button>

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          title="Settings"
          className="w-8 h-8 rounded-xl flex items-center justify-center glass border hover:bg-white/10 transition-all text-sm"
          style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
        >
          ⚙️
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="w-8 h-8 rounded-xl flex items-center justify-center glass border hover:bg-white/10 transition-all text-sm"
          style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
};

export default TopBar;
