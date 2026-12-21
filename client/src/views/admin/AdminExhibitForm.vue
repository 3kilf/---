<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { exhibitsApi, collectionsApi, hallsApi, categoriesApi, filesApi } from '../../api';
import { useToast } from '../../composables/useToast';
import type { Category, Collection, ExhibitImage, Hall } from '../../types';

const route = useRoute();
const router = useRouter();
const toast = useToast();

const isEdit = computed(() => !!route.params.id);
const saving = ref(false);
const loading = ref(isEdit.value);
const uploading = ref(false);

const collections = ref<Collection[]>([]);
const categories = ref<Category[]>([]);
const halls = ref<Hall[]>([]);
const images = ref<ExhibitImage[]>([]);

const form = ref({
  title: '',
  inventory_number: '',
  description: '',
  author: '',
  creation_year: null as number | null,
  material: '',
  status: 'available',
  collection_id: null as number | null,
  category_id: null as number | null,
  hall_id: null as number | null,
});
const errors = ref<Record<string, string>>({});

const cover = computed(() => {
  const img = images.value.find((i) => i.is_main) ?? images.value[0];
  return img?.file_url ?? null;
});

function validate() {
  errors.value = {};
  let ok = true;
  if (!form.value.title.trim()) {
    errors.value.title = 'Название обязательно';
    ok = false;
  }
  if (!form.value.inventory_number.trim()) {
    errors.value.inventory_number = 'Инвентарный номер обязателен';
    ok = false;
  }
  if (!form.value.collection_id) {
    errors.value.collection_id = 'Выберите коллекцию';
    ok = false;
  }
  if (!form.value.category_id) {
    errors.value.category_id = 'Выберите категорию';
    ok = false;
  }
  if (!form.value.hall_id) {
    errors.value.hall_id = 'Выберите зал';
    ok = false;
  }
  if (
    form.value.creation_year &&
    (form.value.creation_year < 0 || form.value.creation_year > new Date().getFullYear() + 5)
  ) {
    errors.value.creation_year = 'Некорректный год';
    ok = false;
  }
  return ok;
}

async function load() {
  if (!isEdit.value) return;
  const id = Number(route.params.id);
  const ex = await exhibitsApi.get(id);
  form.value = {
    title: ex.title,
    inventory_number: ex.inventory_number,
    description: ex.description ?? '',
    author: ex.author ?? '',
    creation_year: ex.creation_year,
    material: ex.material ?? '',
    status: ex.status,
    collection_id: ex.collection_id,
    category_id: ex.category_id,
    hall_id: ex.hall_id,
  };
  images.value = ex.images ?? [];
}

async function submit() {
  if (!validate()) return;
  saving.value = true;
  try {
    const payload = {
      title: form.value.title.trim(),
      inventory_number: form.value.inventory_number.trim(),
      description: form.value.description || undefined,
      author: form.value.author || undefined,
      creation_year: form.value.creation_year ?? undefined,
      material: form.value.material || undefined,
      status: form.value.status,
      collection_id: form.value.collection_id ?? undefined,
      category_id: form.value.category_id ?? undefined,
      hall_id: form.value.hall_id ?? undefined,
    };
    if (isEdit.value) {
      await exhibitsApi.update(Number(route.params.id), payload);
      toast.success('Экспонат сохранён.');
    } else {
      await exhibitsApi.create(payload);
      toast.success('Экспонат создан.');
    }
    router.push('/admin/exhibits');
  } catch (e) {
    toast.error((e as Error).message);
  } finally {
    saving.value = false;
  }
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file || !isEdit.value) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    toast.error('Разрешены только изображения: JPG, PNG, WEBP');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    toast.error('Файл слишком большой (макс. 5 МБ)');
    return;
  }
  uploadImage(file);
}

async function uploadImage(file: File) {
  uploading.value = true;
  try {
    await filesApi.uploadImage(Number(route.params.id), file);
    toast.success('Изображение загружено.');
    const ex = await exhibitsApi.get(Number(route.params.id));
    images.value = ex.images ?? [];
  } catch (e) {
    toast.error((e as Error).message);
  } finally {
    uploading.value = false;
    (document.getElementById('file-input') as HTMLInputElement).value = '';
  }
}

async function removeImage(img: ExhibitImage) {
  if (!confirm('Удалить это изображение?')) return;
  try {
    await filesApi.removeImage(img.id);
    toast.success('Изображение удалено.');
    const ex = await exhibitsApi.get(Number(route.params.id));
    images.value = ex.images ?? [];
  } catch (e) {
    toast.error((e as Error).message);
  }
}

onMounted(async () => {
  const [c, cats, h] = await Promise.all([
    collectionsApi.list(),
    categoriesApi.list(),
    hallsApi.list(),
  ]);
  collections.value = c;
  categories.value = cats;
  halls.value = h;
  await load();
  loading.value = false;
});
</script>

