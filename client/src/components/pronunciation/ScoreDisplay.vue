<script setup lang="ts">
defineProps<{
  score: number;
  label?: string;
}>();

function scoreColor(score: number): string {
  if (score >= 80) return '#10b981';
  if (score >= 60) return '#f59e0b';
  return '#ef4444';
}
</script>

<template>
  <div class="score-display">
    <div class="score-circle" :style="{ borderColor: scoreColor(score), color: scoreColor(score) }">
      <span class="score-value">{{ score }}</span>
      <span class="score-unit">/100</span>
    </div>
    <p v-if="label" class="score-label">{{ label }}</p>
  </div>
</template>

<style scoped>
.score-display { text-align: center; }
.score-circle {
  width: 100px; height: 100px;
  border-radius: 50%;
  border: 4px solid;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 0 auto 8px;
}
.score-value { font-size: 32px; font-weight: 800; }
.score-unit { font-size: 12px; }
.score-label { font-size: 14px; color: #6b7280; }
</style>
