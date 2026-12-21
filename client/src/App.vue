<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import TheHeader from './components/TheHeader.vue';
import TheFooter from './components/TheFooter.vue';
import ToastContainer from './components/ToastContainer.vue';

const route = useRoute();
const isAuthPage = computed(() => route.meta.guestOnly === true);
</script>

<template>
  <div class="app-shell">
    <TheHeader v-if="!isAuthPage" />
    <main class="app-main">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
    <TheFooter v-if="!isAuthPage" />
    <ToastContainer />
  </div>
</template>