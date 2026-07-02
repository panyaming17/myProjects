<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

function handleLogout(): void {
  authStore.logout();
  router.push({ name: 'login' });
}
</script>

<template>
  <div class="default-layout">
    <!-- Header -->
    <header class="layout-header">
      <div class="header-left">
        <router-link to="/" class="logo">🌐 AI Language Tutor</router-link>
      </div>
      <nav class="header-nav">
        <router-link to="/courses">My Courses</router-link>
        <router-link to="/translate">Translate</router-link>
        <router-link to="/profile">Profile</router-link>
      </nav>
      <div class="header-right">
        <template v-if="authStore.isAuthenticated">
          <span class="user-name">{{ authStore.user?.displayName || authStore.user?.username }}</span>
          <button class="btn-logout" @click="handleLogout">Logout</button>
        </template>
        <template v-else>
          <router-link to="/login" class="btn-login">Login</router-link>
          <router-link to="/register" class="btn-register">Register</router-link>
        </template>
      </div>
    </header>

    <!-- Main content -->
    <main class="layout-main">
      <slot />
    </main>

    <!-- Mobile bottom nav -->
    <nav class="mobile-nav">
      <router-link to="/courses" class="nav-item">📚 Courses</router-link>
      <router-link to="/translate" class="nav-item">🌐 Translate</router-link>
      <router-link to="/profile" class="nav-item">👤 Profile</router-link>
    </nav>
  </div>
</template>

<style scoped>
.default-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left .logo {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
  text-decoration: none;
}

.header-nav {
  display: flex;
  gap: 24px;
}

.header-nav a {
  color: #4b5563;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: color 0.2s;
}

.header-nav a:hover,
.header-nav a.router-link-active {
  color: #3b82f6;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
}

.btn-logout,
.btn-login,
.btn-register {
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  text-decoration: none;
  transition: all 0.2s;
}

.btn-logout {
  background: #fee2e2;
  color: #dc2626;
}

.btn-login {
  background: #3b82f6;
  color: #fff;
}

.btn-register {
  background: #f3f4f6;
  color: #374151;
}

.btn-logout:hover { background: #fecaca; }
.btn-login:hover { background: #2563eb; }
.btn-register:hover { background: #e5e7eb; }

.layout-main {
  flex: 1;
  padding: 24px;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
}

.mobile-nav {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  border-top: 1px solid #e5e7eb;
  padding: 8px 16px;
  justify-content: space-around;
  z-index: 100;
}

.mobile-nav .nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 11px;
  color: #6b7280;
  text-decoration: none;
  padding: 4px 8px;
}

.mobile-nav .nav-item.router-link-active {
  color: #3b82f6;
}

@media (max-width: 768px) {
  .header-nav { display: none; }
  .layout-header { padding: 0 16px; }
  .layout-main { padding: 16px; padding-bottom: 80px; }
  .mobile-nav { display: flex; }
}
</style>
