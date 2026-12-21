<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToast } from '../composables/useToast';

const auth = useAuthStore();
const toast = useToast();
const router = useRouter();

const name = ref('');
const email = ref('');
const password = ref('');
const confirm = ref('');
const submitting = ref(false);
const errors = ref<{ name?: string; email?: string; password?: string; confirm?: string }>({});

function validate() {
  errors.value = {};
  let ok = true;
  if (name.value.trim().length < 2) {
    errors.value.name = 'Имя должно содержать минимум 2 символа';
    ok = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    errors.value.email = 'Введите корректный email';
    ok = false;
  }
  if (password.value.length < 6) {
    errors.value.password = 'Пароль должен содержать минимум 6 символов';
    ok = false;
  }
  if (password.value !== confirm.value) {
    errors.value.confirm = 'Пароли не совпадают';
    ok = false;
  }
  return ok;
}

async function submit() {
  if (!validate()) return;
  submitting.value = true;
  try {
    await auth.register(email.value.trim(), name.value.trim(), password.value);
    toast.success('Регистрация прошла успешно!');
    router.push('/catalog');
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
      <h1 class="auth-title">Регистрация</h1>
      <p class="auth-subtitle">Создайте аккаунт посетителя</p>

      <form @submit.prevent="submit">
        <div class="field">
          <label>Имя</label>
          <input v-model.trim="name" class="input" type="text" placeholder="Иван Иванов" />
          <p v-if="errors.name" class="field-error">{{ errors.name }}</p>
        </div>
        <div class="field">
          <label>Email</label>
          <input v-model.trim="email" class="input" type="email" placeholder="you@example.com" />
          <p v-if="errors.email" class="field-error">{{ errors.email }}</p>
        </div>
        <div class="field">
          <label>Пароль</label>
          <input v-model="password" class="input" type="password" placeholder="Минимум 6 символов" />
          <p v-if="errors.password" class="field-error">{{ errors.password }}</p>
        </div>
        <div class="field">
          <label>Повторите пароль</label>
          <input v-model="confirm" class="input" type="password" placeholder="••••••••" />
          <p v-if="errors.confirm" class="field-error">{{ errors.confirm }}</p>
        </div>
        <button class="btn btn-primary btn-block" type="submit" :disabled="submitting">
          {{ submitting ? 'Создаём…' : 'Зарегистрироваться' }}
        </button>
      </form>

      <p class="auth-switch">
        Уже есть аккаунт? <RouterLink to="/login">Войдите</RouterLink>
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
  max-width: 420px;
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