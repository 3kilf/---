<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  page: number;
  totalPages: number;
}>();

const emit = defineEmits<{ (e: 'change', page: number): void }>();

const pages = computed<number[]>(() => {
  const current = props.page;
  const total = props.totalPages;
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const res: number[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) res.push(-1);
  for (let i = start; i <= end; i++) res.push(i);
  if (end < total - 1) res.push(-1);
  res.push(total);
  return res;
});
</script>

<template>
  <nav v-if="totalPages > 1" class="pagination">
    <button class="page-btn" :disabled="page <= 1" @click="emit('change', page - 1)">
      ‹
    </button>
    <button
      v-for="(p, i) in pages"
      :key="i"
      class="page-btn"
      :class="{ active: p === page }"
      :disabled="p === -1"
      @click="p !== -1 && emit('change', p)"
    >
      {{ p === -1 ? '…' : p }}
    </button>
    <button
      class="page-btn"
      :disabled="page >= totalPages"
      @click="emit('change', page + 1)"
    >
      ›
    </button>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  margin-top: 26px;
}
.page-btn {
  min-width: 38px;
  height: 38px;
  padding: 0 8px;
  border: 1.5px solid var(--color-border);
  background: var(--color-surface);
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
}
.page-btn:hover:not(:disabled) {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.page-btn.active {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}
.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>