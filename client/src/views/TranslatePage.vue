<script setup lang="ts">
import { ref, watch } from 'vue';
import api from '@/services/api';

const sourceText = ref('');
const translatedText = ref('');
const sourceLang = ref('auto');
const targetLang = ref('zh');
const isLoading = ref(false);
const breakdown = ref<{ tokens: any[]; structure: string } | null>(null);
const showBreakdown = ref(false);

const languages = [
  { code: 'zh', name: '中文' }, { code: 'en', name: 'English' },
  { code: 'ja', name: '日本語' }, { code: 'ko', name: '한국어' },
  { code: 'fr', name: 'Français' }, { code: 'es', name: 'Español' },
];

function swapLanguages(): void {
  if (sourceLang.value === 'auto') return;
  const tmp = sourceLang.value;
  sourceLang.value = targetLang.value;
  targetLang.value = tmp;
  const tmpText = sourceText.value;
  sourceText.value = translatedText.value;
  translatedText.value = tmpText;
  handleTranslate();
}

async function handleTranslate(): Promise<void> {
  if (!sourceText.value.trim()) {
    translatedText.value = '';
    breakdown.value = null;
    return;
  }
  isLoading.value = true;
  try {
    const res = await api.post('/translate', {
      text: sourceText.value,
      from: sourceLang.value,
      to: targetLang.value,
    });
    translatedText.value = res.data.data.translated;
  } catch {
    translatedText.value = 'Translation failed. Please try again.';
  } finally {
    isLoading.value = false;
  }
}

async function handleBreakdown(): Promise<void> {
  if (!sourceText.value.trim()) return;
  try {
    const res = await api.post('/translate/breakdown', {
      text: sourceText.value,
      language: sourceLang.value === 'auto' ? 'en' : sourceLang.value,
    });
    breakdown.value = res.data.data;
    showBreakdown.value = true;
  } catch { /* ignore */ }
}

function copyToClipboard(): void {
  navigator.clipboard?.writeText(translatedText.value).catch(() => {});
}

watch(sourceText, () => {
  if (sourceText.value.length > 0) {
    // Debounce: translate after 500ms of no typing
    const timer = setTimeout(handleTranslate, 500);
    return () => clearTimeout(timer);
  } else {
    translatedText.value = '';
  }
});
</script>

<template>
  <div class="translate-page">
    <h1>🌐 Translate</h1>

    <div class="translate-panel">
      <!-- Source -->
      <div class="input-section">
        <div class="lang-bar">
          <select v-model="sourceLang" class="lang-select">
            <option value="auto">Detect Language</option>
            <option v-for="l in languages" :key="l.code" :value="l.code">{{ l.name }}</option>
          </select>
        </div>
        <textarea
          v-model="sourceText"
          class="source-textarea"
          placeholder="Enter text to translate..."
          rows="5"
        ></textarea>
        <div class="char-count">{{ sourceText.length }} chars</div>
      </div>

      <!-- Swap -->
      <button class="btn-swap" @click="swapLanguages" title="Swap languages">⇄</button>

      <!-- Target -->
      <div class="output-section">
        <div class="lang-bar">
          <select v-model="targetLang" class="lang-select">
            <option v-for="l in languages" :key="l.code" :value="l.code">{{ l.name }}</option>
          </select>
          <div class="output-actions">
            <button class="btn-action" @click="handleBreakdown" title="Sentence breakdown">🔍 Breakdown</button>
            <button class="btn-action" @click="copyToClipboard" title="Copy">📋 Copy</button>
          </div>
        </div>
        <div class="output-textarea" :class="{ loading: isLoading }">
          <span v-if="isLoading">Translating...</span>
          <span v-else-if="!translatedText" class="placeholder">Translation will appear here...</span>
          <span v-else>{{ translatedText }}</span>
        </div>
      </div>
    </div>

    <!-- Breakdown Panel -->
    <div v-if="showBreakdown && breakdown" class="breakdown-panel">
      <h3>📝 Sentence Breakdown</h3>
      <p class="structure"><strong>Structure:</strong> {{ breakdown.structure }}</p>
      <div class="token-list">
        <div v-for="(token, i) in breakdown.tokens" :key="i" class="token-item">
          <span class="token-word">{{ token.word }}</span>
          <span class="token-pos">{{ token.pos }}</span>
          <span class="token-trans">{{ token.translation }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.translate-page { max-width: 800px; margin: 0 auto; padding: 24px 0; }
h1 { font-size: 22px; color: #1a1a2e; margin-bottom: 20px; }

.translate-panel { display: flex; gap: 12px; align-items: center; }
.input-section, .output-section { flex: 1; }

.lang-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.lang-select { padding: 6px 10px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 13px; background: #fff; }
.output-actions { display: flex; gap: 4px; }
.btn-action { padding: 4px 8px; border: 1px solid #e5e7eb; border-radius: 4px; background: #f9fafb; cursor: pointer; font-size: 12px; }

.source-textarea {
  width: 100%; padding: 14px; border: 2px solid #e5e7eb; border-radius: 12px;
  font-size: 15px; resize: vertical; font-family: inherit; line-height: 1.6;
  transition: border-color 0.2s; outline: none;
}
.source-textarea:focus { border-color: #3b82f6; }
.char-count { font-size: 11px; color: #9ca3af; text-align: right; margin-top: 4px; }

.btn-swap {
  width: 40px; height: 40px; border-radius: 50%; border: 1px solid #d1d5db;
  background: #fff; font-size: 18px; cursor: pointer; flex-shrink: 0;
  transition: background 0.15s;
}
.btn-swap:hover { background: #f3f4f6; }

.output-textarea {
  min-height: 120px; padding: 14px; border: 2px solid #e5e7eb; border-radius: 12px;
  font-size: 15px; line-height: 1.6; background: #f9fafb;
}
.output-textarea.loading { color: #9ca3af; }
.placeholder { color: #9ca3af; }

.breakdown-panel {
  margin-top: 24px; padding: 20px; background: #fff; border: 1px solid #e5e7eb;
  border-radius: 12px;
}
.breakdown-panel h3 { font-size: 16px; margin-bottom: 12px; color: #1a1a2e; }
.structure { font-size: 13px; color: #6b7280; margin-bottom: 12px; }
.token-list { display: flex; flex-wrap: wrap; gap: 8px; }
.token-item {
  padding: 6px 12px; background: #f3f4f6; border-radius: 8px;
  display: flex; flex-direction: column; align-items: center; font-size: 12px;
}
.token-word { font-weight: 600; color: #1a1a2e; }
.token-pos { color: #3b82f6; font-size: 10px; }
.token-trans { color: #6b7280; font-size: 11px; }

@media (max-width: 600px) {
  .translate-panel { flex-direction: column; }
  .btn-swap { transform: rotate(90deg); }
}
</style>
