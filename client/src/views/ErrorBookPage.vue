<script setup lang="ts">
import { ref, onMounted } from 'vue';
import api from '@/services/api';

interface ErrorEntry {
  id: number;
  question: string | null;
  userAnswer: string;
  correctAnswer: string;
  explanation: string | null;
  errorType: string | null;
  languageId: number;
  reviewCount: number;
  mastered: boolean;
  createdAt: string;
}

const errors = ref<ErrorEntry[]>([]);
const isLoading = ref(true);
const filterType = ref('');
const filterLang = ref<number | null>(null);

const languages = [
  { id: 1, name: '英语' }, { id: 2, name: '日语' }, { id: 3, name: '韩语' },
  { id: 4, name: '法语' }, { id: 5, name: '西班牙语' },
];
const errorTypes = ['', 'grammar', 'pronunciation', 'vocabulary', 'spelling'];
const typeLabels: Record<string, string> = { '': 'All', 'grammar': 'Grammar', 'pronunciation': 'Pronunciation', 'vocabulary': 'Vocabulary', 'spelling': 'Spelling' };

onMounted(fetchErrors);

async function fetchErrors(): Promise<void> {
  isLoading.value = true;
  try {
    const params: any = {};
    if (filterType.value) params.errorType = filterType.value;
    if (filterLang.value) params.languageId = filterLang.value;
    const res = await api.get('/error-book', { params });
    errors.value = res.data.data;
  } catch {
    errors.value = [];
  } finally {
    isLoading.value = false;
  }
}

async function toggleMastered(entry: ErrorEntry): Promise<void> {
  try {
    await api.put(`/error-book/${entry.id}/review`, { mastered: !entry.mastered });
    entry.mastered = !entry.mastered;
    entry.reviewCount++;
  } catch { /* ignore */ }
}

async function removeError(id: number): Promise<void> {
  try {
    await api.delete(`/error-book/${id}`);
    errors.value = errors.value.filter(e => e.id !== id);
  } catch { /* ignore */ }
}
</script>

<template>
  <div class="error-book-page">
    <div class="page-header">
      <h1>❌ Error Book</h1>
      <p class="subtitle">Review and master your mistakes</p>
    </div>

    <!-- Filters -->
    <div class="filters">
      <select v-model="filterLang" @change="fetchErrors" class="filter-select">
        <option :value="null">All Languages</option>
        <option v-for="l in languages" :key="l.id" :value="l.id">{{ l.name }}</option>
      </select>
      <select v-model="filterType" @change="fetchErrors" class="filter-select">
        <option v-for="t in errorTypes" :key="t" :value="t">{{ typeLabels[t] }}</option>
      </select>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="state-msg">Loading...</div>

    <!-- Empty -->
    <div v-else-if="errors.length === 0" class="state-msg empty">
      <p>🎉</p>
      <h3>No errors yet!</h3>
      <p>Keep learning — mistakes will appear here for review.</p>
    </div>

    <!-- Error List -->
    <div v-else class="error-list">
      <div v-for="entry in errors" :key="entry.id" class="error-card" :class="{ mastered: entry.mastered }">
        <div class="error-header">
          <span v-if="entry.errorType" class="error-type-badge">{{ typeLabels[entry.errorType] || entry.errorType }}</span>
          <span class="review-count">Reviewed {{ entry.reviewCount }}x</span>
          <button class="btn-delete" @click="removeError(entry.id)">✕</button>
        </div>

        <div v-if="entry.question" class="error-question">{{ entry.question }}</div>

        <div class="error-answer-row">
          <div class="answer wrong">
            <span class="label">Your answer:</span>
            <span class="text">{{ entry.userAnswer }}</span>
          </div>
          <div class="answer correct">
            <span class="label">Correct:</span>
            <span class="text">{{ entry.correctAnswer }}</span>
          </div>
        </div>

        <div v-if="entry.explanation" class="error-explanation">💡 {{ entry.explanation }}</div>

        <div class="error-actions">
          <button class="btn-review" :class="{ active: entry.mastered }" @click="toggleMastered(entry)">
            {{ entry.mastered ? '✅ Mastered' : '📝 Mark as Mastered' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.error-book-page { max-width: 700px; margin: 0 auto; padding: 24px 0; }
.page-header { margin-bottom: 20px; }
.page-header h1 { font-size: 22px; color: #1a1a2e; margin-bottom: 4px; }
.subtitle { font-size: 13px; color: #6b7280; }

.filters { display: flex; gap: 10px; margin-bottom: 20px; }
.filter-select { padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 13px; background: #fff; }

.state-msg { text-align: center; padding: 60px 20px; color: #6b7280; }
.state-msg.empty p:first-child { font-size: 40px; margin-bottom: 8px; }
.state-msg h3 { font-size: 16px; color: #374151; }

.error-list { display: flex; flex-direction: column; gap: 12px; }
.error-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; transition: all 0.2s; }
.error-card.mastered { opacity: 0.6; background: #f0fdf4; border-color: #10b981; }

.error-header { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.error-type-badge { padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 600; background: #fef3c7; color: #92400e; }
.review-count { font-size: 11px; color: #9ca3af; }
.btn-delete { margin-left: auto; background: none; border: none; color: #9ca3af; cursor: pointer; font-size: 14px; }

.error-question { font-size: 14px; color: #374151; margin-bottom: 8px; font-weight: 500; }

.error-answer-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 8px; }
.answer { padding: 8px 12px; border-radius: 8px; }
.answer .label { display: block; font-size: 11px; color: #6b7280; margin-bottom: 2px; }
.answer .text { font-size: 14px; font-weight: 500; }
.answer.wrong { background: #fef2f2; }
.answer.wrong .text { color: #dc2626; text-decoration: line-through; }
.answer.correct { background: #f0fdf4; }
.answer.correct .text { color: #16a34a; }

.error-explanation { font-size: 12px; color: #6b7280; margin-bottom: 8px; }
.error-actions { display: flex; justify-content: flex-end; }
.btn-review { padding: 6px 14px; border: 1px solid #d1d5db; border-radius: 6px; background: #fff; font-size: 12px; cursor: pointer; }
.btn-review.active { background: #d1fae5; border-color: #10b981; color: #065f46; }
</style>
