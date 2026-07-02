<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

const currentIndex = ref(0);
const answers = ref<Record<number, string>>({});
const submitted = ref(false);

const questions = ref([
  { index: 0, type: 'multiple_choice', prompt: 'What is "Hello" in Spanish?', options: ['Hola', 'Bonjour', 'Ciao', 'Hallo'], points: 10 },
  { index: 1, type: 'fill_blank', prompt: 'Complete: I ___ (go) to school yesterday.', points: 10 },
  { index: 2, type: 'speaking', prompt: 'Say: "The weather is beautiful today."', points: 20 },
  { index: 3, type: 'scenario', prompt: 'You meet a friend. Greet them and ask how they are.', points: 20 },
]);

function selectAnswer(questionIndex: number, answer: string): void {
  answers.value[questionIndex] = answer;
}

function nextQuestion(): void {
  if (currentIndex.value < questions.value.length - 1) currentIndex.value++;
}

function prevQuestion(): void {
  if (currentIndex.value > 0) currentIndex.value--;
}

function submitTest(): void {
  submitted.value = true;
  // In real implementation: call API
  router.push({ name: 'testResult', params: { id: route.params.id, testId: route.params.testId } });
}

const currentQ = () => questions.value[currentIndex.value];
</script>

<template>
  <div class="test-page">
    <div class="test-header">
      <div class="test-progress">
        <span v-for="(_q, i) in questions" :key="i" class="progress-dot" :class="{ active: i === currentIndex, answered: answers[i] }"></span>
      </div>
      <span class="test-counter">{{ currentIndex + 1 }} / {{ questions.length }}</span>
    </div>

    <div class="question-area">
      <div class="question-type">{{ currentQ()?.type === 'multiple_choice' ? 'Choice' : currentQ()?.type === 'fill_blank' ? 'Fill in' : currentQ()?.type === 'speaking' ? 'Speaking' : 'Scenario' }}</div>
      <h2 class="question-prompt">{{ currentQ()?.prompt }}</h2>

      <!-- Multiple Choice -->
      <div v-if="currentQ()?.type === 'multiple_choice'" class="options-grid">
        <button v-for="opt in currentQ()?.options" :key="opt" class="option-btn" :class="{ selected: answers[currentIndex] === opt }" @click="selectAnswer(currentIndex, opt)">{{ opt }}</button>
      </div>

      <!-- Fill Blank -->
      <input v-if="currentQ()?.type === 'fill_blank'" v-model="answers[currentIndex]" class="blank-input" placeholder="Type your answer..." />

      <!-- Speaking / Scenario -->
      <div v-if="currentQ()?.type === 'speaking' || currentQ()?.type === 'scenario'" class="speaking-area">
        <button class="record-btn">🎤 Start Recording</button>
        <textarea v-model="answers[currentIndex]" class="scenario-input" placeholder="Or type your answer..."></textarea>
      </div>
    </div>

    <div class="test-nav">
      <button :disabled="currentIndex === 0" @click="prevQuestion">← Previous</button>
      <button v-if="currentIndex < questions.length - 1" class="btn-primary" :disabled="!answers[currentIndex]" @click="nextQuestion">Next →</button>
      <button v-else class="btn-submit" :disabled="!answers[currentIndex]" @click="submitTest">Submit Test ✓</button>
    </div>
  </div>
</template>

<style scoped>
.test-page { flex: 1; display: flex; flex-direction: column; max-width: 600px; margin: 0 auto; width: 100%; padding: 24px; }
.test-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; }
.test-progress { display: flex; gap: 6px; }
.progress-dot { width: 10px; height: 10px; border-radius: 50%; background: #e5e7eb; }
.progress-dot.answered { background: #93c5fd; }
.progress-dot.active { background: #3b82f6; width: 12px; height: 12px; }
.test-counter { font-size: 14px; color: #6b7280; font-weight: 500; }
.question-area { flex: 1; }
.question-type { font-size: 12px; color: #3b82f6; font-weight: 600; text-transform: uppercase; margin-bottom: 8px; }
.question-prompt { font-size: 18px; font-weight: 600; color: #1a1a2e; margin-bottom: 24px; line-height: 1.6; }
.options-grid { display: flex; flex-direction: column; gap: 10px; }
.option-btn { padding: 14px 18px; border: 2px solid #e5e7eb; border-radius: 10px; background: #fff; font-size: 15px; cursor: pointer; text-align: left; transition: all 0.15s; }
.option-btn:hover { border-color: #93c5fd; }
.option-btn.selected { border-color: #3b82f6; background: #eff6ff; }
.blank-input { width: 100%; padding: 14px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 15px; }
.speaking-area { display: flex; flex-direction: column; gap: 16px; align-items: center; }
.record-btn { padding: 16px 32px; background: #ef4444; color: #fff; border: none; border-radius: 50px; font-size: 16px; cursor: pointer; }
.scenario-input { width: 100%; min-height: 100px; padding: 14px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 14px; resize: vertical; }
.test-nav { display: flex; justify-content: space-between; padding-top: 24px; }
.test-nav button { padding: 10px 24px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; border: 1px solid #d1d5db; background: #fff; }
.test-nav button:disabled { opacity: 0.4; cursor: not-allowed; }
.btn-primary { background: #3b82f6 !important; color: #fff !important; border-color: #3b82f6 !important; }
.btn-submit { background: #10b981 !important; color: #fff !important; border-color: #10b981 !important; }
</style>
