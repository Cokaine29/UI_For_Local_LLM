import { useEffect, useRef, useState } from 'react';
import { Zap, ArrowDown } from 'lucide-react';
import MessageBubble from './MessageBubble';
import InputBar from './InputBar';
import ModelSwitcher from './ModelSwitcher';

const SUGGESTIONS = [
  { icon: '✍️', title: 'Write for me', desc: 'Emails, essays, stories & more' },
  { icon: '🧠', title: 'Explain anything', desc: 'Break it down simply' },
  { icon: '💻', title: 'Code with me', desc: 'Any language, any problem' },
  { icon: '📁', title: 'Analyze a file', desc: 'Upload a doc or paste content' },
];

export default function ChatWindow({
  chat,
  selectedModel,
  models,
  onSelectModel,
  isStreaming,
  onSend,
  onStop,
  onDeleteMessage,
  onRegenerate,
  error,
}) {
  const bottomRef = useRef(null);
  const containerRef = useRef(null);
  const [showScroll, setShowScroll] = useState(false);

  // Auto-scroll to bottom on new messages if we are already at the bottom
  useEffect(() => {
    if (!showScroll) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chat?.messages]);

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    // Show button if we are scrolled up more than 100px from the bottom
    setShowScroll(scrollHeight - scrollTop - clientHeight > 100);
  };

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSuggestion = (title) => {
    onSend(title, []);
  };

  const hasMessages = chat && chat.messages.length > 0;

  return (
    <main className="main">
      {/* ── Header ── */}
      <div className="header">
        <div className="header-title">
          {chat ? chat.title : 'LlamaChat'}
        </div>

        {/* Model Switcher lives here — replaces the static badge */}
        <ModelSwitcher
          models={models}
          selectedModel={selectedModel}
          onSelectModel={onSelectModel}
        />
      </div>

      {/* ── Messages ── */}
      <div className="messages-container" ref={containerRef} onScroll={handleScroll}>
        {!hasMessages ? (
          /* Welcome screen */
          <div className="welcome fade-in">
            <div className="welcome-icon">
              <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, var(--grad-start), var(--grad-end))', borderRadius: 8 }} />
            </div>
            <h1>Hey, what's on your mind?</h1>
            <p>
              Your Llama model is loaded and ready. Ask me anything — writing,
              coding, analysis, or just a curious conversation.
            </p>
            <div className="welcome-suggestions">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s.title}
                  className="suggestion-card"
                  onClick={() => handleSuggestion(s.title)}
                >
                  <span className="s-icon">{s.icon}</span>
                  <span className="s-title">{s.title}</span>
                  <span className="s-desc">{s.desc}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="messages-inner">
            {chat.messages.map((msg, idx) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                onDelete={(id) => onDeleteMessage(chat.id, id)}
                onRegenerate={
                  msg.role === 'assistant' && idx === chat.messages.length - 1
                    ? () => onRegenerate(chat.id)
                    : null
                }
              />
            ))}

            {error && (
              <div className="error-toast">
                <Zap size={14} style={{ color: '#f87171', flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* ── Scroll to Bottom FAB ── */}
      {showScroll && hasMessages && (
        <button className="scroll-to-bottom-btn" onClick={scrollToBottom} title="Scroll to bottom">
          <ArrowDown size={16} />
        </button>
      )}

      {/* ── Input ── */}
      <InputBar
        onSend={onSend}
        isStreaming={isStreaming}
        onStop={onStop}
        disabled={!selectedModel}
      />
    </main>
  );
}
