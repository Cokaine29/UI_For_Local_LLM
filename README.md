<div align="center">

# 🦙 LlamaChat UI

**A beautiful, Claude-inspired chat interface for your local AI models — powered by Ollama**

[![License: MIT](https://img.shields.io/badge/License-MIT-7c3aed.svg?style=for-the-badge)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Ollama](https://img.shields.io/badge/Ollama-Compatible-white?style=for-the-badge)](https://ollama.com)

*Stop chatting in a terminal. Your local LLMs deserve a proper home.*

[Features](#-features) · [Quick Start](#-quick-start) · [Configuration](#%EF%B8%8F-configuration) · [Screenshots](#-screenshots) · [Contributing](#-contributing)

</div>

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎨 **Premium UI** | Dark glassmorphism design with Comfortaa font, violet→cyan gradient system, and micro-animations |
| ⚡ **Real-time Streaming** | Token-by-token streaming directly from Ollama's API |
| 🔀 **Model Switcher** | Switch between all your installed Ollama models from a dropdown in the header — color-coded by family (Llama, Qwen, Mistral, Gemma, Phi, DeepSeek…) |
| 📄 **File Uploads** | Attach `.txt`, `.md`, `.json`, `.py`, `.js`, `.csv` and more — content is injected directly into the prompt |
| 🖼️ **Image Uploads** | Send images to multimodal models like LLaVA |
| 💬 **Multi-Conversation** | Manage multiple conversations with persistent history in localStorage |
| 📋 **Code Highlighting** | Syntax-highlighted code blocks with a one-click copy button |
| ✍️ **Rich Markdown** | Full GitHub-Flavored Markdown rendering with tables, blockquotes, and more |
| ⏹️ **Stop & Retry** | Abort generation mid-stream or regenerate the last response |
| 🗂️ **Chat Management** | Rename, delete, and switch between conversations |
| 🔒 **100% Local** | Nothing leaves your machine — no API keys, no cloud, no tracking |

---

## 🚀 Quick Start

### Prerequisites

| Requirement | Version | Install |
|---|---|---|
| **Node.js** | ≥ 18.0 | [nodejs.org](https://nodejs.org) |
| **Ollama** | Latest | [ollama.com](https://ollama.com) |
| At least one model | — | `ollama pull llama3.2` |

### 1. Clone the repository

```bash
git clone https://github.com/Cokaine29/UI_For_Local_LLM.git
cd UI_For_Local_LLM
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start Ollama

```bash
# In a separate terminal — keep this running
ollama serve
```

### 4. Launch the UI

```bash
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser. Your installed models will appear automatically in the model switcher.

---

## 🏗️ Project Structure

```
UI_For_Local_LLM/
│
├── public/                   # Static assets
├── src/
│   ├── App.jsx               # Root component — state orchestration
│   ├── main.jsx              # React + Vite entry point
│   ├── index.css             # Design system (CSS variables, all styles)
│   │
│   ├── components/
│   │   ├── ChatWindow.jsx    # Main chat area + welcome screen
│   │   ├── InputBar.jsx      # Prompt input + file attachment
│   │   ├── MessageBubble.jsx # Individual message with Markdown rendering
│   │   ├── ModelSwitcher.jsx # Model selection dropdown (header)
│   │   ├── Sidebar.jsx       # Conversation history list
│   │   └── CodeBlock.jsx     # Syntax-highlighted code with copy button
│   │
│   ├── hooks/
│   │   ├── useChat.js        # Conversation state + localStorage persistence
│   │   └── useOllama.js      # Ollama API client + streaming hook
│   │
│   └── utils/
│       └── fileReader.js     # File processing (text extraction, image base64)
│
├── .env.example              # Environment variable template
├── .gitignore
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE                   # MIT
├── package.json
├── vite.config.js            # Vite config + Ollama dev proxy
└── README.md
```

---

## ⚙️ Configuration

The app works out-of-the-box with zero configuration. The Vite dev server proxies all API calls to Ollama, so there are no CORS issues.

### Custom Ollama Host

If Ollama runs on a different host or port, update `vite.config.js`:

```js
// vite.config.js
server: {
  proxy: {
    '/ollama': {
      target: 'http://YOUR_HOST:11434', // ← change this
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/ollama/, ''),
    },
  },
},
```

### Adding More Models

Install any Ollama-compatible model and it will appear in the switcher automatically:

```bash
ollama pull qwen2.5        # Qwen 2.5 (Alibaba)
ollama pull mistral        # Mistral 7B
ollama pull gemma3         # Gemma 3 (Google)
ollama pull phi4           # Phi-4 (Microsoft)
ollama pull llava          # LLaVA (multimodal — supports image uploads)
ollama pull deepseek-r1    # DeepSeek R1
```

### Production Build

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build locally
```

---

## 🌐 Architecture

```
Browser (localhost:5173)
        │
        │  fetch('/ollama/api/chat')  — same-origin, no CORS
        ▼
Vite Dev Server (proxy)
        │
        │  forwards to
        ▼
Ollama (localhost:11434)
        │
        │  streams NDJSON tokens
        ▼
React app receives tokens → updates UI in real-time
```

The **Vite proxy** (`/ollama/*` → `localhost:11434`) eliminates CORS issues without requiring any Ollama configuration changes.

**All data is stored in `localStorage`** — conversations, titles, and model associations are persisted in the browser. No server, no database.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on how to get started.

---

## 📋 Roadmap

- [ ] System prompt / persona editor
- [ ] Export conversations (Markdown / PDF)
- [ ] Keyboard shortcuts
- [ ] Light mode theme
- [ ] Search across all conversations
- [ ] Conversation folders / tags
- [ ] PWA support (offline-capable)

---

## 📄 License

Distributed under the **MIT License**. See [LICENSE](LICENSE) for details.

---

<div align="center">

Made with ❤️ by [Cokaine29](https://github.com/Cokaine29)

*If this project helped you, please consider giving it a ⭐*

</div>
