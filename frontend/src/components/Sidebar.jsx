/**
 * Sidebar.jsx - Left panel with chat history and API key quick-access
 * Branded for Department of Revenue and Land Reforms
 */
import { useState } from 'react';
import { useChat } from '../contexts/ChatContext';
import { useApiKey } from '../contexts/ApiKeyContext';
import { formatDistanceToNow } from 'date-fns';

const ChatItem = ({ session, isActive, onSwitch, onDelete }) => {
  const [showDelete, setShowDelete] = useState(false);

  return (
    <div
      className={`group relative flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all mb-1 ${
        isActive
          ? 'bg-primary-700/20 border border-primary-600/40'
          : 'hover:bg-white/5 border border-transparent'
      }`}
      onClick={() => onSwitch(session.id)}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
    >
      <span className="text-base flex-shrink-0">{isActive ? '💬' : '🗨️'}</span>

      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium truncate"
          style={{ color: isActive ? '#60a5fa' : 'var(--text-primary)' }}
        >
          {session.title || 'New Chat'}
        </p>
        <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
          {session.messages.length} messages
          {session.updatedAt && ` · ${formatDistanceToNow(new Date(session.updatedAt), { addSuffix: true })}`}
        </p>
      </div>

      {showDelete && (
        <button
          onClick={e => { e.stopPropagation(); onDelete(session.id); }}
          className="flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-red-500/20 hover:text-red-400 transition-all text-xs"
          style={{ color: 'var(--text-muted)' }}
        >
          ✕
        </button>
      )}
    </div>
  );
};

const Sidebar = ({ isOpen, onClose, onOpenSettings, onNewChat }) => {
  const { sessions, activeSessionId, switchChat, deleteChat } = useChat();
  const { keys, activeKeyId } = useApiKey();
  const activeKey = keys.find(k => k.id === activeKeyId);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:relative z-30 lg:z-auto top-0 left-0 h-full w-72 flex flex-col glass border-r transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{ borderColor: 'var(--border)' }}
      >
        {/* Sidebar Header — Department Branding */}
        <div
          className="px-4 py-4 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {/* Government Emblem */}
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-700 to-primary-900 flex items-center justify-center text-xl shadow-glow-sm border border-primary-600/30">
                🏛️
              </div>
              <div>
                <p className="text-xs font-bold leading-tight gradient-text">Dept. of Revenue</p>
                <p className="text-xs leading-tight" style={{ color: 'var(--text-muted)' }}>&amp; Land Reforms</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all text-sm"
              style={{ color: 'var(--text-muted)' }}
            >
              ✕
            </button>
          </div>

          {/* Gold divider / tagline */}
          <div className="mt-3 pt-3 border-t border-accent-gold/20">
            <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
              🤖 AI-powered citizen assistance
            </p>
          </div>
        </div>

        {/* New Chat button */}
        <div className="px-3 pt-3">
          <button
            onClick={onNewChat}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm text-white transition-all shadow-glow-sm hover:shadow-glow"
            style={{
              background: 'linear-gradient(135deg, #1d4ed8, #1e40af)',
            }}
          >
            <span>✨</span>
            New Conversation
          </button>
        </div>

        {/* Chat history */}
        <div className="flex-1 overflow-y-auto px-3 py-3 min-h-0">
          <p className="text-xs font-semibold uppercase tracking-wider mb-2 px-1" style={{ color: 'var(--text-muted)' }}>
            Chat History
          </p>
          {sessions.length === 0 ? (
            <p className="text-xs text-center py-4" style={{ color: 'var(--text-muted)' }}>No chats yet</p>
          ) : (
            sessions.map(session => (
              <ChatItem
                key={session.id}
                session={session}
                isActive={session.id === activeSessionId}
                onSwitch={switchChat}
                onDelete={deleteChat}
              />
            ))
          )}
        </div>

        {/* API Key status + Settings */}
        <div className="px-3 py-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <button
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl glass-hover border transition-all"
            style={{ borderColor: 'var(--border)' }}
          >
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
              style={{ background: activeKey ? 'rgba(22,163,74,0.2)' : 'rgba(220,38,38,0.15)' }}
            >
              🔑
            </div>
            <div className="flex-1 text-left min-w-0">
              <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                {activeKey ? activeKey.label : 'No API Key'}
              </p>
              <p className="text-xs" style={{ color: activeKey ? '#16a34a' : '#dc2626' }}>
                {activeKey ? '● Connected' : '● Not connected'}
              </p>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>⚙️</span>
          </button>

          {/* Bottom badge */}
          <p className="text-center text-xs mt-3 opacity-40" style={{ color: 'var(--text-muted)' }}>
            Government of India
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
