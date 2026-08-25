<template>
  <div class="login-page">
    <el-card class="login-card">
      <h2>后台登录占位页</h2>
      <p>当前为基础初始化工程，后续可接入真实账号体系。</p>
      <el-button type="primary" @click="handleLogin">进入后台</el-button>
    </el-card>
  </div>
</template>

<script>
export default {
  methods: {
    handleLogin() {
      this.$store.commit("setToken", "local-admin-token");
      this.$router.replace("/dashboard");
    }
  }
};
</script>

<style scoped>
.login-page {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-card {
  width: 380px;
}
</style>
