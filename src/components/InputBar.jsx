import { useState, useRef } from 'react';
import { Send, Paperclip, Square, X } from 'lucide-react';
import { processFile, formatFileSize } from '../utils/fileReader';

export default function InputBar({ onSend, isStreaming, onStop, disabled }) {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState([]);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed && attachments.length === 0) return;
    if (isStreaming) return;
    onSend(trimmed, attachments);
    setText('');
    setAttachments([]);
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
    // Auto-grow textarea
    const ta = e.target;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px';
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const processed = await Promise.all(files.map(processFile));
    setAttachments(prev => [...prev, ...processed]);
    e.target.value = '';
  };

  const removeAttachment = (index) => {
    setAttachments(prev => {
      const updated = [...prev];
      if (updated[index]?.url) URL.revokeObjectURL(updated[index].url);
      updated.splice(index, 1);
      return updated;
    });
  };

  const canSend = (text.trim() || attachments.length > 0) && !isStreaming;

  return (
    <div className="input-area">
      <div className="input-area-inner">
        {/* Pending attachments */}
        {attachments.length > 0 && (
          <div className="pending-attachments">
            {attachments.map((att, i) => (
              <div key={i} className="pending-chip">
                {att.type === 'image'
                  ? <img src={att.url} alt={att.name} />
                  : <span>📄</span>}
                <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {att.name}
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                  {formatFileSize(att.size)}
                </span>
                <button onClick={() => removeAttachment(i)} title="Remove">
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="input-box">
          {/* File attach */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.txt,.md,.json,.csv,.js,.ts,.jsx,.tsx,.py,.java,.cpp,.c,.h,.css,.html,.xml,.yaml,.yml,.sh,.rs,.go,.rb,.php"
            style={{ display: 'none' }}
            onChange={handleFileChange}
            id="file-input"
          />
          <button
            className="attach-btn"
            onClick={() => fileInputRef.current?.click()}
            title="Attach file or image"
            disabled={disabled}
          >
            <Paperclip size={18} />
          </button>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            className="input-textarea"
            placeholder="Message Llama… (Shift+Enter for new line)"
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            rows={1}
            id="chat-input"
          />

          {/* Send / Stop */}
          {isStreaming ? (
            <button className="send-btn stop" onClick={onStop} title="Stop generation">
              <Square size={16} fill="currentColor" />
            </button>
          ) : (
            <button
              className="send-btn"
              onClick={handleSend}
              disabled={!canSend}
              title="Send message"
              id="send-btn"
            >
              <Send size={16} />
            </button>
          )}
        </div>

        <p className="input-hint">
          Running locally via Ollama · Everything stays on your machine
        </p>
      </div>
    </div>
  );
}
