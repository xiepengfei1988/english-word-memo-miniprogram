import Vue from "vue";
import Router from "vue-router";
import MainLayout from "../layout/MainLayout.vue";

Vue.use(Router);

const router = new Router({
  mode: "hash",
  routes: [
    {
      path: "/login",
      component: () => import("../views/login/index.vue")
    },
    {
      path: "/",
      component: MainLayout,
      redirect: "/dashboard",
      children: [
        { path: "dashboard", component: () => import("../views/dashboard/index.vue") },
        { path: "books", component: () => import("../views/books/index.vue") },
        { path: "words", component: () => import("../views/words/index.vue") },
        { path: "imports", component: () => import("../views/imports/index.vue") },
        { path: "resources/images", component: () => import("../views/resources/index.vue") },
        { path: "resources/audio", component: () => import("../views/resources/index.vue") },
        { path: "resources/sentence-audio", component: () => import("../views/resources/index.vue") },
        { path: "users", component: () => import("../views/users/index.vue") }
      ]
    }
  ]
});

export default router;
