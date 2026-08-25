<template>
  <div class="app-header">
    <div class="title">英语单词记忆管理后台</div>
    <el-button type="text" @click="$store.commit('clearAuth')">退出</el-button>
  </div>
</template>

<style scoped>
.app-header {
  height: 60px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
}

.title {
  font-size: 18px;
  font-weight: 600;
}
</style>
