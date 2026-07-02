<script setup lang="ts">
import type { ChatMessage as ChatMessageType } from '@/types';

const props = defineProps<{
  message: ChatMessageType;
}>();

function formatTime(createdAt: string): string {
  const d = new Date(createdAt + 'Z');
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
</script>

<template>
  <div class="chat-message" :class="[`role-${message.role}`]">
    <!-- AI Avatar -->
    <div v-if="message.role === 'assistant'" class="avatar">🤖</div>

    <!-- Message Bubble -->
    <div class="bubble-wrapper">
      <div class="bubble" :class="message.role">
        <div class="content" v-text="message.content"></div>

        <!-- Correction Display -->
        <div v-if="message.correction" class="correction-box">
          <div class="corr-header">✏️ Correction</div>
          <div class="corr-original">
            <span class="label">You said: </span>
            <span class="wrong-text">{{ message.correction.original }}</span>
          </div>
          <div class="corr-corrected">
            <span class="label">Correct: </span>
            <span class="right-text">{{ message.correction.corrected }}</span>
          </div>
          <div class="corr-explanation">{{ message.correction.explanation }}</div>
        </div>

        <!-- Audio player for voice messages -->
        <div v-if="message.audioUrl" class="audio-msg">
          <audio :src="message.audioUrl" controls preload="metadata"></audio>
        </div>
      </div>
      <div class="time" v-text="formatTime(message.createdAt)"></div>
    </div>

    <!-- User Avatar -->
    <div v-if="message.role === 'user'" class="avatar">😊</div>
  </div>
</template>

<style scoped>
.chat-message {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  align-items: flex-start;
}

.role-system {
  justify-content: center;
}

.role-user {
  flex-direction: row-reverse;
}

.avatar {
  font-size: 28px;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f3f4f6;
}

.bubble-wrapper {
  max-width: 75%;
}

.bubble {
  padding: 12px 16px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.6;
  word-break: break-word;
}

.bubble.assistant {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-top-left-radius: 4px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

.bubble.user {
  background: #3b82f6;
  color: #fff;
  border-top-right-radius: 4px;
}

.bubble.system {
  background: #f0fdf4;
  color: #166534;
  font-size: 13px;
  border-radius: 8px;
  text-align: center;
  max-width: 90%;
}

.content {
  white-space: pre-wrap;
}

.time {
  font-size: 11px;
  color: #9ca3af;
  margin-top: 4px;
  padding: 0 4px;
}

.role-user .time {
  text-align: right;
}

/* Correction */
.correction-box {
  margin-top: 10px;
  padding: 10px;
  background: #fef3c7;
  border-radius: 8px;
  font-size: 12px;
}

.corr-header {
  font-weight: 600;
  color: #92400e;
  margin-bottom: 6px;
}

.corr-original, .corr-corrected {
  margin-bottom: 3px;
}

.label { font-weight: 500; color: #6b7280; }
.wrong-text { text-decoration: line-through; color: #dc2626; }
.right-text { color: #16a34a; font-weight: 500; }
.corr-explanation { color: #6b7280; margin-top: 4px; font-style: italic; }

.audio-msg { margin-top: 8px; }
.audio-msg audio { height: 32px; width: 100%; max-width: 250px; }

@media (max-width: 600px) {
  .bubble-wrapper { max-width: 85%; }
  .bubble { font-size: 13px; padding: 10px 12px; }
}
</style>
