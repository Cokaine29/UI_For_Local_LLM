import { useState } from 'react';
import { Plus, MessageSquare, Trash2, Pencil, Check, X } from 'lucide-react';

export default function Sidebar({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onRenameChat,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const startEdit = (chat, e) => {
    e.stopPropagation();
    setEditingId(chat.id);
    setEditTitle(chat.title);
  };

  const confirmEdit = (id, e) => {
    e?.stopPropagation();
    if (editTitle.trim()) onRenameChat(id, editTitle.trim());
    setEditingId(null);
  };

  const cancelEdit = (e) => {
    e?.stopPropagation();
    setEditingId(null);
  };

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <div className="brand">
          <div className="brand-icon">🦙</div>
          <div>
            <div className="brand-name">LlamaChat</div>
            <div className="brand-sub">Powered by Ollama</div>
          </div>
        </div>
        <button className="btn-new-chat" onClick={onNewChat} id="new-chat-btn">
          <Plus size={15} />
          <span>New Chat</span>
        </button>
      </div>

      {/* Chat History */}
      <div className="sidebar-body">
        {chats.length === 0 ? (
          <div style={{ padding: '28px 8px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12.5, lineHeight: 1.8 }}>
            No chats yet.<br />
            <span style={{ color: 'var(--accent-bright)' }}>Start one above ↑</span>
          </div>
        ) : (
          <>
            <div className="history-label">Recent</div>
            {chats.map(chat => (
              <div
                key={chat.id}
                className={`chat-item ${chat.id === activeChatId ? 'active' : ''}`}
                onClick={() => onSelectChat(chat.id)}
                role="button"
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && onSelectChat(chat.id)}
              >
                <MessageSquare size={14} className="chat-item-icon" />

                {editingId === chat.id ? (
                  <input
                    className="chat-item-title"
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                    onClick={e => e.stopPropagation()}
                    onKeyDown={e => {
                      if (e.key === 'Enter') confirmEdit(chat.id);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    autoFocus
                    style={{
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      color: 'var(--text-primary)',
                      fontFamily: 'inherit',
                      fontSize: 13,
                      width: '100%',
                    }}
                  />
                ) : (
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span className="chat-item-title">{chat.title}</span>
                    {chat.model && (
                      <div style={{
                        fontSize: 10,
                        color: 'var(--text-muted)',
                        marginTop: 1,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {chat.model.split(':')[0]}
                      </div>
                    )}
                  </div>
                )}

                <div className="chat-item-actions">
                  {editingId === chat.id ? (
                    <>
                      <button className="icon-btn" onClick={e => confirmEdit(chat.id, e)} title="Save">
                        <Check size={13} />
                      </button>
                      <button className="icon-btn" onClick={cancelEdit} title="Cancel">
                        <X size={13} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="icon-btn" onClick={e => startEdit(chat, e)} title="Rename">
                        <Pencil size={13} />
                      </button>
                      <button
                        className="icon-btn danger"
                        onClick={e => { e.stopPropagation(); onDeleteChat(chat.id); }}
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </aside>
  );
}
