import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { CourseProgress } from '@/types';
import api from '@/services/api';

const CACHE_KEY = 'll_progress_cache';

export const useProgressStore = defineStore('progress', () => {
  const cache = ref<Map<number, CourseProgress>>(new Map());
  const lastSyncTime = ref<Date | null>(null);
  const isDirty = ref(false);

  function loadCache(): void {
    try {
      const stored = localStorage.getItem(CACHE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        cache.value = new Map(Object.entries(data).map(([k, v]) => [Number(k), v as CourseProgress]));
      }
    } catch {
      // Ignore cache errors
    }
  }

  function saveCache(): void {
    try {
      const obj = Object.fromEntries(cache.value);
      localStorage.setItem(CACHE_KEY, JSON.stringify(obj));
    } catch {
      // Ignore cache errors
    }
  }

  async function syncFromServer(): Promise<void> {
    try {
      const response = await api.get('/progress');
      const courses = response.data.data.courses || [];
      for (const c of courses) {
        cache.value.set(c.courseId, c);
      }
      lastSyncTime.value = new Date();
      isDirty.value = false;
      saveCache();
    } catch {
      // Use cache as fallback
    }
  }

  function getProgress(courseId: number): CourseProgress | undefined {
    return cache.value.get(courseId);
  }

  function updateProgress(courseId: number, progress: Partial<CourseProgress>): void {
    const existing = cache.value.get(courseId) || {
      courseId,
      completedLessons: 0,
      totalLessons: 0,
      currentPhase: null,
      streakDays: 0,
      lastStudyDate: null,
    };
    cache.value.set(courseId, { ...existing, ...progress });
    isDirty.value = true;
    saveCache();
  }

  // Initialize cache on store creation
  loadCache();

  return {
    cache,
    lastSyncTime,
    isDirty,
    syncFromServer,
    getProgress,
    updateProgress,
  };
});
