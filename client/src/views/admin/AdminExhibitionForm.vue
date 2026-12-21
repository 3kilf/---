<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { exhibitionsApi, exhibitsApi, hallsApi } from '../../api';
import { useToast } from '../../composables/useToast';
import type { Exhibit, Hall } from '../../types';

const route = useRoute();
const router = useRouter();
const toast = useToast();

const isEdit = computed(() => !!route.params.id);
const saving = ref(false);
const loading = ref(isEdit.value);

const form = ref({
  title: '',
  description: '',
  hall_id: null as number | null,
  starts_at: '',
  ends_at: '',
  poster_url: '',
});
const errors = ref<Record<string, string>>({});
const halls = ref<Hall[]>([]);

const allExhibits = ref<Exhibit[]>([]);
const linkedIds = ref<number[]>([]);
const search = ref('');
const page = ref(1);
const limit = 20;

const available = computed(() =>
  allExhibits.value.filter(
    (e) => !linkedIds.value.includes(e.id) && (!search.value || e.title.toLowerCase().includes(search.value.toLowerCase())),
  ),
);
const linked = computed(() =>
  allExhibits.value.filter((e) => linkedIds.value.includes(e.id)),
);

function validate() {
  errors.value = {};
  let ok = true;
  if (!form.value.title.trim()) {
    errors.value.title = 'Название обязательно';
    ok = false;
  }
  if (!form.value.hall_id) {
    errors.value.hall_id = 'Выберите зал';
    ok = false;
  }
  if (!form.value.starts_at || !form.value.ends_at) {
    errors.value.dates = 'Укажите даты начала и окончания';
    ok = false;
  } else if (new Date(form.value.ends_at) <= new Date(form.value.starts_at)) {
    errors.value.dates = 'Дата окончания должна быть позже даты начала';
    ok = false;
  }
  return ok;
}

function toLocalInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function load() {
  const [resList, hallsList] = await Promise.all([exhibitsApi.all(), hallsApi.list()]);
  allExhibits.value = resList.items;
  halls.value = hallsList;
  if (isEdit.value) {
    const id = Number(route.params.id);
    const ex = await exhibitionsApi.get(id);
    form.value = {
      title: ex.title,
      description: ex.description ?? '',
      hall_id: ex.hall_id,
      starts_at: toLocalInput(new Date(ex.starts_at)),
      ends_at: toLocalInput(new Date(ex.ends_at)),
      poster_url: ex.poster_url ?? '',
    };
    linkedIds.value = (ex.exhibits ?? []).map((e) => e.id);
  }
  loading.value = false;
}

function addExhibit(e: Exhibit) {
  if (!linkedIds.value.includes(e.id)) linkedIds.value.push(e.id);
}
function removeLinked(e: Exhibit) {
  linkedIds.value = linkedIds.value.filter((id) => id !== e.id);
}

async function submit() {
  if (!validate()) return;
  saving.value = true;
  try {
    const payload = {
      title: form.value.title.trim(),
      description: form.value.description || undefined,
      hall_id: form.value.hall_id ?? undefined,
      starts_at: form.value.starts_at,
      ends_at: form.value.ends_at,
      poster_url: form.value.poster_url || undefined,
      exhibitIds: linkedIds.value,
    };
    if (isEdit.value) {
      const id = Number(route.params.id);
      await exhibitionsApi.update(id, payload);
      toast.success('Выставка сохранена.');
    } else {
      await exhibitionsApi.create(payload);
      toast.success('Выставка создана.');
    }
    router.push('/admin/exhibitions');
  } catch (e) {
    toast.error((e as Error).message);
  } finally {
    saving.value = false;
  }
}

onMounted(load);
</script>

<template>
  <div v-if="loading" class="utils-center"><div class="spinner"></div></div>
  <div v-else class="card form-card">
    <h2 class="block-title">{{ isEdit ? 'Редактирование выставки' : 'Новая выставка' }}</h2>
    <form @submit.prevent="submit">
      <div class="field">
        <label>Название *</label>
        <input v-model="form.title" class="input" type="text" />
        <p v-if="errors.title" class="field-error">{{ errors.title }}</p>
      </div>
      <div class="field">
        <label>Описание</label>
        <textarea v-model="form.description" class="textarea" />
      </div>
      <div class="grid2">
        <div class="field">
          <label>Зал *</label>
          <select v-model.number="form.hall_id" class="select">
            <option :value="null">— не выбран —</option>
            <option v-for="h in halls" :key="h.id" :value="h.id">{{ h.name }}</option>
          </select>
          <p v-if="errors.hall_id" class="field-error">{{ errors.hall_id }}</p>
        </div>
        <div class="field">
          <label>Постер</label>
          <input v-model="form.poster_url" class="input" type="text" placeholder="/uploads/poster.jpg" />
        </div>
        <div class="field">
          <label>Начало</label>
          <input v-model="form.starts_at" class="input" type="datetime-local" />
        </div>
        <div class="field">
          <label>Окончание</label>
          <input v-model="form.ends_at" class="input" type="datetime-local" />
        </div>
      </div>
      <p v-if="errors.dates" class="field-error">{{ errors.dates }}</p>

      <div class="field">
        <label>Экспонаты на выставке</label>
        <div class="picker">
          <div class="picker-add">
            <input v-model="search" class="input" type="text" placeholder="Поиск экспоната…" />
            <div class="available-list">
              <div v-for="e in available" :key="e.id" class="pick-item" @click="addExhibit(e)">
                <span class="pick-title">{{ e.title }}</span>
                <span class="pick-sub">{{ e.author || '—' }}</span>
                <button type="button" class="add-btn">+</button>
              </div>
              <div v-if="!available.length" class="utils-muted pick-empty">
                Нет подходящих экспонатов
              </div>
            </div>
          </div>
          <div class="picker-selected">
            <div v-for="e in linked" :key="e.id" class="pick-item selected">
              <span class="pick-title">{{ e.title }}</span>
              <button type="button" class="remove-btn" @click="removeLinked(e)">✕</button>
            </div>
            <div v-if="!linked.length" class="utils-muted pick-empty">Экспонаты не выбраны</div>
          </div>
        </div>
      </div>

      <div class="form-actions">
        <button type="button" class="btn btn-ghost" @click="router.push('/admin/exhibitions')">Отмена</button>
        <button class="btn btn-primary" type="submit" :disabled="saving">
          {{ saving ? 'Сохранение…' : isEdit ? 'Сохранить' : 'Создать' }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.form-card {
  padding: 24px;
  max-width: 780px;
}
.block-title {
  margin: 0 0 18px;
  font-size: 20px;
}
.grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 16px;
}
.picker {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.picker-add,
.picker-selected {
  border: 1.5px solid var(--color-border);
  border-radius: 10px;
  padding: 10px;
  min-height: 160px;
  max-height: 260px;
  overflow-y: auto;
}
.available-list {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.pick-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--color-bg);
  cursor: pointer;
  transition: background 0.15s;
}
.pick-item:hover {
  background: rgba(201, 162, 39, 0.15);
}
.pick-title {
  font-weight: 600;
  font-size: 13.5px;
  flex: 1;
}
.pick-sub {
  font-size: 12px;
  color: var(--color-text-muted);
}
.add-btn,
.remove-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.add-btn {
  background: var(--color-success);
  color: #fff;
}
.remove-btn {
  background: #fdecea;
  color: var(--color-danger);
}
.pick-empty {
  padding: 12px;
  font-size: 13px;
  text-align: center;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}
@media (max-width: 620px) {
  .grid2,
  .picker {
    grid-template-columns: 1fr;
  }
}
</style>