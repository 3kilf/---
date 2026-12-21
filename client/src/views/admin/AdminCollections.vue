<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { collectionsApi } from '../../api';
import { useToast } from '../../composables/useToast';
import type { Collection } from '../../types';

const toast = useToast();
const items = ref<Collection[]>([]);
const loading = ref(true);

const editingId = ref<number | null>(null);
const isCreating = ref(false);
const form = reactive({ name: '', description: '' });

async function load() {
  loading.value = true;
  try {
    items.value = await collectionsApi.list();
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  form.name = '';
  form.description = '';
  isCreating.value = false;
  editingId.value = null;
}

async function save() {
  if (!form.name.trim()) {
    toast.error('Введите название коллекции');
    return;
  }
  try {
    if (editingId.value) {
      await collectionsApi.update(editingId.value, {
        name: form.name.trim(),
        description: form.description || undefined,
      });
      toast.success('Коллекция обновлена.');
    } else {
      await collectionsApi.create({
        name: form.name.trim(),
        description: form.description || undefined,
      });
      toast.success('Коллекция создана.');
    }
    resetForm();
    await load();
  } catch (e) {
    toast.error((e as Error).message);
  }
}

function startEdit(c: Collection) {
  editingId.value = c.id;
  isCreating.value = false;
  form.name = c.name;
  form.description = c.description ?? '';
}

async function remove(c: Collection) {
  if (!confirm(`Удалить коллекцию «${c.name}»?`)) return;
  try {
    await collectionsApi.remove(c.id);
    toast.success('Коллекция удалена.');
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
      <h2 class="block-title">Коллекции</h2>
      <button class="btn btn-primary" @click="resetForm(); isCreating = true">+ Коллекция</button>
    </div>

    <div v-if="isCreating || editingId" class="inline-form">
      <input v-model="form.name" class="input" placeholder="Название коллекции" />
      <div class="inline-actions">
        <button class="btn btn-primary btn-sm" @click="save">Сохранить</button>
        <button class="btn btn-ghost btn-sm" @click="resetForm">Отмена</button>
      </div>
      <textarea v-model="form.description" class="textarea" placeholder="Описание" style="width: 100%" />
    </div>

    <div v-if="loading" class="utils-center"><div class="spinner"></div></div>
    <div v-else-if="items.length" class="list">
      <div v-for="c in items" :key="c.id" class="list-item">
        <div class="li-main">
          <strong>{{ c.name }}</strong>
          <span v-if="c.description" class="li-sub">{{ c.description }}</span>
        </div>
        <div class="li-actions">
          <button class="btn btn-outline btn-sm" @click="startEdit(c)">Изм.</button>
          <button class="btn btn-danger btn-sm" @click="remove(c)">Уд.</button>
        </div>
      </div>
    </div>
    <div v-else class="empty-state"><h3>Коллекций пока нет</h3></div>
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
  min-width: 200px;
}
.inline-form .textarea {
  flex-basis: 100%;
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
.li-sub {
  font-size: 12.5px;
  color: var(--color-text-muted);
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