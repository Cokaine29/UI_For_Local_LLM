import { useEffect, useState, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import { useChat } from './hooks/useChat';
import { useOllama } from './hooks/useOllama';

export default function App() {
  const {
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
  } = useChat();

  const { fetchModels, streamChat, stopStream, isStreaming } = useOllama();

  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [error, setError] = useState('');

  // Load models on mount
  useEffect(() => {
    fetchModels().then(list => {
      setModels(list);
      if (list.length > 0 && !selectedModel) {
        setSelectedModel(list[0].name);
      }
    });
  }, []);

  // Create a chat if none exists
  useEffect(() => {
    if (chats.length === 0) {
      createChat();
    }
  }, []);

  const handleSend = useCallback(async (text, attachments) => {
    setError('');
    if (!selectedModel) {
      setError('No model selected. Is Ollama running?');
      return;
    }

    let chatId = activeChatId;
    if (!chatId) {
      chatId = createChat(selectedModel);
    }

    // Build text content (inject file text into prompt)
    let fullText = text;
    const textFiles = attachments.filter(a => a.type === 'text');
    if (textFiles.length > 0) {
      const fileContent = textFiles
        .map(f => `\n\n--- File: ${f.name} ---\n${f.text}\n---`)
        .join('');
      fullText = text + fileContent;
    }

    // Add user message
    addMessage(chatId, {
      role: 'user',
      content: text,
      attachments: attachments.filter(a => a.type === 'image' || a.type === 'text'),
    });

    // Add empty assistant placeholder
    addMessage(chatId, {
      role: 'assistant',
      content: '',
      streaming: true,
    });

    // Build history from the SAVED messages (before this turn's addMessage calls)
    // currentChat comes from the stale-closure snapshot of `chats`,
    // which is exactly the state BEFORE this send — so history is correct.
    const currentChat = chats.find(c => c.id === chatId);
    const history = (currentChat?.messages || []).filter(m => !m.streaming);

    // Map previous turns into Ollama's message format
    const ollamaMessages = history.map(m => ({
      role: m.role,
      content: m.content,
      ...(m.attachments?.some(a => a.type === 'image') && {
        images: m.attachments.filter(a => a.type === 'image').map(a => a.base64),
      }),
    }));

    // Append the NEW user message (with any injected file text)
    ollamaMessages.push({
      role: 'user',
      content: fullText,
      ...(attachments.some(a => a.type === 'image') && {
        images: attachments.filter(a => a.type === 'image').map(a => a.base64),
      }),
    });

    await streamChat({
      model: selectedModel,
      messages: ollamaMessages,
      onToken: (_, fullContent) => {
        updateLastAssistantMessage(chatId, fullContent);
      },
      onDone: (fullContent) => {
        // finalize: true clears the streaming flag so the cursor disappears
        updateLastAssistantMessage(chatId, fullContent ?? '', { finalize: true });
      },
      onError: (msg) => {
        setError(`Ollama error: ${msg}`);
        updateLastAssistantMessage(
          chatId,
          '⚠️ Could not get a response. Make sure `ollama serve` is running.',
          { finalize: true }
        );
      },
    });
  }, [activeChatId, selectedModel, chats, addMessage, updateLastAssistantMessage, streamChat, createChat]);

  const handleRegenerate = useCallback(async (chatId) => {
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return;

    // Find last user message
    const lastUser = [...chat.messages].reverse().find(m => m.role === 'user');
    if (!lastUser) return;

    // Remove last assistant message and resend
    const lastAssistant = [...chat.messages].reverse().find(m => m.role === 'assistant');
    if (lastAssistant) deleteMessage(chatId, lastAssistant.id);

    handleSend(lastUser.content, lastUser.attachments || []);
  }, [chats, deleteMessage, handleSend]);

  const handleNewChat = () => {
    const id = createChat(selectedModel);
    setActiveChatId(id);
  };

  const handleSelectChat = (id) => {
    setActiveChatId(id);
    setError('');
  };

  return (
    <div className="app">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={deleteChat}
        onRenameChat={renameChat}
      />
      <ChatWindow
        chat={activeChat}
        selectedModel={selectedModel}
        models={models}
        onSelectModel={setSelectedModel}
        isStreaming={isStreaming}
        onSend={handleSend}
        onStop={stopStream}
        onDeleteMessage={deleteMessage}
        onRegenerate={handleRegenerate}
        error={error}
      />
    </div>
  );
}
