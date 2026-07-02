<script setup lang="ts">
import { ref } from 'vue';

const emit = defineEmits<{
  send: [content: string];
  voiceStart: [];
  voiceStop: [];
}>();

const text = ref('');
const isRecording = ref(false);

function handleSend(): void {
  const trimmed = text.value.trim();
  if (!trimmed) return;
  emit('send', trimmed);
  text.value = '';
}

function handleKeydown(e: KeyboardEvent): void {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
}

function toggleRecording(): void {
  if (isRecording.value) {
    isRecording.value = false;
    emit('voiceStop');
  } else {
    isRecording.value = true;
    emit('voiceStart');
  }
}
</script>

<template>
  <div class="chat-input">
    <!-- Quick Actions -->
    <div class="quick-actions">
      <button class="quick-btn" title="Hint" @click="$emit('send', 'Help me, I need a hint')">💡 Hint</button>
      <button class="quick-btn" title="Translate" @click="$emit('send', 'Please translate that')">🌐 Translate</button>
      <button class="quick-btn" title="Repeat" @click="$emit('send', 'Can you repeat that?')">🔁 Repeat</button>
      <button class="quick-btn" title="Simpler" @click="$emit('send', 'Please explain in simpler terms')">📝 Simpler</button>
    </div>

    <!-- Input Row -->
    <div class="input-row">
      <button
        class="voice-btn"
        :class="{ recording: isRecording }"
        @click="toggleRecording"
        title="Voice input"
      >
        🎤
      </button>

      <textarea
        v-model="text"
        class="text-input"
        rows="1"
        placeholder="Type your message..."
        @keydown="handleKeydown"
        @input="(e: Event) => { const el = e.target as HTMLTextAreaElement; el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }"
      ></textarea>

      <button
        class="send-btn"
        :disabled="!text.trim()"
        @click="handleSend"
        title="Send"
      >
        ➤
      </button>
    </div>
  </div>
</template>

<style scoped>
.chat-input {
  background: #fff;
  border-top: 1px solid #e5e7eb;
  padding: 10px 16px;
}

.quick-actions {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.quick-btn {
  background: #f3f4f6;
  border: none;
  padding: 5px 10px;
  border-radius: 14px;
  font-size: 12px;
  color: #374151;
  cursor: pointer;
  transition: background 0.15s;
  white-space: nowrap;
}

.quick-btn:hover { background: #e5e7eb; }

.input-row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.voice-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid #d1d5db;
  background: #f9fafb;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
}

.voice-btn.recording {
  background: #dc2626;
  color: #fff;
  border-color: #dc2626;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.4); }
  50% { box-shadow: 0 0 0 8px rgba(220, 38, 38, 0); }
}

.text-input {
  flex: 1;
  border: 1px solid #d1d5db;
  border-radius: 20px;
  padding: 10px 16px;
  font-size: 14px;
  resize: none;
  max-height: 120px;
  font-family: inherit;
  line-height: 1.4;
  outline: none;
  transition: border-color 0.2s;
}

.text-input:focus { border-color: #3b82f6; }

.send-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: #3b82f6;
  color: #fff;
  font-size: 18px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.send-btn:hover { background: #2563eb; }
.send-btn:disabled { background: #d1d5db; cursor: not-allowed; }
</style>
