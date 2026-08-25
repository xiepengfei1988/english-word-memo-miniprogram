<template>
  <el-card>
    <div slot="header" class="header-row">
      <span>Excel单词导入</span>
      <el-button type="primary" size="small" plain @click="downloadTemplate">下载模板</el-button>
    </div>
    <el-upload
      ref="upload"
      drag
      action="#"
      :auto-upload="false"
      :limit="1"
      :file-list="fileList"
      accept=".xlsx,.xls"
      :before-upload="beforeUpload"
      :on-change="handleFileChange"
      :on-remove="handleRemove"
      :on-exceed="handleExceed"
    >
      <i class="el-icon-upload"></i>
      <div class="el-upload__text">将Excel文件拖到此处，或点击上传</div>
      <div slot="tip" class="upload-tip">支持一个Excel文件内导入多个版本、年级、学期、单元数据</div>
    </el-upload>
    <div class="action-row">
      <el-button type="primary" :loading="uploading" @click="submitImport">开始导入</el-button>
      <span class="tip-text">仅支持 `.xlsx`、`.xls` 文件，表头固定不可更改</span>
    </div>
    <el-alert
      title="Excel字段固定为 version/stage/grade/term/unit/word/meaning/phonetic/tip/sentence"
      type="info"
      show-icon
      :closable="false"
      style="margin-top: 16px"
    />
    <el-alert
      v-if="result"
      :title="`导入结果：总计 ${result.total} 行，成功 ${result.successCount} 行，失败 ${result.errorCount} 行`"
      type="success"
      show-icon
      :closable="false"
      style="margin-top: 16px"
    />
  </el-card>
</template>

<script>
import { uploadWordExcel } from "../../api/import";

export default {
  data() {
    return {
      uploading: false,
      selectedFile: null,
      fileList: [],
      result: null
    };
  },
  methods: {
    downloadTemplate() {
      window.open("/template.xlsx", "_blank");
    },
    beforeUpload(file) {
      const isExcel = /\.(xlsx|xls)$/i.test(file.name);
      if (!isExcel) {
        this.$message.error("只能上传 Excel 文件");
      }
      return false;
    },
    handleFileChange(file, fileList) {
      this.selectedFile = file.raw || null;
      this.fileList = fileList.slice(-1);
      this.result = null;
    },
    handleRemove() {
      this.selectedFile = null;
      this.fileList = [];
    },
    handleExceed() {
      this.$message.warning("一次只能选择一个Excel文件");
    },
    async submitImport() {
      if (!this.selectedFile) {
        this.$message.warning("请先选择Excel文件");
        return;
      }
      const formData = new FormData();
      formData.append("file", this.selectedFile);
      this.uploading = true;
      try {
        const response = await uploadWordExcel(formData);
        this.result = response.data;
        this.$message.success(response.message || "导入完成");
      } catch (error) {
        const message =
          error?.response?.data?.message || error?.message || "导入失败，请检查文件格式或服务状态";
        this.$message.error(message);
      } finally {
        this.uploading = false;
      }
    }
  }
};
</script>

<style scoped>
.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.upload-tip {
  margin-top: 12px;
  color: #909399;
  font-size: 12px;
}

.action-row {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.tip-text {
  color: #909399;
  font-size: 12px;
}
</style>
