import api from './api';
import type { ChatMessage } from '@/types';

export const chatService = {
  async fetchMessages(lessonId: number, limit = 50, before?: number): Promise<ChatMessage[]> {
    const params: any = { limit };
    if (before) params.before = before;
    const response = await api.get(`/chat/${lessonId}/messages`, { params });
    return response.data.data;
  },

  /**
   * Returns the SSE URL for streaming chat.
   * The actual streaming is handled by useSSE composable.
   */
  getChatUrl(lessonId: number): string {
    return `/api/v1/chat/${lessonId}`;
  },
};
