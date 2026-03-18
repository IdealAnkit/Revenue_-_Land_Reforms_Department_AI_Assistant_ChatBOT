# GeminiChat — AI Chatbot with Google Gemini

A modern, full-stack AI chatbot web application powered by Google Gemini. Featuring a beautiful glassmorphism UI, multi-API key management, chat history, PDF export, and full markdown support.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ installed
- A **Google Gemini API key** — [Get one free at Google AI Studio](https://aistudio.google.com/app/apikey)

### 1. Install & Start Backend
```bash
cd backend
npm install
node server.js
# Server starts on http://localhost:3001
```

### 2. Install & Start Frontend
```bash
cd frontend
npm install
npm run dev
# App opens at http://localhost:5173
```

### 3. Use the App
Open `http://localhost:5173` in your browser, enter your Gemini API key in the modal, and start chatting!

---

## 📁 Project Structure

```
ChatBOT/
├── backend/
│   ├── routes/
│   │   ├── chat.js        # Gemini API proxy route
│   │   └── validate.js    # API key validation route
│   ├── server.js          # Express server
│   ├── package.json
│   └── .env.example       # Copy to .env (only PORT needed)
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ApiKeyModal.jsx      # First-time key entry modal
    │   │   ├── ApiLimitBanner.jsx   # Quota exceeded notification
    │   │   ├── ChatInput.jsx        # Auto-resizing message input
    │   │   ├── ChatInterface.jsx    # Main chat area
    │   │   ├── MessageBubble.jsx    # User/AI message renderer
    │   │   ├── ParticleBackground.jsx # Animated orb background
    │   │   ├── SettingsPanel.jsx    # API key management drawer
    │   │   ├── Sidebar.jsx          # Chat history + key status
    │   │   ├── TopBar.jsx           # Navigation, export, theme
    │   │   └── TypingIndicator.jsx  # Bouncing dots animation
    │   ├── contexts/
    │   │   ├── ApiKeyContext.jsx    # API key state management
    │   │   ├── ChatContext.jsx      # Chat sessions & AI calls
    │   │   └── ThemeContext.jsx     # Dark/light mode
    │   ├── utils/
    │   │   ├── exportPdf.js        # jsPDF chat export
    │   │   ├── geminiApi.js        # Backend API client
    │   │   └── storage.js          # localStorage helpers
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css               # Global CSS + animations
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔑 **Multi-API Key Management** | Add, edit, delete, and switch between multiple Gemini API keys |
| 🚨 **Quota Detection** | Auto-detects rate limit errors and prompts to switch keys |
| 💬 **Chat Interface** | ChatGPT-style UI with markdown, code highlighting, copy & regenerate |
| 📚 **Chat History** | Persistent sessions in sidebar, switch/delete anytime |
| 📄 **PDF Export** | Export any conversation as a formatted PDF |
| 🌗 **Dark/Light Mode** | Toggle between themes, preference saved |
| 🎨 **Glassmorphism UI** | Blur, transparency, glow gradients, floating particle animation |
| 📱 **Responsive** | Full mobile and tablet support |

---

## 🔒 Security

- API keys are stored **only in your browser's localStorage**
- Keys are **never hardcoded** or stored on the server
- The backend acts as a **transparent proxy** — keys are sent in request headers and forwarded to Google's servers only
- Keys are **validated** before being saved

---

## 🛠 Tech Stack

### Frontend
- React 18 + Vite
- TailwindCSS 3 (glassmorphism design system)
- react-markdown + react-syntax-highlighter
- jsPDF for PDF generation

### Backend
- Node.js + Express
- @google/generative-ai SDK
- CORS middleware

---

## 🌐 Environment Variables (Backend)

Copy `.env.example` to `.env` in the `backend/` folder:
```
PORT=3001
```

No Gemini API key needed in `.env` — keys are managed by users in the browser.
