<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useCourseStore } from '@/stores/courseStore';

const router = useRouter();
const route = useRoute();
const courseStore = useCourseStore();

const languageCode = route.params.languageCode as string;
const isLoading = ref(false);

const languageMap: Record<string, { id: number; name: string }> = {
  en: { id: 1, name: 'English' },
  ja: { id: 2, name: '日本語' },
  ko: { id: 3, name: '한국어' },
  fr: { id: 4, name: 'Français' },
  es: { id: 5, name: 'Español' },
};

const lang = languageMap[languageCode];

async function selectLevel(level: string): Promise<void> {
  if (!lang) return;
  isLoading.value = true;
  try {
    const course = await courseStore.createCourse(lang.id, level);
    router.push({ name: 'courseDetail', params: { id: course.id } });
  } catch (err) {
    console.error('Failed to create course:', err);
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="level-page">
    <div v-if="!lang" class="error-state">
      <p>Unknown language: {{ languageCode }}</p>
      <router-link to="/">← Back to language selection</router-link>
    </div>

    <template v-else>
      <h1 class="page-title">Select Your Level — {{ lang.name }}</h1>
      <p class="page-desc">Choose the level that best matches your current ability.</p>

      <div class="level-grid">
        <div class="level-card" @click="selectLevel('beginner')">
          <span class="level-icon">🌱</span>
          <h2>Absolute Beginner</h2>
          <p class="level-label">零基础</p>
          <ul>
            <li>No prior knowledge needed</li>
            <li>Start from alphabet & sounds</li>
            <li>Step-by-step guidance</li>
            <li>Perfect for first-time learners</li>
          </ul>
          <button class="btn-choose" :disabled="isLoading">Start Learning →</button>
        </div>

        <div class="level-card" @click="selectLevel('elementary')">
          <span class="level-icon">🌿</span>
          <h2>Elementary</h2>
          <p class="level-label">初级</p>
          <ul>
            <li>Know basic words & phrases</li>
            <li>Can introduce yourself</li>
            <li>Ready for grammar & dialogues</li>
            <li>Expand vocabulary & fluency</li>
          </ul>
          <button class="btn-choose" :disabled="isLoading">Start Learning →</button>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.level-page { max-width: 720px; margin: 0 auto; padding: 24px 0; }
.page-title { font-size: 24px; font-weight: 700; color: #1a1a2e; text-align: center; margin-bottom: 8px; }
.page-desc { font-size: 14px; color: #6b7280; text-align: center; margin-bottom: 32px; }

.level-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }

.level-card {
  background: #fff;
  border: 2px solid #e5e7eb;
  border-radius: 14px;
  padding: 32px 24px;
  cursor: pointer;
  transition: all 0.25s;
  text-align: center;
}
.level-card:hover { border-color: #3b82f6; box-shadow: 0 8px 25px rgba(59,130,246,0.12); }

.level-icon { font-size: 44px; display: block; margin-bottom: 12px; }
.level-card h2 { font-size: 18px; font-weight: 700; color: #1a1a2e; margin-bottom: 4px; }
.level-label { font-size: 13px; color: #3b82f6; font-weight: 600; margin-bottom: 16px; }
.level-card ul { list-style: none; padding: 0; margin: 0 0 20px; text-align: left; }
.level-card li { font-size: 13px; color: #6b7280; padding: 4px 0; padding-left: 16px; position: relative; }
.level-card li::before { content: '✓'; position: absolute; left: 0; color: #10b981; font-size: 11px; }

.btn-choose {
  background: #3b82f6; color: #fff; border: none; padding: 10px 28px; border-radius: 8px;
  font-size: 14px; font-weight: 600; cursor: pointer; transition: background 0.2s;
}
.btn-choose:hover { background: #2563eb; }
.btn-choose:disabled { opacity: 0.5; cursor: not-allowed; }

.error-state { text-align: center; padding: 60px; }
.error-state a { color: #3b82f6; }

@media (max-width: 600px) { .level-grid { grid-template-columns: 1fr; } }
</style>
