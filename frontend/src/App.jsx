/**
 * App.jsx - Root application component
 * Composes all contexts, handles API key modal, and manages layout state
 */
import { useState } from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import { ApiKeyProvider, useApiKey } from './contexts/ApiKeyContext';
import { ChatProvider, useChat } from './contexts/ChatContext';

import ParticleBackground from './components/ParticleBackground';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import ChatInterface from './components/ChatInterface';
import ApiKeyModal from './components/ApiKeyModal';
import SettingsPanel from './components/SettingsPanel';

/**
 * Main layout — separated so contexts are available above it
 */
const AppLayout = () => {
  const { hasKeys } = useApiKey();
  const { newChat } = useChat();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(!hasKeys);

  const handleNewChat = () => {
    newChat();
    setSidebarOpen(false);
  };

  const handleOpenSettings = () => {
    setSettingsOpen(true);
    setSidebarOpen(false);
  };

  return (
    <div className="relative flex h-full overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      {/* Animated background */}
      <ParticleBackground />

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenSettings={handleOpenSettings}
        onNewChat={handleNewChat}
      />

      {/* Main content area */}
      <main className="relative z-10 flex flex-col flex-1 min-w-0 h-full overflow-hidden">
        {/* Top bar */}
        <TopBar
          onMenuToggle={() => setSidebarOpen(v => !v)}
          onOpenSettings={handleOpenSettings}
          onNewChat={handleNewChat}
        />

        {/* Chat interface */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <ChatInterface
            onAddKey={handleOpenSettings}
            onSwitchKey={handleOpenSettings}
            onNeedApiKey={() => setShowApiKeyModal(true)}
          />
        </div>
      </main>

      {/* Settings panel (slide-in from right) */}
      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      {/* First-time API key modal */}
      {showApiKeyModal && !hasKeys && (
        <ApiKeyModal onClose={() => setShowApiKeyModal(false)} />
      )}
    </div>
  );
};

/**
 * Root App — wraps everything with providers
 */
const App = () => {
  return (
    <ThemeProvider>
      <ApiKeyProvider>
        <ChatProvider>
          <AppLayout />
        </ChatProvider>
      </ApiKeyProvider>
    </ThemeProvider>
  );
};

export default App;
