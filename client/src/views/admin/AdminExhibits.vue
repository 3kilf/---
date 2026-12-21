<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { exhibitsApi } from '../../api';
import { useToast } from '../../composables/useToast';
import Pagination from '../../components/Pagination.vue';
import type { Exhibit } from '../../types';

const toast = useToast();
const items = ref<Exhibit[]>([]);
const total = ref(0);
const page = ref(1);
const limit = 10;
const loading = ref(true);

async function load() {
  loading.value = true;
  try {
    const res = await exhibitsApi.list({ page: page.value, limit, sortBy: 'id', sortOrder: 'ASC' });
    items.value = res.items;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
}

async function removeExhibit(ex: Exhibit) {
  if (!confirm(`Удалить экспонат «${ex.title}»?`)) return;
  try {
    await exhibitsApi.remove(ex.id);
    toast.success('Экспонат удалён.');
    if (items.value.length === 1 && page.value > 1) page.value -= 1;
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
      <h2 class="block-title">Экспонаты</h2>
      <RouterLink to="/admin/exhibit/new" class="btn btn-primary">+ Добавить</RouterLink>
    </div>

    <div v-if="loading" class="utils-center"><div class="spinner"></div></div>
    <div v-else-if="items.length" class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Название</th>
            <th>Автор</th>
            <th>Категория</th>
            <th>Коллекция</th>
            <th>Год</th>
            <th>Статус</th>
            <th style="width: 120px">Действия</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="ex in items" :key="ex.id">
            <td>{{ ex.id }}</td>
            <td>
              <RouterLink :to="`/admin/exhibit/${ex.id}`" class="cell-title">{{ ex.title }}</RouterLink>
            </td>
            <td>{{ ex.author || '—' }}</td>
            <td>{{ ex.category?.name || '—' }}</td>
            <td>{{ ex.collection?.name || '—' }}</td>
            <td>{{ ex.creation_year || '—' }}</td>
            <td>{{ ex.status }}</td>
            <td>
              <div class="row-actions">
                <RouterLink :to="`/admin/exhibit/${ex.id}`" class="btn btn-outline btn-sm">Изм.</RouterLink>
                <button class="btn btn-danger btn-sm" @click="removeExhibit(ex)">Уд.</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <Pagination
        :page="page"
        :total-pages="Math.max(1, Math.ceil(total / limit))"
        @change="(p) => { page = p; load(); }"
      />
    </div>
    <div v-else class="empty-state">
      <h3>Пока нет экспонатов</h3>
      <RouterLink to="/admin/exhibit/new" class="btn btn-primary">Добавить первый</RouterLink>
    </div>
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
  vertical-align: middle;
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