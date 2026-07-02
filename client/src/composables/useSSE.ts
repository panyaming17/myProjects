import { ref } from 'vue';
import { useAuthStore } from '@/stores/authStore';

export interface SSECallbacks {
  onToken: (text: string) => void;
  onCorrection?: (correction: { original: string; corrected: string; explanation: string }) => void;
  onAudio?: (audioUrl: string) => void;
  onDone?: (messageId: number) => void;
  onError?: (error: { code: string; message: string }) => void;
}

export function useSSE() {
  const isConnected = ref(false);
  let abortController: AbortController | null = null;

  async function connect(
    url: string,
    body: object,
    callbacks: SSECallbacks
  ): Promise<void> {
    const authStore = useAuthStore();
    abortController = new AbortController();
    isConnected.value = true;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authStore.token}`,
        },
        body: JSON.stringify(body),
        signal: abortController.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        callbacks.onError?.({
          code: 'HTTP_ERROR',
          message: errorData?.error?.message || `Request failed with status ${response.status}`,
        });
        return;
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let currentEvent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7).trim();
          } else if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              switch (currentEvent) {
                case 'token':
                  callbacks.onToken(data.text);
                  break;
                case 'correction':
                  callbacks.onCorrection?.(data);
                  break;
                case 'audio':
                  callbacks.onAudio?.(data.url);
                  break;
                case 'done':
                  callbacks.onDone?.(data.messageId);
                  break;
                case 'error':
                  callbacks.onError?.(data);
                  break;
              }
              currentEvent = '';
            } catch {
              // Skip unparseable lines
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      callbacks.onError?.({ code: 'NETWORK_ERROR', message: err.message || 'Connection failed' });
    } finally {
      isConnected.value = false;
    }
  }

  function cancel(): void {
    abortController?.abort();
    isConnected.value = false;
  }

  return { connect, cancel, isConnected };
}