<template>
  <div v-if="loading" class="utils-center"><div class="spinner"></div></div>
  <div v-else class="card form-card">
    <h2 class="block-title">{{ isEdit ? 'Редактирование экспоната' : 'Новый экспонат' }}</h2>
    <form @submit.prevent="submit">
      <div class="grid2">
        <div class="field">
          <label>Название *</label>
          <input v-model="form.title" class="input" type="text" />
          <p v-if="errors.title" class="field-error">{{ errors.title }}</p>
        </div>
        <div class="field">
          <label>Инвентарный номер *</label>
          <input v-model="form.inventory_number" class="input" type="text" placeholder="ИНВ-0001" />
          <p v-if="errors.inventory_number" class="field-error">{{ errors.inventory_number }}</p>
        </div>
        <div class="field">
          <label>Автор</label>
          <input v-model="form.author" class="input" type="text" placeholder="Иван Шишкин" />
        </div>
        <div class="field">
          <label>Год создания</label>
          <input v-model.number="form.creation_year" class="input" type="number" />
          <p v-if="errors.creation_year" class="field-error">{{ errors.creation_year }}</p>
        </div>
        <div class="field">
          <label>Коллекция *</label>
          <select v-model.number="form.collection_id" class="select">
            <option :value="null">— не выбрана —</option>
            <option v-for="c in collections" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
          <p v-if="errors.collection_id" class="field-error">{{ errors.collection_id }}</p>
        </div>
        <div class="field">
          <label>Категория *</label>
          <select v-model.number="form.category_id" class="select">
            <option :value="null">— не выбрана —</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
          <p v-if="errors.category_id" class="field-error">{{ errors.category_id }}</p>
        </div>
        <div class="field">
          <label>Зал *</label>
          <select v-model.number="form.hall_id" class="select">
            <option :value="null">— не выбран —</option>
            <option v-for="h in halls" :key="h.id" :value="h.id">{{ h.name }}</option>
          </select>
          <p v-if="errors.hall_id" class="field-error">{{ errors.hall_id }}</p>
        </div>
        <div class="field">
          <label>Статус</label>
          <select v-model="form.status" class="select">
            <option value="available">В наличии</option>
            <option value="exhibition">На выставке</option>
            <option value="restoration">На реставрации</option>
          </select>
        </div>
        <div class="field">
          <label>Материал</label>
          <input v-model="form.material" class="input" type="text" placeholder="Холст, масло" />
        </div>
      </div>
      <div class="field">
        <label>Описание</label>
        <textarea v-model="form.description" class="textarea" />
      </div>

      <div v-if="isEdit" class="field image-field">
        <label>Изображения</label>
        <div class="image-row">
          <div class="image-preview">
            <img v-if="cover" :src="cover" alt="Изображение экспоната" />
            <span v-else class="no-img">Нет изображения</span>
          </div>
          <div class="image-controls">
            <input id="file-input" class="input" type="file" accept="image/jpeg,image/png,image/webp" @change="onFileChange" />
            <p class="hint">JPG, PNG, WEBP. Максимум 5 МБ.</p>
            <p v-if="uploading">Загрузка…</p>
            <div v-if="images.length" class="img-list">
              <div v-for="img in images" :key="img.id" class="img-item">
                <img :src="img.file_url" alt="" />
                <span v-if="img.is_main" class="img-main">главное</span>
                <button type="button" class="btn btn-danger btn-sm" @click="removeImage(img)">Уд.</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="form-actions">
        <button type="button" class="btn btn-ghost" @click="router.push('/admin/exhibits')">Отмена</button>
        <button class="btn btn-primary" type="submit" :disabled="saving || uploading">
          {{ saving ? 'Сохранение…' : isEdit ? 'Сохранить' : 'Создать' }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.form-card {
  padding: 24px;
  max-width: 760px;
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
.image-row {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}
.image-preview {
  width: 140px;
  height: 140px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg);
  flex-shrink: 0;
}
.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.no-img {
  color: var(--color-text-muted);
  font-size: 13px;
}
.image-controls {
  flex: 1;
}
.hint {
  font-size: 12.5px;
  color: var(--color-text-muted);
  margin: 6px 0 0;
}
.img-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}
.img-item {
  position: relative;
  width: 72px;
  height: 72px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--color-border);
}
.img-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.img-main {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 10px;
  text-align: center;
  padding: 1px 0;
}
.img-item .btn {
  position: absolute;
  top: 2px;
  right: 2px;
  padding: 2px 6px;
  font-size: 11px;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}
@media (max-width: 620px) {
  .grid2 {
    grid-template-columns: 1fr;
  }
  .image-row {
    flex-direction: column;
  }
}
</style>