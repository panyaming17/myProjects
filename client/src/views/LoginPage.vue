<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const username = ref('');
const password = ref('');
const isLoading = ref(false);
const errorMsg = ref('');

async function handleLogin(): Promise<void> {
  if (!username.value || !password.value) {
    errorMsg.value = 'Please enter username and password';
    return;
  }
  isLoading.value = true;
  errorMsg.value = '';
  try {
    await authStore.login(username.value, password.value);
    const redirect = (route.query.redirect as string) || '/courses';
    router.push(redirect);
  } catch (err: any) {
    errorMsg.value = err.response?.data?.error?.message || 'Login failed';
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1 class="auth-title">Login</h1>
      <p class="auth-subtitle">Welcome back! Continue your learning journey.</p>

      <div v-if="errorMsg" class="error-msg">{{ errorMsg }}</div>

      <form @submit.prevent="handleLogin" class="auth-form">
        <div class="form-group">
          <label for="username">Username</label>
          <input id="username" v-model="username" type="text" placeholder="Enter your username" />
        </div>
        <div class="form-group">
          <label for="password">Password</label>
          <input id="password" v-model="password" type="password" placeholder="Enter your password" />
        </div>
        <button type="submit" class="btn-submit" :disabled="isLoading">
          {{ isLoading ? 'Logging in...' : 'Login' }}
        </button>
      </form>

      <p class="auth-footer">
        Don't have an account? <router-link to="/register">Register</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 140px);
}

.auth-card {
  background: #fff;
  border-radius: 16px;
  padding: 40px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.08);
}

.auth-title { font-size: 26px; font-weight: 700; color: #1a1a2e; text-align: center; margin-bottom: 8px; }
.auth-subtitle { font-size: 14px; color: #6b7280; text-align: center; margin-bottom: 24px; }

.error-msg {
  background: #fef2f2;
  color: #dc2626;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 13px;
  margin-bottom: 16px;
}

.auth-form { display: flex; flex-direction: column; gap: 16px; }

.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group label { font-size: 13px; font-weight: 600; color: #374151; }
.form-group input {
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s;
}
.form-group input:focus { outline: none; border-color: #3b82f6; }

.btn-submit {
  padding: 12px;
  background: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 8px;
  transition: background 0.2s;
}
.btn-submit:hover { background: #2563eb; }
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

.auth-footer { text-align: center; font-size: 13px; color: #6b7280; margin-top: 20px; }
.auth-footer a { color: #3b82f6; text-decoration: none; font-weight: 600; }
</style>
