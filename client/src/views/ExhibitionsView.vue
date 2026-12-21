<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { exhibitionsApi } from '../api';
import type { Exhibition } from '../types';

const exhibitions = ref<Exhibition[]>([]);
const loading = ref(true);

function formatRange(s: string, e: string) {
  const start = new Date(s);
  const end = new Date(e);
  const fmt = (d: Date) =>
    d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  return `${fmt(start)} — ${fmt(end)}`;
}

onMounted(async () => {
  try {
    exhibitions.value = await exhibitionsApi.list();
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div>
    <header class="page-head">
      <h1 class="section-title">Выставки</h1>
      <p class="section-subtitle">Тематические экспозиции, собранные хранителем музея.</p>
    </header>

    <div v-if="loading" class="utils-center">
      <div class="spinner"></div>
    </div>

    <div v-else-if="exhibitions.length" class="list">
      <RouterLink
        v-for="ex in exhibitions"
        :key="ex.id"
        :to="`/exhibition/${ex.id}`"
        class="exhibition card"
      >
        <div class="ex-thumb">
          <span class="ex-icon">🏛</span>
        </div>
        <div class="ex-body">
          <div class="ex-head">
            <h3 class="ex-title">{{ ex.title }}</h3>
            <span v-if="ex.hall" class="badge">{{ ex.hall.name }}</span>
          </div>
          <p v-if="ex.description" class="ex-desc">{{ ex.description }}</p>
          <div class="ex-meta">
            <span>{{ formatRange(ex.starts_at, ex.ends_at) }}</span>
            <span class="count">{{ ex.exhibitsCount }} экспонат{{ ex.exhibitsCount === 1 ? '' : ex.exhibitsCount < 5 ? 'а' : 'ов' }}</span>
          </div>
        </div>
      </RouterLink>
    </div>

    <div v-else class="empty-state">
      <h3>Выставок пока нет</h3>
      <p>Хранитель ещё не сформировал ни одной выставки.</p>
    </div>
  </div>
</template>

<style scoped>
.page-head {
  margin-bottom: 18px;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.exhibition {
  display: flex;
  gap: 20px;
  padding: 18px;
  transition: transform 0.15s, box-shadow 0.15s;
}
.exhibition:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}
.ex-thumb {
  width: 90px;
  height: 90px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34px;
  flex-shrink: 0;
}
.ex-body {
  flex: 1;
}
.ex-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ex-title {
  margin: 0;
  font-size: 18px;
}
.badge {
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  padding: 3px 9px;
  border-radius: 12px;
  background: rgba(122, 74, 43, 0.1);
  color: var(--color-primary);
}
.ex-desc {
  margin: 6px 0;
  color: var(--color-text-muted);
  font-size: 14px;
}
.ex-meta {
  display: flex;
  gap: 18px;
  font-size: 13px;
  color: var(--color-text-muted);
}
.count {
  font-weight: 600;
  color: var(--color-text);
}
@media (max-width: 560px) {
  .exhibition {
    flex-direction: column;
    gap: 12px;
  }
}
</style>