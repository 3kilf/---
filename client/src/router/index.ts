import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
    },
    {
      path: '/catalog',
      name: 'catalog',
      component: () => import('../views/CatalogView.vue'),
    },
    {
      path: '/exhibit/:id',
      name: 'exhibit',
      component: () => import('../views/ExhibitDetailView.vue'),
    },
    {
      path: '/favorites',
      name: 'favorites',
      component: () => import('../views/FavoritesView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/exhibitions',
      name: 'exhibitions',
      component: () => import('../views/ExhibitionsView.vue'),
    },
    {
      path: '/exhibition/:id',
      name: 'exhibition-detail',
      component: () => import('../views/ExhibitionDetailView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/RegisterView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../views/admin/AdminLayout.vue'),
      meta: { requiresAuth: true, requiresKeeper: true },
      children: [
        {
          path: '',
          name: 'admin-dashboard',
          component: () => import('../views/admin/AdminDashboard.vue'),
        },
        {
          path: 'exhibits',
          name: 'admin-exhibits',
          component: () => import('../views/admin/AdminExhibits.vue'),
        },
        {
          path: 'exhibit/new',
          name: 'admin-exhibit-new',
          component: () => import('../views/admin/AdminExhibitForm.vue'),
        },
        {
          path: 'exhibit/:id',
          name: 'admin-exhibit-edit',
          component: () => import('../views/admin/AdminExhibitForm.vue'),
        },
        {
          path: 'exhibitions',
          name: 'admin-exhibitions',
          component: () => import('../views/admin/AdminExhibitions.vue'),
        },
        {
          path: 'exhibition/new',
          name: 'admin-exhibition-new',
          component: () => import('../views/admin/AdminExhibitionForm.vue'),
        },
        {
          path: 'exhibition/:id',
          name: 'admin-exhibition-edit',
          component: () => import('../views/admin/AdminExhibitionForm.vue'),
        },
        {
          path: 'collections',
          name: 'admin-collections',
          component: () => import('../views/admin/AdminCollections.vue'),
        },
        {
          path: 'categories',
          name: 'admin-categories',
          component: () => import('../views/admin/AdminCategories.vue'),
        },
        {
          path: 'halls',
          name: 'admin-halls',
          component: () => import('../views/admin/AdminHalls.vue'),
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (auth.isAuthenticated && !auth.user) {
    await auth.fetchMe();
  }
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  if (to.meta.requiresKeeper && !auth.isKeeper) {
    return { name: 'catalog' };
  }
  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'catalog' };
  }
  return true;
});

export default router;