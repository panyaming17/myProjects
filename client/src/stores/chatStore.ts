import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { ChatMessage, Correction } from '@/types';
import api from '@/services/api';

export const useChatStore = defineStore('chat', () => {
  const messages = ref<ChatMessage[]>([]);
  const isStreaming = ref(false);
  const currentCorrection = ref<Correction | null>(null);

  async function fetchMessages(lessonId: number, limit = 50): Promise<void> {
    const response = await api.get(`/chat/lessons/${lessonId}/messages`, { params: { limit } });
    messages.value = response.data.data;
  }

  function addMessage(message: ChatMessage): void {
    messages.value.push(message);
  }

  function appendToLastMessage(text: string): void {
    const lastMsg = messages.value[messages.value.length - 1];
    if (lastMsg && lastMsg.role === 'assistant') {
      lastMsg.content += text;
    }
  }

  function setCorrection(correction: Correction): void {
    currentCorrection.value = correction;
  }

  function clearCorrection(): void {
    currentCorrection.value = null;
  }

  function clearMessages(): void {
    messages.value = [];
  }

  return {
    messages,
    isStreaming,
    currentCorrection,
    fetchMessages,
    addMessage,
    appendToLastMessage,
    setCorrection,
    clearCorrection,
    clearMessages,
  };
});
