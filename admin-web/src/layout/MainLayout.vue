<template>
  <div class="layout">
    <aside class="sidebar">
      <SidebarMenu />
    </aside>
    <section class="main">
      <AppHeader />
      <div class="content">
        <router-view />
      </div>
    </section>
  </div>
</template>

<script>
import AppHeader from "../components/AppHeader.vue";
import SidebarMenu from "../components/SidebarMenu.vue";

export default {
  components: {
    AppHeader,
    SidebarMenu
  }
};
</script>

<style scoped>
.layout {
  display: flex;
  width: 100%;
  height: 100%;
}

.sidebar {
  width: 220px;
  background: #001529;
}

.main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.content {
  flex: 1;
  padding: 20px;
  overflow: auto;
}
</style>
