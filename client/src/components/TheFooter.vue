<template>
  <footer class="footer">
    <div class="container footer-inner">
      <span>© 2026 Виртуальный музей. Курсовой проект «Разработка веб-приложений»</span>
      <span class="utils-muted">NestJS · Vue 3 · MySQL</span>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 1px solid var(--color-border);
  background: var(--color-surface);
}
.footer-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 18px;
  padding-bottom: 18px;
  font-size: 13px;
  color: var(--color-text-muted);
}
@media (max-width: 640px) {
  .footer-inner {
    flex-direction: column;
    gap: 6px;
    text-align: center;
  }
}
</style>