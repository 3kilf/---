<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { categoriesApi } from '../../api';
import { useToast } from '../../composables/useToast';
import type { Category } from '../../types';

const toast = useToast();
const items = ref<Category[]>([]);
const loading = ref(true);

const editingId = ref<number | null>(null);
const isCreating = ref(false);
const form = reactive({ name: '' });

async function load() {
  loading.value = true;
  try {
    items.value = await categoriesApi.list();
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  form.name = '';
  isCreating.value = false;
  editingId.value = null;
}

async function save() {
  if (!form.name.trim()) {
    toast.error('Введите название категории');
    return;
  }
  try {
    if (editingId.value) {
      await categoriesApi.update(editingId.value, { name: form.name.trim() });
      toast.success('Категория обновлена.');
    } else {
      await categoriesApi.create({ name: form.name.trim() });
      toast.success('Категория создана.');
    }
    resetForm();
    await load();
  } catch (e) {
    toast.error((e as Error).message);
  }
}

function startEdit(c: Category) {
  editingId.value = c.id;
  isCreating.value = false;
  form.name = c.name;
}

async function remove(c: Category) {
  if (!confirm(`Удалить категорию «${c.name}»?`)) return;
  try {
    await categoriesApi.remove(c.id);
    toast.success('Категория удалена.');
    await load();
  } catch (e) {
    toast.error((e as Error).message);
  }
}

onMounted(load);
</script>

<template>
  <div class="card form-card">
    <div class="table-head">
      <h2 class="block-title">Категории</h2>
      <button class="btn btn-primary" @click="resetForm(); isCreating = true">+ Категория</button>
    </div>

    <div v-if="isCreating || editingId" class="inline-form">
      <input v-model="form.name" class="input" placeholder="Название категории" />
      <div class="inline-actions">
        <button class="btn btn-primary btn-sm" @click="save">Сохранить</button>
        <button class="btn btn-ghost btn-sm" @click="resetForm">Отмена</button>
      </div>
    </div>

    <div v-if="loading" class="utils-center"><div class="spinner"></div></div>
    <div v-else-if="items.length" class="list">
      <div v-for="c in items" :key="c.id" class="list-item">
        <div class="li-main">
          <strong>{{ c.name }}</strong>
        </div>
        <div class="li-actions">
          <button class="btn btn-outline btn-sm" @click="startEdit(c)">Изм.</button>
          <button class="btn btn-danger btn-sm" @click="remove(c)">Уд.</button>
        </div>
      </div>
    </div>
    <div v-else class="empty-state"><h3>Категорий пока нет</h3></div>
  </div>
</template>

<style scoped>
.form-card {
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
.inline-form {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  padding: 14px;
  background: var(--color-bg);
  border-radius: 10px;
  margin-bottom: 16px;
}
.inline-form .input:first-child {
  flex: 1;
  min-width: 180px;
}
.inline-actions {
  display: flex;
  gap: 6px;
  margin-left: auto;
  align-self: center;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
  border: 1px solid var(--color-border);
  border-radius: 10px;
}
.li-main {
  display: flex;
  flex-direction: column;
}
.li-actions {
  display: flex;
  gap: 6px;
}
.btn-sm {
  padding: 6px 10px;
  font-size: 12.5px;
}
</style>