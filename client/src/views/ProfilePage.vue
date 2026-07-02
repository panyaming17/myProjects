<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore';

const authStore = useAuthStore();
</script>

<template>
  <div class="profile-page">
    <h1>Profile</h1>
    <div class="user-card">
      <div class="avatar">😊</div>
      <h2>{{ authStore.user?.displayName || authStore.user?.username }}</h2>
      <p>@{{ authStore.user?.username }}</p>
    </div>
    <div class="quick-links">
      <router-link to="/profile/error-book" class="link-card">❌ Error Book →</router-link>
      <router-link to="/profile/vocabulary-book" class="link-card">📖 Vocabulary Book →</router-link>
      <router-link to="/translate" class="link-card">🌐 Translate →</router-link>
    </div>
    <div class="stats">
      <div class="stat"><strong>0</strong><span>Day Streak</span></div>
      <div class="stat"><strong>0</strong><span>Lessons Done</span></div>
      <div class="stat"><strong>0 min</strong><span>Study Time</span></div>
    </div>
  </div>
</template>

<style scoped>
.profile-page { max-width: 500px; margin: 0 auto; padding: 24px; }
h1 { font-size: 22px; font-weight: 700; color: #1a1a2e; margin-bottom: 20px; }
.user-card { background: #fff; border-radius: 14px; padding: 24px; text-align: center; border: 1px solid #e5e7eb; margin-bottom: 16px; }
.avatar { font-size: 48px; margin-bottom: 8px; }
.user-card h2 { font-size: 18px; font-weight: 600; }
.user-card p { font-size: 13px; color: #6b7280; }
.quick-links { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
.link-card { display: block; padding: 16px; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; text-decoration: none; color: #1a1a2e; font-weight: 500; transition: border-color 0.15s; }
.link-card:hover { border-color: #3b82f6; }
.stats { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
.stat { background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 16px; text-align: center; }
.stat strong { display: block; font-size: 20px; color: #3b82f6; }
.stat span { font-size: 11px; color: #9ca3af; }
</style>
