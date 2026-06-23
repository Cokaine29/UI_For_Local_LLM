import { useState, useCallback } from 'react';

// Use Vite's proxy to avoid CORS — all requests go through localhost:5173/ollama/*
const OLLAMA_BASE = '/ollama';

export function useOllama() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [abortController, setAbortController] = useState(null);

  const fetchModels = useCallback(async () => {
    try {
      const res = await fetch(`${OLLAMA_BASE}/api/tags`);
      if (!res.ok) throw new Error('Ollama not reachable');
      const data = await res.json();
      return data.models || [];
    } catch (e) {
      console.warn('Could not fetch Ollama models:', e.message);
      return [];
    }
  }, []);

  const streamChat = useCallback(async ({
    model,
    messages,
    onToken,
    onDone,
    onError,
  }) => {
    const controller = new AbortController();
    setAbortController(controller);
    setIsStreaming(true);

    try {
      const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          messages,
          stream: true,
        }),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let doneCalled = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(Boolean);

        for (const line of lines) {
          try {
            const json = JSON.parse(line);
            if (json.message?.content) {
              fullText += json.message.content;
              onToken(json.message.content, fullText);
            }
            if (json.done && !doneCalled) {
              doneCalled = true;
              onDone(fullText);
            }
          } catch {
            // skip malformed JSON lines
          }
        }
      }

      // Ensure onDone is always called even if json.done wasn't seen
      if (!doneCalled) {
        onDone(fullText);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        onDone(null); // user stopped generation
      } else {
        console.error('Ollama stream error:', err);
        onError(err.message || 'Could not connect to Ollama');
      }
    } finally {
      setIsStreaming(false);
      setAbortController(null);
    }
  }, []);

  const stopStream = useCallback(() => {
    abortController?.abort();
  }, [abortController]);

  return { fetchModels, streamChat, stopStream, isStreaming };
}
