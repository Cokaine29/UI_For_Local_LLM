# Changelog

All notable changes to **LlamaChat UI** are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] — 2026-06-23

### Added
- Initial public release of LlamaChat UI
- Real-time streaming chat powered by Ollama's `/api/chat` endpoint
- Premium dark UI with glassmorphism, Comfortaa font, and violet→cyan gradient system
- **Model Switcher** — dropdown in the header with color-coded model cards (Llama, Qwen, Mistral, Gemma, Phi, DeepSeek, etc.), size badges, and capability tags
- Multi-conversation management with localStorage persistence
- Inline conversation renaming and deletion
- File upload support — inject `.txt`, `.md`, `.json`, `.py`, `.js`, and many more text formats directly into the prompt context
- Image upload support for multimodal models (e.g. LLaVA)
- Syntax-highlighted code blocks with one-click copy button (via `react-syntax-highlighter`)
- Full Markdown rendering with GitHub-Flavored Markdown support (`remark-gfm`)
- Stop generation mid-stream with the stop button
- Retry / regenerate last assistant response
- Delete individual messages
- Suggestion cards on the welcome screen
- Auto-scroll to newest message
- Vite dev proxy to Ollama — avoids all CORS issues without any Ollama config changes
- Streaming cursor animation while the model is typing
- Model name and family auto-parsed from Ollama tag (e.g. `llama3.2:3b`)
- Per-chat model metadata stored with each conversation
- Responsive input bar — auto-grows with content up to 200px, Shift+Enter for new lines
