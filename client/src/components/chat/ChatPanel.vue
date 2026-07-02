<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import type { ChatMessage as ChatMessageType } from '@/types';
import ChatMessage from './ChatMessage.vue';
import TypingIndicator from './TypingIndicator.vue';

const props = defineProps<{
  messages: ChatMessageType[];
  isStreaming: boolean;
}>();

const panelRef = ref<HTMLElement | null>(null);

// Auto-scroll to bottom on new messages
watch(
  () => props.messages.length,
  async () => {
    await nextTick();
    scrollToBottom();
  }
);

function scrollToBottom(): void {
  if (panelRef.value) {
    panelRef.value.scrollTop = panelRef.value.scrollHeight;
  }
}
</script>

<template>
  <div ref="panelRef" class="chat-panel">
    <!-- Empty State -->
    <div v-if="messages.length === 0 && !isStreaming" class="empty-state">
      <div class="empty-icon">💬</div>
      <h3>Start Your Lesson</h3>
      <p>The AI tutor will guide you through this lesson step by step. Say hello to begin!</p>
    </div>

    <!-- Message List -->
    <div v-for="message in messages" :key="message.id">
      <ChatMessage :message="message" />
    </div>

    <!-- Streaming indicator (while AI generates response) -->
    <div v-if="isStreaming">
      <TypingIndicator />
    </div>
  </div>
</template>

<style scoped>
.chat-panel {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #9ca3af;
  padding: 40px 20px;
}

.empty-icon { font-size: 48px; margin-bottom: 12px; }
.empty-state h3 { font-size: 18px; color: #6b7280; margin-bottom: 8px; }
.empty-state p { font-size: 14px; max-width: 300px; line-height: 1.6; }
</style>
