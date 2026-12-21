<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>

<template>
  <div>
    <section class="hero">
      <div class="hero-content">
        <h1 class="hero-title">Познакомьтесь с экспонатами наших коллекций</h1>
        <p class="hero-subtitle">
          Интерактивный каталог с поиском и фильтрами: находите картины, скульптуры и
          предметы декоративно-прикладного искусства, узнавайте об авторах и выставках.
        </p>
        <div class="hero-actions">
          <RouterLink to="/catalog" class="btn btn-primary">Открыть каталог</RouterLink>
          <RouterLink to="/exhibitions" class="btn btn-outline">Выставки</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  padding: 48px 0 56px;
}
.hero-title {
  font-size: 42px;
  line-height: 1.12;
  margin: 0 0 16px;
  font-weight: 800;
}
.hero-subtitle {
  font-size: 17px;
  color: var(--color-text-muted);
  max-width: 520px;
  margin: 0 0 26px;
}
.hero-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
@media (max-width: 800px) {
  .hero {
    padding: 24px 0 36px;
  }
  .hero-title {
    font-size: 32px;
  }
}
</style>