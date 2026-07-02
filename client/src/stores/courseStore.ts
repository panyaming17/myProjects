import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { CourseSummary, CourseDetail, Lesson } from '@/types';
import api from '@/services/api';

export const useCourseStore = defineStore('course', () => {
  const courses = ref<CourseSummary[]>([]);
  const currentCourse = ref<CourseDetail | null>(null);
  const currentLesson = ref<Lesson | null>(null);
  const isLoading = ref(false);

  async function fetchCourses(): Promise<void> {
    isLoading.value = true;
    try {
      const response = await api.get('/courses');
      courses.value = response.data.data;
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchCourseDetail(id: number): Promise<void> {
    isLoading.value = true;
    try {
      const response = await api.get(`/courses/${id}`);
      currentCourse.value = response.data.data;
    } finally {
      isLoading.value = false;
    }
  }

  async function createCourse(languageId: number, level: string): Promise<CourseDetail> {
    const response = await api.post('/courses', { languageId, level });
    const course = response.data.data;
    courses.value.push({
      id: course.id,
      language: course.language,
      level: course.level,
      status: course.status,
      progress: { completedLessons: 0, totalLessons: 0, currentPhase: null },
    });
    return course;
  }

  async function fetchLesson(id: number): Promise<void> {
    const response = await api.get(`/lessons/${id}`);
    currentLesson.value = response.data.data;
  }

  async function completeLesson(id: number): Promise<void> {
    await api.post(`/lessons/${id}/complete`);
    if (currentLesson.value && currentLesson.value.id === id) {
      currentLesson.value.status = 'completed';
    }
  }

  return {
    courses,
    currentCourse,
    currentLesson,
    isLoading,
    fetchCourses,
    fetchCourseDetail,
    createCourse,
    fetchLesson,
    completeLesson,
  };
});
