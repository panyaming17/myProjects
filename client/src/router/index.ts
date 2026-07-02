import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // Public routes
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomePage.vue'),
      meta: { layout: 'default' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginPage.vue'),
      meta: { layout: 'default', guest: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterPage.vue'),
      meta: { layout: 'default', guest: true },
    },

    // Authenticated routes
    {
      path: '/select-level/:languageCode',
      name: 'selectLevel',
      component: () => import('@/views/LevelSelectPage.vue'),
      meta: { layout: 'default', requiresAuth: true },
    },
    {
      path: '/courses',
      name: 'courses',
      component: () => import('@/views/CourseListPage.vue'),
      meta: { layout: 'default', requiresAuth: true },
    },
    {
      path: '/courses/:id',
      name: 'courseDetail',
      component: () => import('@/views/CourseDetailPage.vue'),
      meta: { layout: 'default', requiresAuth: true },
    },
    {
      path: '/courses/:id/learn',
      name: 'learnNav',
      component: () => import('@/views/LearnNavigatorPage.vue'),
      meta: { layout: 'default', requiresAuth: true },
    },
    {
      path: '/courses/:id/lesson/:lessonId',
      name: 'lesson',
      component: () => import('@/views/LessonPage.vue'),
      meta: { layout: 'learning', requiresAuth: true },
    },
    {
      path: '/courses/:id/test/:testId',
      name: 'test',
      component: () => import('@/views/TestPage.vue'),
      meta: { layout: 'fullscreen', requiresAuth: true },
    },
    {
      path: '/courses/:id/test/:testId/result',
      name: 'testResult',
      component: () => import('@/views/TestResultPage.vue'),
      meta: { layout: 'default', requiresAuth: true },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfilePage.vue'),
      meta: { layout: 'default', requiresAuth: true },
    },
    {
      path: '/profile/error-book',
      name: 'errorBook',
      component: () => import('@/views/ErrorBookPage.vue'),
      meta: { layout: 'default', requiresAuth: true },
    },
    {
      path: '/profile/vocabulary-book',
      name: 'vocabBook',
      component: () => import('@/views/VocabularyBookPage.vue'),
      meta: { layout: 'default', requiresAuth: true },
    },
    {
      path: '/translate',
      name: 'translate',
      component: () => import('@/views/TranslatePage.vue'),
      meta: { layout: 'default', requiresAuth: true },
    },
  ],
});

// Navigation guard
router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } });
  } else if (to.meta.guest && authStore.isAuthenticated) {
    next({ name: 'courses' });
  } else {
    next();
  }
});

export default router;
