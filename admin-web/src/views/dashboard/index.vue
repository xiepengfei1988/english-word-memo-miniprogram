<template>
  <div>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card><div class="metric"><span>教材版本</span><strong>3</strong></div></el-card>
      </el-col>
      <el-col :span="8">
        <el-card><div class="metric"><span>示范单元</span><strong>3</strong></div></el-card>
      </el-col>
      <el-col :span="8">
        <el-card><div class="metric"><span>服务状态</span><strong>已初始化</strong></div></el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.metric {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
