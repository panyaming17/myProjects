<script setup lang="ts">
import { useRouter } from 'vue-router';
import type { LessonSummary } from '@/types';

const props = defineProps<{
  lesson: LessonSummary;
  pathId: number;
}>();

const router = useRouter();

function handleClick(): void {
  if (props.lesson.status === 'locked') return;
  router.push({
    name: 'lesson',
    params: { id: router.currentRoute.value.params.id, lessonId: props.lesson.id },
  });
}

const statusIcons: Record<string, string> = {
  completed: '✅',
  current: '▶️',
  locked: '🔒',
};
</script>

<template>
  <div
    class="lesson-item"
    :class="[`status-${lesson.status}`]"
    @click="handleClick"
  >
    <span class="lesson-status-icon">{{ statusIcons[lesson.status] }}</span>
    <span class="lesson-order">{{ lesson.lessonOrder }}.</span>
    <span class="lesson-title-text">{{ lesson.title }}</span>
    <span class="lesson-arrow" v-if="lesson.status !== 'locked'">→</span>
  </div>
</template>

<style scoped>
.lesson-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
  font-size: 13px;
}

.lesson-item:hover {
  background: #f3f4f6;
}

.lesson-item.status-locked {
  cursor: not-allowed;
  color: #9ca3af;
}

.lesson-item.status-current {
  background: #eff6ff;
  font-weight: 600;
  color: #1d4ed8;
}

.lesson-item.status-completed {
  color: #6b7280;
}

.lesson-status-icon { font-size: 14px; }
.lesson-order { color: #9ca3af; font-weight: 500; }
.lesson-title-text { flex: 1; }
.lesson-arrow { color: #3b82f6; font-size: 14px; }
</style>
