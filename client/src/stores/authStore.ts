import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User } from '@/types';
import api from '@/services/api';

const TOKEN_KEY = 'll_token';
const USER_KEY = 'll_user';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY));
  const user = ref<User | null>(loadUser());

  const isAuthenticated = computed(() => !!token.value);

  function loadUser(): User | null {
    try {
      const stored = localStorage.getItem(USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  function saveState(): void {
    if (token.value) {
      localStorage.setItem(TOKEN_KEY, token.value);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    if (user.value) {
      localStorage.setItem(USER_KEY, JSON.stringify(user.value));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }

  async function login(username: string, password: string): Promise<void> {
    const response = await api.post('/auth/login', { username, password });
    token.value = response.data.data.token;
    user.value = response.data.data.user;
    saveState();
  }

  async function register(username: string, password: string, displayName: string): Promise<void> {
    const response = await api.post('/auth/register', { username, password, displayName });
    // Support both registration patterns (auto-login vs. separate login)
    if (response.data.data.token) {
      token.value = response.data.data.token;
      user.value = response.data.data.user;
      saveState();
    }
  }

  async function fetchMe(): Promise<void> {
    try {
      const response = await api.get('/auth/me');
      user.value = response.data.data;
      saveState();
    } catch {
      // Token invalid, logout
      logout();
    }
  }

  function logout(): void {
    token.value = null;
    user.value = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    register,
    fetchMe,
    logout,
  };
});
