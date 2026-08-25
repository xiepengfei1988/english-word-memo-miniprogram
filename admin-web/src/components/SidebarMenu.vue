<template>
  <el-menu class="menu" :default-active="$route.path" router>
    <el-menu-item index="/dashboard">工作台</el-menu-item>
    <el-menu-item index="/books">教材单元</el-menu-item>
    <el-menu-item index="/words">单词管理</el-menu-item>
    <el-submenu index="/resources">
      <template slot="title">素材管理</template>
      <el-menu-item index="/resources/images">插画管理</el-menu-item>
      <el-menu-item index="/resources/audio">单词音频</el-menu-item>
      <el-menu-item index="/resources/sentence-audio">例句音频</el-menu-item>
    </el-submenu>
    <el-menu-item index="/users">用户看板</el-menu-item>
  </el-menu>
</template>

<style scoped>
.menu {
  min-height: 100%;
  border-right: none;
}
</style>
