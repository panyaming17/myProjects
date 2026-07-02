<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useCourseStore } from '@/stores/courseStore';

const router = useRouter();
const courseStore = useCourseStore();
const isLoading = ref(true);

onMounted(async () => {
  try {
    await courseStore.fetchCourses();
  } finally {
    isLoading.value = false;
  }
});

function goToCourse(courseId: number): void {
  router.push({ name: 'courseDetail', params: { id: courseId } });
}
</script>

<template>
  <div class="courses-page">
    <div class="page-header">
      <h1>My Courses</h1>
      <router-link to="/" class="btn-new">+ New Course</router-link>
    </div>

    <div v-if="isLoading" class="loading">Loading...</div>

    <div v-else-if="courseStore.courses.length === 0" class="empty-state">
      <p>📚</p>
      <h3>No courses yet</h3>
      <p>Choose a language and start your learning journey!</p>
      <router-link to="/" class="btn-start">Browse Languages</router-link>
    </div>

    <div v-else class="course-grid">
      <div
        v-for="course in courseStore.courses"
        :key="course.id"
        class="course-card"
        @click="goToCourse(course.id)"
      >
        <span class="course-flag">{{ course.language.flagEmoji }}</span>
        <h3>{{ course.language.nameZh }}</h3>
        <p class="course-level">{{ course.level === 'beginner' ? '零基础' : '初级' }}</p>
        <div class="course-progress">
          <div class="progress-bar">
            <div
              class="progress-fill"
              :style="{ width: course.progress.totalLessons > 0 ? (course.progress.completedLessons / course.progress.totalLessons * 100) + '%' : '0%' }"
            ></div>
          </div>
          <span class="progress-text">{{ course.progress.completedLessons }}/{{ course.progress.totalLessons }} lessons</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.courses-page { max-width: 800px; margin: 0 auto; padding: 24px 0; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h1 { font-size: 24px; font-weight: 700; color: #1a1a2e; }
.btn-new { background: #3b82f6; color: #fff; padding: 8px 20px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 600; }

.empty-state { text-align: center; padding: 60px 0; color: #6b7280; }
.empty-state p:first-child { font-size: 48px; margin-bottom: 12px; }
.empty-state h3 { font-size: 18px; color: #374151; margin-bottom: 8px; }
.btn-start { display: inline-block; margin-top: 16px; background: #3b82f6; color: #fff; padding: 10px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; }

.course-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
.course-card {
  background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px;
  cursor: pointer; transition: all 0.2s;
}
.course-card:hover { border-color: #3b82f6; box-shadow: 0 4px 16px rgba(59,130,246,0.1); }
.course-flag { font-size: 36px; display: block; margin-bottom: 8px; }
.course-card h3 { font-size: 18px; font-weight: 600; color: #1a1a2e; }
.course-level { font-size: 13px; color: #3b82f6; font-weight: 500; margin-bottom: 12px; }
.progress-bar { height: 6px; background: #e5e7eb; border-radius: 3px; overflow: hidden; margin-bottom: 6px; }
.progress-fill { height: 100%; background: #3b82f6; border-radius: 3px; transition: width 0.3s; }
.progress-text { font-size: 11px; color: #9ca3af; }

.loading { text-align: center; padding: 60px; color: #6b7280; }
</style>
