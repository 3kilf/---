<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToast } from '../composables/useToast';

const auth = useAuthStore();
const toast = useToast();
const router = useRouter();
const route = useRoute();

const email = ref('');
const password = ref('');
const submitting = ref(false);
const errors = ref<{ email?: string; password?: string }>({});

function validate() {
  errors.value = {};
  let ok = true;
  if (!email.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    errors.value.email = 'Введите корректный email';
    ok = false;
  }
  if (!password.value) {
    errors.value.password = 'Введите пароль';
    ok = false;
  }
  return ok;
}

async function submit() {
  if (!validate()) return;
  submitting.value = true;
  try {
    await auth.login(email.value, password.value);
    toast.success('Добро пожаловать!');
    const redirect = (route.query.redirect as string) || '/catalog';
    router.push(redirect);
  } catch (e) {
    toast.error((e as Error).message);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card card">
      <h1 class="auth-title">Вход</h1>
      <p class="auth-subtitle">Войдите, чтобы добавлять экспонаты в избранное</p>

      <form @submit.prevent="submit">
        <div class="field">
          <label>Email</label>
          <input v-model.trim="email" class="input" type="email" placeholder="you@example.com" />
          <p v-if="errors.email" class="field-error">{{ errors.email }}</p>
        </div>
        <div class="field">
          <label>Пароль</label>
          <input v-model="password" class="input" type="password" placeholder="••••••••" />
          <p v-if="errors.password" class="field-error">{{ errors.password }}</p>
        </div>
        <button class="btn btn-primary btn-block" type="submit" :disabled="submitting">
          {{ submitting ? 'Входим…' : 'Войти' }}
        </button>
      </form>

      <p class="auth-switch">
        Нет аккаунта? <RouterLink to="/register">Зарегистрируйтесь</RouterLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px 16px;
}
.auth-card {
  width: 100%;
  max-width: 400px;
  padding: 32px;
}
.auth-title {
  margin: 0 0 4px;
  font-size: 26px;
}
.auth-subtitle {
  margin: 0 0 22px;
  color: var(--color-text-muted);
  font-size: 14px;
}
.btn-block {
  width: 100%;
  margin-top: 6px;
}
.auth-switch {
  margin: 18px 0 0;
  font-size: 14px;
  text-align: center;
}
.auth-switch a {
  color: var(--color-primary);
  font-weight: 600;
}
</style>