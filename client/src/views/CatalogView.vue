<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { exhibitsApi, collectionsApi, hallsApi, categoriesApi } from '../api';
import ExhibitCard from '../components/ExhibitCard.vue';
import Pagination from '../components/Pagination.vue';
import type {
  Category,
  Collection,
  Exhibit,
  ExhibitStatus,
  Hall,
} from '../types';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const items = ref<Exhibit[]>([]);
const total = ref(0);
const collections = ref<Collection[]>([]);
const categories = ref<Category[]>([]);
const halls = ref<Hall[]>([]);

// фильтры, синхронизированные с query-параметрами URL
const search = ref((route.query.search as string) ?? '');
const collectionId = ref<number | undefined>(
  route.query.collectionId ? Number(route.query.collectionId) : undefined,
);
const categoryId = ref<number | undefined>(
  route.query.categoryId ? Number(route.query.categoryId) : undefined,
);
const hallId = ref<number | undefined>(
  route.query.hallId ? Number(route.query.hallId) : undefined,
);
const status = ref<ExhibitStatus | undefined>(
  (route.query.status as ExhibitStatus) || undefined,
);
const yearFrom = ref<number | undefined>(
  route.query.yearFrom ? Number(route.query.yearFrom) : undefined,
);
const yearTo = ref<number | undefined>(
  route.query.yearTo ? Number(route.query.yearTo) : undefined,
);
const sortBy = ref((route.query.sortBy as string) ?? 'id');
const sortOrder = ref<'ASC' | 'DESC'>((route.query.sortOrder as 'ASC' | 'DESC') ?? 'ASC');
const page = ref(route.query.page ? Number(route.query.page) : 1);
const limit = 12;

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / limit)));

let searchTimer: ReturnType<typeof setTimeout> | null = null;

function syncQuery() {
  const params: Record<string, string | number | undefined> = {
    search: search.value || undefined,
    collectionId: collectionId.value,
    categoryId: categoryId.value,
    hallId: hallId.value,
    status: status.value,
    yearFrom: yearFrom.value,
    yearTo: yearTo.value,
    sortBy: sortBy.value,
    sortOrder: sortOrder.value,
    page: page.value > 1 ? page.value : undefined,
  };
  // убрать пустые
  Object.keys(params).forEach((k) => {
    const v = params[k];
    if (v === undefined) delete params[k];
  });
  router.replace({ query: params });
}

async function load() {
  loading.value = true;
  try {
    const res = await exhibitsApi.list({
      search: search.value || undefined,
      collectionId: collectionId.value,
      categoryId: categoryId.value,
      hallId: hallId.value,
      status: status.value,
      yearFrom: yearFrom.value,
      yearTo: yearTo.value,
      sortBy: sortBy.value,
      sortOrder: sortOrder.value,
      page: page.value,
      limit,
    });
    items.value = res.items;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
}

function onSearchInput() {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    page.value = 1;
    syncQuery();
    load();
  }, 350);
}

function applyFilters() {
  page.value = 1;
  syncQuery();
  load();
}

function clearFilters() {
  search.value = '';
  collectionId.value = undefined;
  categoryId.value = undefined;
  hallId.value = undefined;
  status.value = undefined;
  yearFrom.value = undefined;
  yearTo.value = undefined;
  sortBy.value = 'id';
  sortOrder.value = 'ASC';
  page.value = 1;
  syncQuery();
  load();
}

function changePage(p: number) {
  page.value = p;
  syncQuery();
  load();
  window.scrollTo({ top: 0, behavior: 'smooth' });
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
});

// при изменении URL (например, назад/вперёд) подхватываем фильтры
watch(
  () => route.query,
  (q) => {
    search.value = (q.search as string) ?? '';
    collectionId.value = q.collectionId ? Number(q.collectionId) : undefined;
    categoryId.value = q.categoryId ? Number(q.categoryId) : undefined;
    hallId.value = q.hallId ? Number(q.hallId) : undefined;
    status.value = (q.status as ExhibitStatus) || undefined;
    yearFrom.value = q.yearFrom ? Number(q.yearFrom) : undefined;
    yearTo.value = q.yearTo ? Number(q.yearTo) : undefined;
    sortBy.value = (q.sortBy as string) ?? 'id';
    sortOrder.value = (q.sortOrder as 'ASC' | 'DESC') ?? 'ASC';
    page.value = q.page ? Number(q.page) : 1;
    load();
  },
);
</script>

