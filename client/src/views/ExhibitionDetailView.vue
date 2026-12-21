<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { exhibitionsApi } from '../api';
import ExhibitCard from '../components/ExhibitCard.vue';
import type { Exhibition } from '../types';

const route = useRoute();
const id = Number(route.params.id);
const exhibition = ref<Exhibition | null>(null);
const loading = ref(true);

function formatRange(s: string, e: string) {
  const fmt = (d: Date) =>
    d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  return `${fmt(new Date(s))} — ${fmt(new Date(e))}`;
}

onMounted(async () => {
  try {
    exhibition.value = await exhibitionsApi.get(id);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div v-if="loading" class="utils-center">
    <div class="spinner"></div>
  </div>

  <div v-else-if="exhibition" class="page">
    <RouterLink to="/exhibitions" class="back">← Все выставки</RouterLink>
    <header class="ex-head">
      <div class="ex-icon">🏛</div>
      <div>
        <h1 class="section-title">{{ exhibition.title }}</h1>
        <p class="section-subtitle">
          {{ formatRange(exhibition.starts_at, exhibition.ends_at) }}
        </p>
      </div>
    </header>
    <p v-if="exhibition.description" class="ex-desc card">{{ exhibition.description }}</p>

    <div class="ex-count">
      Экспонатов на выставке: <strong>{{ exhibition.exhibits?.length ?? 0 }}</strong>
    </div>

    <div v-if="exhibition.exhibits && exhibition.exhibits.length" class="grid">
      <ExhibitCard v-for="ex in exhibition.exhibits" :key="ex.id" :exhibit="ex" />
    </div>
    <div v-else class="empty-state">
      <h3>На выставке пока нет экспонатов</h3>
    </div>
  </div>
</template>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: 16px;
  color: var(--color-primary);
  font-weight: 600;
}
.ex-head {
  display: flex;
  gap: 18px;
  align-items: center;
  margin-bottom: 18px;
}
.ex-icon {
  width: 64px;
  height: 64px;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  flex-shrink: 0;
}
.ex-desc {
  padding: 16px 20px;
  margin-bottom: 20px;
}
.ex-count {
  margin-bottom: 18px;
  color: var(--color-text-muted);
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}
</style>