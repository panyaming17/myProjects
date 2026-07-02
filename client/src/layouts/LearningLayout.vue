<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useCourseStore } from '@/stores/courseStore';

const router = useRouter();
const courseStore = useCourseStore();

function handleExit(): void {
  router.back();
}
</script>

<template>
  <div class="learning-layout">
    <!-- Minimal header for learning context -->
    <header class="learn-header">
      <button class="btn-back" @click="handleExit">← Exit</button>
      <div class="lesson-info">
        <span class="lesson-title">{{ courseStore.currentLesson?.title || 'Loading...' }}</span>
      </div>
      <div class="header-spacer"></div>
    </header>

    <!-- Full-height chat/content area -->
    <main class="learn-main">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.learning-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
}

.learn-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  height: 52px;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.btn-back {
  background: none;
  border: none;
  font-size: 14px;
  color: #3b82f6;
  cursor: pointer;
  padding: 4px 8px;
}

.lesson-info {
  text-align: center;
}

.lesson-title {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
}

.header-spacer { width: 60px; }

.learn-main {
  flex: 1;
  overflow: hidden;
  display: flex;
}
</style>