<template>
  <div>
    <header class="page-head">
      <h1 class="section-title">Каталог экспонатов</h1>
      <p class="section-subtitle">
        Найдено: {{ total }}. Используйте фильтры, чтобы сузить поиск.
      </p>
    </header>

    <section class="filters card">
      <div class="filter-row">
        <div class="filter-search">
          <input
            v-model="search"
            class="input"
            type="text"
            placeholder="Поиск по названию, автору, материалу…"
            @input="onSearchInput"
          />
        </div>
        <div class="filter-item">
          <select v-model.number="collectionId" class="select" @change="applyFilters">
            <option :value="undefined">Все коллекции</option>
            <option v-for="c in collections" :key="c.id" :value="c.id">
              {{ c.name }}
            </option>
          </select>
        </div>
        <div class="filter-item">
          <select v-model.number="categoryId" class="select" @change="applyFilters">
            <option :value="undefined">Все категории</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div class="filter-item">
          <select v-model="status" class="select" @change="applyFilters">
            <option :value="undefined">Любой статус</option>
            <option value="available">В наличии</option>
            <option value="exhibition">На выставке</option>
            <option value="restoration">На реставрации</option>
          </select>
        </div>
        <div class="filter-item">
          <select v-model.number="hallId" class="select" @change="applyFilters">
            <option :value="undefined">Все залы</option>
            <option v-for="h in halls" :key="h.id" :value="h.id">{{ h.name }}</option>
          </select>
        </div>
        <div class="filter-item filter-year">
          <input
            v-model.number="yearFrom"
            class="input"
            type="number"
            placeholder="Год от"
            @change="applyFilters"
          />
          <span class="dash">—</span>
          <input
            v-model.number="yearTo"
            class="input"
            type="number"
            placeholder="до"
            @change="applyFilters"
          />
        </div>
        <div class="filter-item">
          <select v-model="sortBy" class="select" @change="applyFilters">
            <option value="id">По алфавиту добавления</option>
            <option value="title">По названию</option>
            <option value="creation_year">По году создания</option>
          </select>
        </div>
        <div class="filter-item">
          <select v-model="sortOrder" class="select" @change="applyFilters">
            <option value="ASC">По возрастанию</option>
            <option value="DESC">По убыванию</option>
          </select>
        </div>
        <button class="btn btn-ghost" @click="clearFilters" title="Сбросить фильтры">
          ✕ Сбросить
        </button>
      </div>
    </section>

    <div v-if="loading" class="utils-center">
      <div class="spinner"></div>
    </div>

    <section v-else-if="items.length" class="grid">
      <ExhibitCard v-for="ex in items" :key="ex.id" :exhibit="ex" />
    </section>

    <div v-else class="empty-state">
      <h3>Ничего не найдено</h3>
      <p>Попробуйте изменить параметры поиска или сбросить фильтры.</p>
    </div>

    <Pagination :page="page" :total-pages="totalPages" @change="changePage" />
  </div>
</template>

<style scoped>
.page-head {
  margin-bottom: 18px;
}
.filters {
  padding: 16px;
  margin-bottom: 24px;
}
.filter-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}
.filter-search {
  flex: 1 1 240px;
  min-width: 200px;
}
.filter-item {
  flex: 0 0 auto;
}
.filter-item .select,
.filter-item .input {
  min-width: 150px;
}
.filter-year {
  display: flex;
  align-items: center;
  gap: 6px;
}
.filter-year .input {
  width: 84px;
  min-width: 0;
}
.dash {
  color: var(--color-text-muted);
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}
@media (max-width: 640px) {
  .filter-item {
    flex: 1 1 100%;
  }
}
</style>