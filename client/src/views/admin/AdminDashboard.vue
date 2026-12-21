<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { exhibitsApi, collectionsApi, hallsApi, exhibitionsApi } from '../../api';

const stats = ref({ exhibits: 0, collections: 0, halls: 0, exhibitions: 0 });

onMounted(async () => {
  const [ex, col, h, exb] = await Promise.all([
    exhibitsApi.list({ limit: 1 }),
    collectionsApi.list(),
    hallsApi.list(),
    exhibitionsApi.list(),
  ]);
  stats.value = {
    exhibits: ex.total,
    collections: col.length,
    halls: h.length,
    exhibitions: exb.length,
  };
});
</script>

<template>
  <div class="stats-grid">
    <div class="stat-card card">
      <span class="stat-num">{{ stats.exhibits }}</span>
      <span class="stat-label">Экспонатов</span>
      <RouterLink to="/admin/exhibits">Управлять →</RouterLink>
    </div>
    <div class="stat-card card">
      <span class="stat-num">{{ stats.collections }}</span>
      <span class="stat-label">Коллекций</span>
      <RouterLink to="/admin/collections">Управлять →</RouterLink>
    </div>
    <div class="stat-card card">
      <span class="stat-num">{{ stats.halls }}</span>
      <span class="stat-label">Залы</span>
      <RouterLink to="/admin/halls">Управлять →</RouterLink>
    </div>
    <div class="stat-card card">
      <span class="stat-num">{{ stats.exhibitions }}</span>
      <span class="stat-label">Выставок</span>
      <RouterLink to="/admin/exhibitions">Управлять →</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 18px;
}
.stat-card {
  padding: 22px;
  display: flex;
  flex-direction: column;
}
.stat-num {
  font-size: 40px;
  font-weight: 800;
  color: var(--color-primary);
}
.stat-label {
  font-size: 14px;
  color: var(--color-text-muted);
  margin-bottom: 10px;
}
.stat-card a {
  color: var(--color-primary);
  font-weight: 600;
  font-size: 13.5px;
}
</style>