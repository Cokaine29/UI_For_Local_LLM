import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useState } from 'react';
import { Copy, Check, Trash2, RefreshCw } from 'lucide-react';
import CodeBlock from './CodeBlock';

function TypingIndicator() {
  return (
    <div className="typing-indicator">
      <div className="typing-dot" />
      <div className="typing-dot" />
      <div className="typing-dot" />
    </div>
  );
}

export default function MessageBubble({ message, onDelete, onRegenerate }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isStreaming = message.streaming;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const initials = 'You';

  return (
    <div className={`message-row ${isUser ? 'user' : 'assistant'}`}>
      <div className="message-wrapper">
        <div className={`avatar ${isUser ? 'user-av' : 'ai-av'}`}>
          {isUser ? initials : '🦙'}
        </div>

        <div className="bubble">
          {/* Attachments */}
          {message.attachments?.length > 0 && (
            <div className="attachment-previews">
              {message.attachments.map((att, i) => (
                att.type === 'image'
                  ? <img key={i} src={att.url} alt={att.name} className="attachment-image-preview" />
                  : <div key={i} className="attachment-chip">
                      <span>📄</span>
                      <span>{att.name}</span>
                    </div>
              ))}
            </div>
          )}

          {/* Content */}
          {isStreaming && !message.content ? (
            <TypingIndicator />
          ) : (
            <div className="prose">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ inline, className, children, ...props }) {
                    if (inline) {
                      return <code className={className} {...props}>{children}</code>;
                    }
                    return <CodeBlock className={className}>{children}</CodeBlock>;
                  },
                }}
              >
                {message.content || ''}
              </ReactMarkdown>
              {isStreaming && (
                <span style={{ display: 'inline-block', width: 7, height: 15, background: 'linear-gradient(135deg, var(--grad-start), var(--grad-end))', borderRadius: 3, marginLeft: 3, animation: 'pulse-green 0.7s infinite', verticalAlign: 'middle', boxShadow: '0 0 8px rgba(124,58,237,0.6)' }} />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="message-actions">
        <button className="msg-action-btn" onClick={handleCopy} title="Copy">
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
        {!isUser && onRegenerate && (
          <button className="msg-action-btn" onClick={onRegenerate} title="Regenerate">
            <RefreshCw size={12} />
            Retry
          </button>
        )}
        <button className="msg-action-btn" onClick={() => onDelete(message.id)} title="Delete" style={{ color: 'inherit' }}>
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}
