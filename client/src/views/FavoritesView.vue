<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { favoritesApi } from '../api';
import ExhibitCard from '../components/ExhibitCard.vue';
import type { Exhibit } from '../types';

const items = ref<Exhibit[]>([]);
const loading = ref(true);

async function load() {
  loading.value = true;
  try {
    items.value = await favoritesApi.list();
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<template>
  <div>
    <header class="page-head">
      <h1 class="section-title">Избранное</h1>
      <p class="section-subtitle">
        Экспонаты, сохранённые вами для быстрого доступа.
      </p>
    </header>

    <div v-if="loading" class="utils-center">
      <div class="spinner"></div>
    </div>

    <section v-else-if="items.length" class="grid">
      <ExhibitCard v-for="ex in items" :key="ex.id" :exhibit="ex" />
    </section>

    <div v-else class="empty-state">
      <h3>В избранном пока пусто</h3>
      <p>
        <RouterLink to="/catalog" class="link">Перейдите в каталог</RouterLink>, чтобы
        добавить понравившиеся экспонаты в избранное.
      </p>
    </div>
  </div>
</template>

<style scoped>
.page-head {
  margin-bottom: 18px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}
.link {
  color: var(--color-primary);
  font-weight: 600;
}
</style>