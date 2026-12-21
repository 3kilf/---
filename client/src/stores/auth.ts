import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '../api';
import type { Role, User } from '../types';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'));
  const user = ref<User | null>(null);

  const isAuthenticated = computed(() => !!token.value);
  const isKeeper = computed(() => user.value?.role === 'keeper');

  function setSession(accessToken: string, userData: User) {
    token.value = accessToken;
    user.value = userData;
    localStorage.setItem('token', accessToken);
  }

  async function login(email: string, password: string) {
    const res = await authApi.login({ email, password });
    setSession(res.accessToken, res.user);
    return res.user;
  }

  async function register(email: string, name: string, password: string) {
    const res = await authApi.register({ email, name, password });
    setSession(res.accessToken, res.user);
    return res.user;
  }

  async function fetchMe() {
    if (!token.value) return null;
    try {
      user.value = await authApi.me();
      return user.value;
    } catch {
      logout();
      return null;
    }
  }

  function logout() {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
  }

  return {
    token,
    user,
    isAuthenticated,
    isKeeper,
    login,
    register,
    fetchMe,
    logout,
  };
});

export function roleLabel(role: Role): string {
  return role === 'keeper' ? 'Хранитель' : 'Посетитель';
}