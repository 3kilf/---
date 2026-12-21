<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import type { Exhibit, ExhibitStatus } from '../types';

const props = defineProps<{ exhibit: Exhibit }>();

const placeholderState = computed(() => {
  const n = Math.abs(props.exhibit.id) % 5;
  return n;
});

const cover = computed(() => {
  const img = props.exhibit.images?.find((i) => i.is_main) ?? props.exhibit.images?.[0];
  return img?.file_url ?? null;
});

const statusLabel: Record<ExhibitStatus, string> = {
  available: 'В наличии',
  exhibition: 'На выставке',
  restoration: 'На реставрации',
};
</script>

<template>
  <RouterLink :to="`/exhibit/${exhibit.id}`" class="exhibit-card card">
    <div class="thumb" :class="`thumb-${placeholderState}`">
      <img v-if="cover" :src="cover" :alt="exhibit.title" loading="lazy" />
      <span v-else class="thumb-icon">🖼</span>
    </div>
    <div class="body">
      <div class="badges">
        <span v-if="exhibit.category" class="badge">{{ exhibit.category.name }}</span>
        <span class="status" :class="`status-${exhibit.status}`">{{ statusLabel[exhibit.status] }}</span>
      </div>
      <h3 class="title">{{ exhibit.title }}</h3>
      <p v-if="exhibit.author" class="artist">{{ exhibit.author }}</p>
      <div class="meta">
        <span v-if="exhibit.creation_year" class="year">{{ exhibit.creation_year }}</span>
        <span v-if="exhibit.hall" class="hall">{{ exhibit.hall.name }}</span>
      </div>
    </div>
  </RouterLink>
</template>

<style scoped>
.exhibit-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: transform 0.18s, box-shadow 0.18s;
}
.exhibit-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}
.thumb {
  height: 190px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.thumb-icon {
  font-size: 52px;
  opacity: 0.4;
}
.thumb-0 { background: linear-gradient(135deg, #eaddc9, #d9bfa0); }
.thumb-1 { background: linear-gradient(135deg, #cfe0d6, #a9c4b4); }
.thumb-2 { background: linear-gradient(135deg, #ead8d2, #d4b0a4); }
.thumb-3 { background: linear-gradient(135deg, #d7dce8, #aeb8cf); }
.thumb-4 { background: linear-gradient(135deg, #e6e0d2, #c9bd9e); }
.body {
  padding: 14px 16px 18px;
  flex: 1;
  display: flex;
  flex-direction: column;
}
.badges {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.badge {
  align-self: flex-start;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-primary);
  background: rgba(122, 74, 43, 0.1);
  border-radius: 6px;
  padding: 3px 8px;
}
.status {
  align-self: flex-start;
  font-size: 11px;
  font-weight: 600;
  border-radius: 6px;
  padding: 3px 8px;
}
.status-available { color: #2f7d46; background: rgba(47, 125, 70, 0.12); }
.status-exhibition { color: #2f5d9e; background: rgba(47, 93, 158, 0.12); }
.status-restoration { color: #a05a1f; background: rgba(160, 90, 31, 0.12); }
.title {
  margin: 0 0 4px;
  font-size: 16.5px;
  line-height: 1.3;
}
.artist {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 13.5px;
}
.meta {
  margin-top: auto;
  padding-top: 10px;
  display: flex;
  gap: 8px;
  font-size: 12.5px;
  color: var(--color-text-muted);
}
.year {
  font-weight: 700;
  color: var(--color-text);
}
</style>