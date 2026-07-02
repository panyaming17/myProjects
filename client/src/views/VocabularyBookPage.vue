<script setup lang="ts">
import { ref, onMounted } from 'vue';
import api from '@/services/api';

interface VocabEntry {
  id: number;
  word: string;
  translation: string;
  partOfSpeech: string | null;
  exampleSentence: string | null;
  languageId: number;
  reviewCount: number;
  mastered: boolean;
  createdAt: string;
}

const words = ref<VocabEntry[]>([]);
const isLoading = ref(true);
const searchQuery = ref('');
const filterLang = ref<number | null>(null);

const languages = [
  { id: 1, name: '英语' }, { id: 2, name: '日语' }, { id: 3, name: '韩语' },
  { id: 4, name: '法语' }, { id: 5, name: '西班牙语' },
];

const showAddForm = ref(false);
const newWord = ref({ word: '', translation: '', partOfSpeech: '', exampleSentence: '', languageId: 1 });

onMounted(fetchWords);

async function fetchWords(): Promise<void> {
  isLoading.value = true;
  try {
    const params: any = {};
    if (searchQuery.value) params.search = searchQuery.value;
    if (filterLang.value) params.languageId = filterLang.value;
    const res = await api.get('/vocabulary-book', { params });
    words.value = res.data.data;
  } catch {
    words.value = [];
  } finally {
    isLoading.value = false;
  }
}

async function addWord(): Promise<void> {
  if (!newWord.value.word || !newWord.value.translation) return;
  try {
    await api.post('/vocabulary-book', newWord.value);
    showAddForm.value = false;
    newWord.value = { word: '', translation: '', partOfSpeech: '', exampleSentence: '', languageId: 1 };
    fetchWords();
  } catch { /* ignore */ }
}

async function toggleMastered(entry: VocabEntry): Promise<void> {
  try {
    await api.put(`/vocabulary-book/${entry.id}/review`, { mastered: !entry.mastered });
    entry.mastered = !entry.mastered;
    entry.reviewCount++;
  } catch { /* ignore */ }
}

async function removeWord(id: number): Promise<void> {
  try {
    await api.delete(`/vocabulary-book/${id}`);
    words.value = words.value.filter(w => w.id !== id);
  } catch { /* ignore */ }
}
</script>

<template>
  <div class="vocab-page">
    <div class="page-header">
      <div>
        <h1>📖 Vocabulary Book</h1>
        <p class="subtitle">{{ words.filter(w => w.mastered).length }}/{{ words.length }} mastered</p>
      </div>
      <button class="btn-add" @click="showAddForm = !showAddForm">{{ showAddForm ? 'Cancel' : '+ Add Word' }}</button>
    </div>

    <!-- Add Form -->
    <div v-if="showAddForm" class="add-form">
      <select v-model="newWord.languageId" class="form-select">
        <option v-for="l in languages" :key="l.id" :value="l.id">{{ l.name }}</option>
      </select>
      <input v-model="newWord.word" placeholder="Word" class="form-input" />
      <input v-model="newWord.translation" placeholder="Translation" class="form-input" />
      <input v-model="newWord.partOfSpeech" placeholder="Part of speech (noun, verb...)" class="form-input" />
      <input v-model="newWord.exampleSentence" placeholder="Example sentence" class="form-input" />
      <button class="btn-save" @click="addWord">Save</button>
    </div>

    <!-- Filters -->
    <div class="filters">
      <input v-model="searchQuery" @input="fetchWords" placeholder="Search words..." class="search-input" />
      <select v-model="filterLang" @change="fetchWords" class="filter-select">
        <option :value="null">All Languages</option>
        <option v-for="l in languages" :key="l.id" :value="l.id">{{ l.name }}</option>
      </select>
    </div>

    <div v-if="isLoading" class="state-msg">Loading...</div>

    <div v-else-if="words.length === 0" class="state-msg empty">
      <p>📚</p>
      <h3>No words yet</h3>
      <p>Words you learn will be saved here for review.</p>
    </div>

    <div v-else class="word-grid">
      <div v-for="entry in words" :key="entry.id" class="word-card" :class="{ mastered: entry.mastered }">
        <div class="word-main">
          <h3>{{ entry.word }}</h3>
          <p class="word-trans">{{ entry.translation }}</p>
          <span v-if="entry.partOfSpeech" class="pos-badge">{{ entry.partOfSpeech }}</span>
        </div>
        <p v-if="entry.exampleSentence" class="word-example">"{{ entry.exampleSentence }}"</p>
        <div class="word-actions">
          <span class="review-badge">📝 {{ entry.reviewCount }}x</span>
          <button class="btn-master" :class="{ active: entry.mastered }" @click="toggleMastered(entry)">
            {{ entry.mastered ? '✅' : '📝' }}
          </button>
          <button class="btn-remove" @click="removeWord(entry.id)">✕</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vocab-page { max-width: 800px; margin: 0 auto; padding: 24px 0; }
.page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
.page-header h1 { font-size: 22px; color: #1a1a2e; margin-bottom: 4px; }
.subtitle { font-size: 13px; color: #6b7280; }
.btn-add { padding: 8px 18px; border: 1px solid #3b82f6; background: #fff; color: #3b82f6; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }

.add-form { display: flex; gap: 8px; flex-wrap: wrap; padding: 16px; background: #f9fafb; border-radius: 10px; margin-bottom: 16px; }
.form-input, .form-select { padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 13px; }
.form-input { min-width: 120px; flex: 1; }
.btn-save { padding: 8px 16px; background: #3b82f6; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-size: 13px; }

.filters { display: flex; gap: 10px; margin-bottom: 20px; }
.search-input { flex: 1; padding: 8px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 13px; }
.filter-select { padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 13px; background: #fff; }

.state-msg { text-align: center; padding: 60px 20px; color: #6b7280; }
.state-msg h3 { font-size: 16px; color: #374151; margin-bottom: 4px; }
.state-msg.empty p:first-child { font-size: 40px; margin-bottom: 8px; }

.word-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
.word-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; transition: all 0.2s; }
.word-card.mastered { opacity: 0.6; background: #f0fdf4; border-color: #10b981; }

.word-main h3 { font-size: 18px; color: #1a1a2e; margin-bottom: 2px; }
.word-trans { font-size: 14px; color: #6b7280; margin-bottom: 4px; }
.pos-badge { display: inline-block; padding: 1px 6px; background: #eff6ff; color: #1d4ed8; border-radius: 4px; font-size: 11px; }

.word-example { font-size: 12px; color: #9ca3af; font-style: italic; margin: 8px 0; }
.word-actions { display: flex; align-items: center; gap: 6px; }
.review-badge { font-size: 11px; color: #9ca3af; }
.btn-master, .btn-remove { background: none; border: none; cursor: pointer; font-size: 14px; padding: 2px 4px; }
.btn-master.active { color: #10b981; }
.btn-remove { color: #9ca3af; margin-left: auto; }
</style>
