<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { hallsApi } from '../../api';
import { useToast } from '../../composables/useToast';
import type { Hall } from '../../types';

const toast = useToast();
const items = ref<Hall[]>([]);
const loading = ref(true);

const editingId = ref<number | null>(null);
const isCreating = ref(false);
const form = reactive({
  name: '',
  floor: null as number | null,
  description: '',
});

async function load() {
  loading.value = true;
  try {
    items.value = await hallsApi.list();
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  form.name = '';
  form.floor = null;
  form.description = '';
  isCreating.value = false;
  editingId.value = null;
}

async function save() {
  if (!form.name.trim()) {
    toast.error('Введите название зала');
    return;
  }
  try {
    if (editingId.value) {
      await hallsApi.update(editingId.value, {
        name: form.name.trim(),
        floor: form.floor ?? undefined,
        description: form.description || undefined,
      });
      toast.success('Зал обновлён.');
    } else {
      await hallsApi.create({
        name: form.name.trim(),
        floor: form.floor ?? undefined,
        description: form.description || undefined,
      });
      toast.success('Зал создан.');
    }
    resetForm();
    await load();
  } catch (e) {
    toast.error((e as Error).message);
  }
}

function startEdit(h: Hall) {
  editingId.value = h.id;
  isCreating.value = false;
  form.name = h.name;
  form.floor = h.floor;
  form.description = h.description ?? '';
}

async function remove(h: Hall) {
  if (!confirm(`Удалить зал «${h.name}»?`)) return;
  try {
    await hallsApi.remove(h.id);
    toast.success('Зал удалён.');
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
      <h2 class="block-title">Залы</h2>
      <button class="btn btn-primary" @click="resetForm(); isCreating = true">+ Зал</button>
    </div>

    <div v-if="isCreating || editingId" class="inline-form">
      <input v-model="form.name" class="input" placeholder="Название зала" />
      <input v-model.number="form.floor" class="input" type="number" placeholder="Этаж" style="max-width: 110px" />
      <div class="inline-actions">
        <button class="btn btn-primary btn-sm" @click="save">Сохранить</button>
        <button class="btn btn-ghost btn-sm" @click="resetForm">Отмена</button>
      </div>
      <textarea v-model="form.description" class="textarea" placeholder="Описание" style="width: 100%" />
    </div>

    <div v-if="loading" class="utils-center"><div class="spinner"></div></div>
    <div v-else-if="items.length" class="list">
      <div v-for="h in items" :key="h.id" class="list-item">
        <div class="li-main">
          <strong>{{ h.name }}</strong>
          <span class="li-sub">{{ h.floor ? `Этаж ${h.floor}` : '' }}{{ h.floor && h.description ? ' · ' : '' }}{{ h.description }}</span>
        </div>
        <div class="li-actions">
          <button class="btn btn-outline btn-sm" @click="startEdit(h)">Изм.</button>
          <button class="btn btn-danger btn-sm" @click="remove(h)">Уд.</button>
        </div>
      </div>
    </div>
    <div v-else class="empty-state"><h3>Залы пока не добавлены</h3></div>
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