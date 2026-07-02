<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useChatStore } from '@/stores/chatStore';
import { useCourseStore } from '@/stores/courseStore';
import { useSSE } from '@/composables/useSSE';
import { chatService } from '@/services/chatService';
import ChatPanel from '@/components/chat/ChatPanel.vue';
import ChatInput from '@/components/chat/ChatInput.vue';

const route = useRoute();
const chatStore = useChatStore();
const courseStore = useCourseStore();
const { connect, cancel } = useSSE();

const lessonId = Number(route.params.lessonId);
const isLoading = ref(true);

onMounted(async () => {
  // Load lesson info and chat history in parallel
  await Promise.all([
    courseStore.fetchLesson(lessonId),
    chatStore.fetchMessages(lessonId),
  ]);
  isLoading.value = false;
});

onUnmounted(() => {
  cancel();
});

async function handleSend(content: string): Promise<void> {
  // Add user message to local state immediately
  chatStore.addMessage({
    id: Date.now(), // temp id
    lessonId,
    role: 'user',
    content,
    audioUrl: null,
    correction: null,
    createdAt: new Date().toISOString(),
  });

  // Start streaming
  chatStore.isStreaming = true;

  // Create a placeholder assistant message for streaming tokens
  const tempAssistantId = Date.now() + 1;
  chatStore.addMessage({
    id: tempAssistantId,
    lessonId,
    role: 'assistant',
    content: '',
    audioUrl: null,
    correction: null,
    createdAt: new Date().toISOString(),
  });

  const url = chatService.getChatUrl(lessonId);

  await connect(url, { content, contentType: 'text' }, {
    onToken: (text: string) => {
      // Append token to the last assistant message
      const msgs = chatStore.messages;
      const lastMsg = msgs[msgs.length - 1];
      if (lastMsg && lastMsg.role === 'assistant') {
        lastMsg.content += text;
      }
    },
    onCorrection: (correction) => {
      chatStore.setCorrection(correction);
      // Add correction to the user's last message
      const msgs = chatStore.messages;
      for (let i = msgs.length - 1; i >= 0; i--) {
        if (msgs[i].role === 'user') {
          msgs[i].correction = correction;
          break;
        }
      }
    },
    onDone: () => {
      chatStore.isStreaming = false;
      chatStore.clearCorrection();
    },
    onError: (error) => {
      console.error('Chat error:', error);
      chatStore.isStreaming = false;
      // Show error in the last assistant message
      const msgs = chatStore.messages;
      const lastMsg = msgs[msgs.length - 1];
      if (lastMsg && lastMsg.role === 'assistant') {
        lastMsg.content = `Sorry, something went wrong: ${error.message}. Please try again.`;
      }
    },
  });
}
</script>

<template>
  <div class="lesson-page">
    <!-- Loading -->
    <div v-if="isLoading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading lesson...</p>
    </div>

    <template v-else>
      <!-- Lesson Header Info (shown at top of chat area) -->
      <div class="lesson-banner" v-if="courseStore.currentLesson">
        <span class="phase-badge">{{ courseStore.currentLesson.lessonOrder }}</span>
        <span class="lesson-title">{{ courseStore.currentLesson.title }}</span>
      </div>

      <!-- Chat Panel -->
      <ChatPanel
        :messages="chatStore.messages"
        :is-streaming="chatStore.isStreaming"
      />

      <!-- Chat Input -->
      <ChatInput
        @send="handleSend"
      />
    </template>
  </div>
</template>

<style scoped>
.lesson-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8fafc;
}

.loading-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  gap: 12px;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.lesson-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  background: #eff6ff;
  border-bottom: 1px solid #bfdbfe;
  flex-shrink: 0;
}

.phase-badge {
  background: #3b82f6;
  color: #fff;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
}

.lesson-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e40af;
}
</style>
