<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCourseStore } from '@/stores/courseStore';
import PhaseCard from '@/components/course/PhaseCard.vue';

const route = useRoute();
const router = useRouter();
const courseStore = useCourseStore();

const courseId = Number(route.params.id);
const isLoading = ref(true);
const errorMsg = ref('');

onMounted(async () => {
  try {
    await courseStore.fetchCourseDetail(courseId);
  } catch (err: any) {
    errorMsg.value = err.response?.data?.error?.message || 'Failed to load course';
  } finally {
    isLoading.value = false;
  }
});

function continueLearning(): void {
  router.push({ name: 'learnNav', params: { id: courseId } });
}
</script>

<template>
  <div class="course-detail-page">
    <!-- Loading -->
    <div v-if="isLoading" class="loading">Loading course...</div>

    <!-- Error -->
    <div v-else-if="errorMsg" class="error-state">
      <p>{{ errorMsg }}</p>
      <button @click="$router.back()">Go Back</button>
    </div>

    <template v-else-if="courseStore.currentCourse">
      <!-- Course Header -->
      <div class="course-header">
        <div class="header-info">
          <span class="lang-flag">{{ courseStore.currentCourse.language.flagEmoji }}</span>
          <div>
            <h1>{{ courseStore.currentCourse.language.nameZh }} · {{ courseStore.currentCourse.level === 'beginner' ? '零基础' : '初级' }}</h1>
            <p class="status-badge" :class="courseStore.currentCourse.status">
              {{ courseStore.currentCourse.status === 'active' ? '学习中' : courseStore.currentCourse.status === 'completed' ? '已完成' : '已暂停' }}
            </p>
          </div>
        </div>
        <button class="btn-continue" @click="continueLearning">
          {{ courseStore.currentCourse.status === 'completed' ? 'Review →' : 'Continue Learning →' }}
        </button>
      </div>

      <!-- Phase Timeline -->
      <div class="phase-timeline">
        <PhaseCard
          v-for="path in courseStore.currentCourse.paths"
          :key="path.id"
          :path="path"
        />
      </div>
    </template>
  </div>
</template>

<style scoped>
.course-detail-page {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px 0;
}

.loading, .error-state {
  text-align: center;
  padding: 60px;
  color: #6b7280;
}

.course-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px 24px;
  background: #fff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
}

.header-info {
  display: flex;
  align-items: center;
  gap: 14px;
}

.lang-flag { font-size: 36px; }

.header-info h1 {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 4px;
}

.status-badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
}

.status-badge.active { background: #dbeafe; color: #1d4ed8; }
.status-badge.completed { background: #d1fae5; color: #065f46; }
.status-badge.paused { background: #f3f4f6; color: #6b7280; }

.btn-continue {
  background: #3b82f6;
  color: #fff;
  border: none;
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}

.btn-continue:hover { background: #2563eb; }
</style>
