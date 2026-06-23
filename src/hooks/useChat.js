import { useState, useCallback } from 'react';

const STORAGE_KEY = 'llama_ui_chats';

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function loadChats() {
  try {
    const chats = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    // Strip any stale `streaming` flags left from a previous session
    return chats.map(c => ({
      ...c,
      messages: c.messages.map(m => ({ ...m, streaming: false })),
    }));
  } catch {
    return [];
  }
}

function saveChats(chats) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}

export function useChat() {
  const [chats, setChats] = useState(() => loadChats());
  const [activeChatId, setActiveChatId] = useState(() => {
    const saved = loadChats();
    return saved[0]?.id || null;
  });

  const activeChat = chats.find(c => c.id === activeChatId) || null;

  const createChat = useCallback((model = '') => {
    const newChat = {
      id: genId(),
      title: 'New conversation',
      messages: [],
      model,
      createdAt: Date.now(),
    };
    setChats(prev => {
      const updated = [newChat, ...prev];
      saveChats(updated);
      return updated;
    });
    setActiveChatId(newChat.id);
    return newChat.id;
  }, []);

  const deleteChat = useCallback((id) => {
    setChats(prev => {
      const updated = prev.filter(c => c.id !== id);
      saveChats(updated);
      if (activeChatId === id) {
        setActiveChatId(updated[0]?.id || null);
      }
      return updated;
    });
  }, [activeChatId]);

  const renameChat = useCallback((id, title) => {
    setChats(prev => {
      const updated = prev.map(c => c.id === id ? { ...c, title } : c);
      saveChats(updated);
      return updated;
    });
  }, []);

  const addMessage = useCallback((chatId, message) => {
    setChats(prev => {
      const updated = prev.map(c => {
        if (c.id !== chatId) return c;
        const messages = [...c.messages, { id: genId(), ...message }];
        // Auto-title after first user message
        const title = c.title === 'New conversation' && message.role === 'user'
          ? (message.content || 'New conversation').slice(0, 50)
          : c.title;
        return { ...c, messages, title };
      });
      saveChats(updated);
      return updated;
    });
  }, []);

  const updateLastAssistantMessage = useCallback((chatId, content, { finalize = false } = {}) => {
    setChats(prev => {
      const updated = prev.map(c => {
        if (c.id !== chatId) return c;
        const messages = [...c.messages];
        const lastIdx = messages.length - 1;
        if (messages[lastIdx]?.role === 'assistant') {
          messages[lastIdx] = {
            ...messages[lastIdx],
            content,
            // Clear streaming flag when finalizing (stream done or errored)
            ...(finalize && { streaming: false }),
          };
        }
        return { ...c, messages };
      });
      saveChats(updated);
      return updated;
    });
  }, []);

  const deleteMessage = useCallback((chatId, messageId) => {
    setChats(prev => {
      const updated = prev.map(c => {
        if (c.id !== chatId) return c;
        return { ...c, messages: c.messages.filter(m => m.id !== messageId) };
      });
      saveChats(updated);
      return updated;
    });
  }, []);

  return {
    chats,
    activeChatId,
    activeChat,
    setActiveChatId,
    createChat,
    deleteChat,
    renameChat,
    addMessage,
    updateLastAssistantMessage,
    deleteMessage,
  };
}
