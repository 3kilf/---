<script setup lang="ts">
import { RouterLink } from 'vue-router';

const links = [
  { to: '/admin', label: 'Обзор', exact: true },
  { to: '/admin/exhibits', label: 'Экспонаты' },
  { to: '/admin/exhibitions', label: 'Выставки' },
  { to: '/admin/collections', label: 'Коллекции' },
  { to: '/admin/categories', label: 'Категории' },
  { to: '/admin/halls', label: 'Залы' },
];
</script>

<template>
  <div>
    <header class="page-head">
      <h1 class="section-title">Панель хранителя</h1>
      <p class="section-subtitle">Управление коллекциями, экспонатами и выставками музея.</p>
    </header>

    <div class="admin-nav card">
      <RouterLink
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        class="admin-link"
        :class="{ active: $route.path === l.to }"
      >
        {{ l.label }}
      </RouterLink>
    </div>

    <router-view />
  </div>
</template>

<style scoped>
.admin-nav {
  display: flex;
  gap: 4px;
  padding: 8px;
  margin-bottom: 22px;
  flex-wrap: wrap;
}
.admin-link {
  padding: 9px 16px;
  border-radius: 8px;
  font-weight: 600;
  color: var(--color-text);
  transition: background 0.15s;
}
.admin-link:hover {
  background: var(--color-bg);
}
.admin-link.active {
  background: var(--color-primary);
  color: #fff;
}
</style>