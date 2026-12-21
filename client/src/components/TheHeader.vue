<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router';
import { useAuthStore, roleLabel } from '../stores/auth';

const auth = useAuthStore();
const router = useRouter();

function logout() {
  auth.logout();
  router.push({ name: 'home' });
}
</script>

<template>
  <header class="header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand">
        <span class="brand-mark">М</span>
        <span class="brand-text">Виртуальный музей</span>
      </RouterLink>
      <nav class="nav">
        <RouterLink to="/catalog" class="nav-link">Каталог</RouterLink>
        <RouterLink to="/exhibitions" class="nav-link">Выставки</RouterLink>
        <RouterLink v-if="auth.isAuthenticated" to="/favorites" class="nav-link">Избранное</RouterLink>
        <RouterLink v-if="auth.isKeeper" to="/admin" class="nav-link nav-admin"
          >Панель хранителя</RouterLink
        >
      </nav>
      <div class="auth-area">
        <template v-if="auth.isAuthenticated && auth.user">
          <span class="user-chip">
            <span class="user-avatar">{{ auth.user.name.charAt(0) }}</span>
            <span class="user-info">
              <span class="user-name">{{ auth.user.name }}</span>
              <span class="user-role">{{ roleLabel(auth.user.role) }}</span>
            </span>
          </span>
          <button class="btn btn-ghost" @click="logout">Выйти</button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="btn btn-outline">Вход</RouterLink>
          <RouterLink to="/register" class="btn btn-primary">Регистрация</RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 100;
}
.header-inner {
  display: flex;
  align-items: center;
  gap: 24px;
  height: 66px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 19px;
  font-weight: 700;
}
.brand-mark {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
}
.nav {
  display: flex;
  gap: 6px;
  margin-left: 8px;
}
.nav-link {
  padding: 8px 14px;
  border-radius: 8px;
  font-weight: 500;
  color: var(--color-text);
  transition: background 0.2s;
}
.nav-link:hover {
  background: var(--color-bg);
}
.nav-link.router-link-exact-active {
  color: var(--color-primary);
  font-weight: 700;
}
.nav-admin {
  color: var(--color-accent);
}
.auth-area {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 12px;
}
.user-chip {
  display: flex;
  align-items: center;
  gap: 9px;
}
.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--color-primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}
.user-info {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}
.user-name {
  font-weight: 600;
  font-size: 13.5px;
}
.user-role {
  font-size: 11.5px;
  color: var(--color-text-muted);
}
@media (max-width: 700px) {
  .nav {
    display: none;
  }
}
</style>