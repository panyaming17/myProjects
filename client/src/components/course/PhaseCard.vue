<script setup lang="ts">
import type { LearningPathWithLessons } from '@/types';
import LessonItem from './LessonItem.vue';

defineProps<{
  path: LearningPathWithLessons;
}>();

const phaseIcons: Record<string, string> = {
  pronunciation: '🔊',
  vocabulary: '📚',
  grammar: '📝',
  dialogue: '💬',
  test: '📋',
};

const phaseLabels: Record<string, string> = {
  pronunciation: '发音',
  vocabulary: '词汇',
  grammar: '语法',
  dialogue: '对话',
  test: '测试',
};
</script>

<template>
  <div class="phase-card" :class="[`status-${path.status}`]">
    <div class="phase-header">
      <span class="phase-icon">{{ phaseIcons[path.phase] || '📖' }}</span>
      <div class="phase-info">
        <h3 class="phase-title">{{ path.title }}</h3>
        <p class="phase-label">{{ phaseLabels[path.phase] || path.phase }}</p>
        <span class="phase-status" :class="path.status">{{ path.status }}</span>
      </div>
      <div class="phase-progress">
        {{ path.lessons.filter(l => l.status === 'completed').length }}/{{ path.lessons.length }}
      </div>
    </div>

    <div v-if="path.description" class="phase-desc">{{ path.description }}</div>

    <div class="lesson-list">
      <LessonItem
        v-for="lesson in path.lessons"
        :key="lesson.id"
        :lesson="lesson"
        :path-id="path.id"
      />
    </div>
  </div>
</template>

<style scoped>
.phase-card {
  background: #fff;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  transition: all 0.2s;
}

.phase-card.status-completed {
  border-color: #10b981;
  background: #f0fdf4;
}

.phase-card.status-current {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59,130,246,0.1);
}

.phase-card.status-locked {
  opacity: 0.7;
}

.phase-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.phase-icon { font-size: 28px; }

.phase-info { flex: 1; }

.phase-title {
  font-size: 16px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 2px;
}

.phase-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 4px;
}

.phase-status {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.phase-status.current { background: #dbeafe; color: #1d4ed8; }
.phase-status.completed { background: #d1fae5; color: #065f46; }
.phase-status.locked { background: #f3f4f6; color: #9ca3af; }

.phase-progress {
  font-size: 13px;
  font-weight: 700;
  color: #3b82f6;
  background: #eff6ff;
  padding: 4px 10px;
  border-radius: 12px;
}

.phase-desc {
  margin-top: 12px;
  font-size: 13px;
  color: #6b7280;
  line-height: 1.5;
}

.lesson-list {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
</style>
