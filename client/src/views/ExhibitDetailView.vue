<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { exhibitsApi, favoritesApi } from '../api';
import { useAuthStore } from '../stores/auth';
import { useToast } from '../composables/useToast';
import type { Exhibit } from '../types';

const route = useRoute();
const auth = useAuthStore();
const toast = useToast();

const id = Number(route.params.id);
const exhibit = ref<Exhibit | null>(null);
const loading = ref(true);
const isFavorite = ref(false);
const favoriteBusy = ref(false);

const statusLabel: Record<string, string> = {
  available: 'В наличии',
  exhibition: 'На выставке',
  restoration: 'На реставрации',
};

const cover = computed(() => {
  if (!exhibit.value) return null;
  const img =
    exhibit.value.images?.find((i) => i.is_main) ?? exhibit.value.images?.[0];
  return img?.file_url ?? null;
});

async function load() {
  loading.value = true;
  try {
    exhibit.value = await exhibitsApi.get(id);
    if (auth.isAuthenticated) {
      try {
        const favs = await favoritesApi.list();
        isFavorite.value = favs.some((f) => f.id === id);
      } catch {
        isFavorite.value = false;
      }
    }
  } finally {
    loading.value = false;
  }
}

async function toggleFavorite() {
  if (!auth.isAuthenticated) {
    toast.error('Войдите, чтобы добавить в избранное');
    return;
  }
  favoriteBusy.value = true;
  try {
    if (isFavorite.value) {
      await favoritesApi.remove(id);
      isFavorite.value = false;
      toast.success('Убрано из избранного');
    } else {
      await favoritesApi.add(id);
      isFavorite.value = true;
      toast.success('Добавлено в избранное');
    }
  } catch (e) {
    toast.error((e as Error).message);
  } finally {
    favoriteBusy.value = false;
  }
}

function formatDate(s: string) {
  return new Date(s).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

onMounted(load);
</script>

<template>
  <div v-if="loading" class="utils-center">
    <div class="spinner"></div>
  </div>

  <div v-else-if="exhibit" class="detail">
    <div class="detail-main card">
      <div class="detail-image">
        <img v-if="cover" :src="cover" :alt="exhibit.title" />
        <div v-else class="no-image">
          <span class="no-image-icon">🖼</span>
          <span>Изображение не загружено</span>
        </div>
      </div>
      <div class="detail-info">
        <div class="tags">
          <span v-if="exhibit.category" class="tag">{{ exhibit.category.name }}</span>
          <span v-if="exhibit.collection" class="tag">{{ exhibit.collection.name }}</span>
          <span v-if="exhibit.hall" class="tag">{{ exhibit.hall.name }}</span>
          <span class="tag status-tag">{{ statusLabel[exhibit.status] }}</span>
        </div>
        <h1 class="detail-title">{{ exhibit.title }}</h1>
        <p v-if="exhibit.author" class="detail-artist">{{ exhibit.author }}</p>
        <div class="detail-stats">
          <div class="stat">
            <span class="stat-label">Инв. №</span>
            <span class="stat-value">{{ exhibit.inventory_number }}</span>
          </div>
          <div v-if="exhibit.creation_year" class="stat">
            <span class="stat-label">Год</span>
            <span class="stat-value">{{ exhibit.creation_year }}</span>
          </div>
          <div v-if="exhibit.material" class="stat">
            <span class="stat-label">Материал</span>
            <span class="stat-value">{{ exhibit.material }}</span>
          </div>
        </div>
        <p v-if="exhibit.description" class="detail-desc">{{ exhibit.description }}</p>
        <button
          class="btn"
          :class="isFavorite ? 'btn-primary' : 'btn-outline'"
          :disabled="favoriteBusy"
          @click="toggleFavorite"
        >
          {{ isFavorite ? '✓ В избранном' : '♥ В избранное' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-main {
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 28px;
  padding: 24px;
  margin-bottom: 22px;
}
.detail-image {
  border-radius: 10px;
  overflow: hidden;
  min-height: 280px;
  background: var(--color-bg);
}
.detail-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  min-height: 320px;
}
.no-image {
  height: 100%;
  min-height: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
  gap: 10px;
}
.no-image-icon {
  font-size: 56px;
  opacity: 0.4;
}
.tags {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.tag {
  background: rgba(122, 74, 43, 0.1);
  color: var(--color-primary);
  font-size: 12.5px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 6px;
}
.status-tag {
  background: rgba(47, 125, 70, 0.14);
  color: #2f7d46;
}
.detail-title {
  font-size: 30px;
  margin: 0 0 8px;
}
.detail-artist {
  font-size: 18px;
  color: var(--color-text-muted);
  margin: 0 0 18px;
}
.detail-stats {
  display: flex;
  gap: 28px;
  padding: 14px 0;
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 16px;
}
.stat {
  display: flex;
  flex-direction: column;
}
.stat-label {
  font-size: 12px;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.stat-value {
  font-weight: 700;
  font-size: 16px;
}
.detail-desc {
  font-size: 15.5px;
}
@media (max-width: 760px) {
  .detail-main {
    grid-template-columns: 1fr;
  }
  .detail-title {
    font-size: 24px;
  }
}
</style>