# Contributing to LlamaChat UI

Thank you for considering contributing! This document explains how to get involved.

---

## 📋 Table of Contents
- [Code of Conduct](#code-of-conduct)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Pull Request Guidelines](#pull-request-guidelines)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

---

## Code of Conduct

Be kind and respectful. We follow the [Contributor Covenant](https://www.contributor-covenant.org/).

---

## How to Contribute

1. **Fork** the repository
2. **Clone** your fork locally
3. **Create a branch** off `main` — use a descriptive name like `feat/image-gallery` or `fix/streaming-cursor`
4. **Make your changes** following the guidelines below
5. **Test** your changes manually
6. **Push** and open a **Pull Request** against `main`

---

## Development Setup

### Prerequisites
- **Node.js** ≥ 18.0
- **Ollama** running locally (`ollama serve`)
- At least one model pulled (e.g. `ollama pull llama3.2`)

### Steps

```bash
# 1. Fork & clone
git clone https://github.com/<your-username>/UI_For_Local_LLM.git
cd UI_For_Local_LLM

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
# → http://localhost:5173
```

---

## Project Structure

```
src/
├── App.jsx                  # Root — state orchestration
├── main.jsx                 # React entry point
├── index.css                # Global design system (all CSS variables & styles)
│
├── components/
│   ├── ChatWindow.jsx        # Main chat area + welcome screen
│   ├── InputBar.jsx          # Prompt input + file attach
│   ├── MessageBubble.jsx     # Individual message with markdown
│   ├── ModelSwitcher.jsx     # Model dropdown in header
│   ├── Sidebar.jsx           # Conversation history
│   └── CodeBlock.jsx         # Syntax-highlighted code blocks
│
├── hooks/
│   ├── useChat.js            # Conversation state + localStorage
│   └── useOllama.js          # Ollama API streaming hook
│
└── utils/
    └── fileReader.js         # File content extraction utilities
```

---

## Pull Request Guidelines

- **One feature or fix per PR** — keep it focused
- **Match the existing code style** — Comfortaa font, CSS variables, no inline styles unless necessary
- **Test with at least one Ollama model** before submitting
- **Update `CHANGELOG.md`** under an `[Unreleased]` section
- Write a clear **PR description** explaining what and why

---

## Reporting Bugs

Open an [issue](https://github.com/Cokaine29/UI_For_Local_LLM/issues) with:
- Your OS and Node.js version
- Your Ollama version (`ollama --version`)
- Steps to reproduce
- What you expected vs what happened
- Browser console errors (if any)

---

## Suggesting Features

Open an issue with the `enhancement` label and describe:
- The problem it solves
- How you envision it working
- Any relevant examples from other tools
