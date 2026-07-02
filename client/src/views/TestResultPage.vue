<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import ScoreDisplay from '@/components/pronunciation/ScoreDisplay.vue';

const router = useRouter();

const result = ref({
  totalScore: 85, totalPoints: 100, passed: true,
  gradedQuestions: [
    { questionIndex: 0, userAnswer: 'went', correctAnswer: 'went', isCorrect: true, score: 10, feedback: 'Correct!' },
    { questionIndex: 1, userAnswer: 'go', correctAnswer: 'went', isCorrect: false, score: 3, feedback: 'Use past tense.' },
  ],
  weakPoints: [
    { area: 'Past Tense', description: 'Inconsistent use of irregular past tense verbs', suggestion: 'Review go→went, buy→bought, see→saw' },
  ],
});
</script>

<template>
  <div class="result-page">
    <h1>Test Results</h1>
    <ScoreDisplay :score="result.totalScore" :label="result.passed ? '🎉 Passed!' : 'Keep trying!'" />

    <div class="result-detail">
      <p class="score-summary">{{ result.totalScore }}/{{ result.totalPoints }} points · {{ result.passed ? 'Passed' : 'Below passing' }}</p>
    </div>

    <div v-if="result.weakPoints.length" class="weak-points">
      <h3>Areas to Improve</h3>
      <div v-for="wp in result.weakPoints" :key="wp.area" class="weak-card">
        <strong>{{ wp.area }}</strong>
        <p>{{ wp.description }}</p>
        <span class="suggestion">💡 {{ wp.suggestion }}</span>
      </div>
    </div>

    <div class="actions">
      <button @click="router.back()">Review Questions</button>
      <button class="btn-primary" @click="router.push({ name: 'courses' })">Back to Courses</button>
    </div>
  </div>
</template>

<style scoped>
.result-page { max-width: 500px; margin: 0 auto; padding: 32px 24px; text-align: center; }
h1 { font-size: 22px; font-weight: 700; color: #1a1a2e; margin-bottom: 24px; }
.result-detail { margin: 16px 0 24px; }
.score-summary { font-size: 16px; font-weight: 600; color: #374151; }
.weak-points { text-align: left; margin-bottom: 24px; }
.weak-points h3 { font-size: 16px; margin-bottom: 12px; color: #1a1a2e; }
.weak-card { background: #fef3c7; border-radius: 8px; padding: 12px; margin-bottom: 8px; font-size: 13px; }
.weak-card strong { color: #92400e; }
.weak-card p { margin: 4px 0; color: #6b7280; }
.suggestion { color: #3b82f6; font-size: 12px; }
.actions { display: flex; gap: 12px; justify-content: center; }
.actions button { padding: 10px 20px; border-radius: 8px; border: 1px solid #d1d5db; background: #fff; font-size: 14px; cursor: pointer; }
.btn-primary { background: #3b82f6 !important; color: #fff !important; border-color: #3b82f6 !important; }
</style>
