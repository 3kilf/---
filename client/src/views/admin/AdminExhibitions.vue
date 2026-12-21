<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { exhibitionsApi } from '../../api';
import { useToast } from '../../composables/useToast';
import type { Exhibition } from '../../types';

const toast = useToast();
const items = ref<Exhibition[]>([]);
const loading = ref(true);

function format(s: string) {
  return new Date(s).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}

async function load() {
  loading.value = true;
  try {
    items.value = await exhibitionsApi.list();
  } finally {
    loading.value = false;
  }
}

async function removeEx(ex: Exhibition) {
  if (!confirm(`Удалить выставку «${ex.title}»?`)) return;
  try {
    await exhibitionsApi.remove(ex.id);
    toast.success('Выставка удалена.');
    await load();
  } catch (e) {
    toast.error((e as Error).message);
  }
}

onMounted(load);
</script>

<template>
  <div class="card table-card">
    <div class="table-head">
      <h2 class="block-title">Выставки</h2>
      <RouterLink to="/admin/exhibition/new" class="btn btn-primary">+ Новая выставка</RouterLink>
    </div>
    <div v-if="loading" class="utils-center"><div class="spinner"></div></div>
    <div v-else-if="items.length" class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Название</th>
            <th>Период</th>
            <th>Зал</th>
            <th>Экспонатов</th>
            <th style="width: 130px">Действия</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="ex in items" :key="ex.id">
            <td>
              <RouterLink :to="`/admin/exhibition/${ex.id}`" class="cell-title">{{ ex.title }}</RouterLink>
            </td>
            <td>{{ format(ex.starts_at) }} — {{ format(ex.ends_at) }}</td>
            <td>{{ ex.hall?.name || '—' }}</td>
            <td>{{ ex.exhibitsCount }}</td>
            <td>
              <div class="row-actions">
                <RouterLink :to="`/admin/exhibition/${ex.id}`" class="btn btn-outline btn-sm">Изм.</RouterLink>
                <button class="btn btn-danger btn-sm" @click="removeEx(ex)">Уд.</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else class="empty-state"><h3>Нет выставок</h3></div>
  </div>
</template>

<style scoped>
.table-card {
  padding: 20px;
}
.table-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.block-title {
  margin: 0;
  font-size: 19px;
}
.table-wrap {
  overflow-x: auto;
}
.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
.table th {
  text-align: left;
  padding: 10px 12px;
  color: var(--color-text-muted);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 2px solid var(--color-border);
}
.table td {
  padding: 12px;
  border-bottom: 1px solid var(--color-border);
}
.cell-title {
  font-weight: 600;
  color: var(--color-primary);
}
.row-actions {
  display: flex;
  gap: 6px;
}
.btn-sm {
  padding: 6px 10px;
  font-size: 12.5px;
}
</style>