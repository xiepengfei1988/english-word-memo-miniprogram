<template>
  <div>
    <el-card>
      <div slot="header" class="header-row">
        <span>{{ pageTitle }}</span>
        <el-button type="primary" size="small" @click="dialogVisible = true">上传{{ pageTitle.replace("管理", "") }}</el-button>
      </div>

      <el-form :inline="true" :model="query" class="filter-form">
        <el-form-item label="文件名">
          <el-input v-model="query.keyword" placeholder="请输入文件名" clearable />
        </el-form-item>
        <el-form-item label="绑定状态">
          <el-select v-model="query.status" placeholder="全部" clearable>
            <el-option label="未绑定" value="unbound" />
            <el-option label="已绑定" value="bound" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border>
        <el-table-column :label="columnLabel" min-width="180">
          <template slot-scope="{ row }">
            <div v-if="resourceType === 'images'" class="image-preview-cell">
              <el-image
                v-if="resolveImageUrl(row.url)"
                :src="resolveImageUrl(row.url)"
                :preview-src-list="[resolveImageUrl(row.url)]"
                fit="cover"
                class="thumb-image"
              />
              <span v-else class="no-image">{{ row.name }}</span>
            </div>
            <span v-else class="audio-cell">
              {{ row.name }}
              <i class="el-icon-video-play audio-play-icon" @click.stop="playAudio(row.url)"></i>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="keyword" label="匹配关键词" min-width="140" />
        <el-table-column label="绑定状态" min-width="100">
          <template slot-scope="{ row }">
            <el-tag :type="row.status === 'bound' ? 'success' : 'info'" size="mini">
              {{ row.status === 'bound' ? '已绑定' : '未绑定' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="boundWord" label="绑定单词" min-width="140" />
        <el-table-column label="操作" width="120" fixed="right">
          <template slot-scope="{ row }">
            <el-button type="text" size="mini" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="'上传' + pageTitle.replace('管理', '')" :visible.sync="dialogVisible" width="520px" @close="resetUpload">
      <el-upload
        ref="upload"
        drag
        action="#"
        :auto-upload="false"
        :file-list="fileList"
        :accept="acceptTypes"
        :before-upload="beforeUpload"
        :on-change="handleFileChange"
        :on-remove="handleRemove"
        multiple
      >
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或点击上传</div>
        <div slot="tip" class="upload-tip">{{ uploadTip }}</div>
      </el-upload>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="uploading" @click="submitUpload">开始上传</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { fetchResourceList, uploadResources, deleteResource } from "../../api/resource";

const TYPE_MAP = {
  images: { title: "插画管理", accept: ".png,.jpg,.jpeg,.gif,.webp,.svg", tip: "仅支持 png、jpg、jpeg、gif、webp、svg 格式的插画文件", label: "插画", apiType: "image" },
  audio: { title: "单词音频", accept: ".mp3,.wav,.ogg,.m4a", tip: "仅支持 mp3、wav、ogg、m4a 格式的音频文件", label: "单词音频", apiType: "audio" },
  sentenceAudio: { title: "例句音频", accept: ".mp3,.wav,.ogg,.m4a", tip: "仅支持 mp3、wav、ogg、m4a 格式的例句音频文件，文件名需包含单词_sent", label: "例句音频", apiType: "sentence_audio" }
};

export default {
  data() {
    return {
      query: { keyword: "", status: "" },
      tableData: [],
      dialogVisible: false,
      fileList: [],
      selectedFiles: [],
      uploading: false,
      previewVisible: false,
      previewUrl: ""
    };
  },
  computed: {
    resourceType() {
      if (this.$route.path.includes("/resources/sentence-audio")) return "sentenceAudio";
      if (this.$route.path.includes("/resources/audio")) return "audio";
      return "images";
    },
    pageTitle() {
      return TYPE_MAP[this.resourceType].title;
    },
    acceptTypes() {
      return TYPE_MAP[this.resourceType].accept;
    },
    uploadTip() {
      return TYPE_MAP[this.resourceType].tip;
    },
    columnLabel() {
      return TYPE_MAP[this.resourceType].label;
    }
  },
  watch: {
    "$route.path": {
      immediate: true,
      handler() {
        this.loadData();
      }
    }
  },
  methods: {
    async loadData() {
      try {
        const params = { type: TYPE_MAP[this.resourceType].apiType };
        if (this.query.keyword) params.keyword = this.query.keyword;
        if (this.query.status) params.status = this.query.status;
        const res = await fetchResourceList(params);
        this.tableData = res.data || [];
      } catch (error) {
        this.$message.error(error?.response?.data?.message || error?.message || "加载素材列表失败");
      }
    },
    resolveImageUrl(url) {
      if (!url) return "";
      if (/^https?:\/\//i.test(url)) return url;
      const fileName = url.replace(/^\/static\//, "");
      if (!fileName) return "";
      return `http://localhost:3000/static/${fileName}`;
    },
    resolveAudioUrl(url) {
      if (!url) return "";
      if (/^https?:\/\//i.test(url)) return url;
      const fileName = url.replace(/^\/static\//, "");
      if (!fileName) return "";
      return `http://localhost:3000/static/${fileName}`;
    },
    playAudio(url) {
      const audioUrl = this.resolveAudioUrl(url);
      if (!audioUrl) {
        this.$message.warning("音频文件不存在");
        return;
      }
      const audio = new Audio(audioUrl);
      audio.play().catch((error) => {
        this.$message.error("播放失败：" + (error.message || "未知错误"));
      });
    },
    handleSearch() {
      this.loadData();
    },
    handleReset() {
      this.query = { keyword: "", status: "" };
      this.loadData();
    },
    beforeUpload() {
      return false;
    },
    handleFileChange(file, fileList) {
      this.selectedFiles = fileList.map((item) => item.raw || item);
      this.fileList = fileList;
    },
    handleRemove(file, fileList) {
      this.selectedFiles = fileList.map((item) => item.raw || item);
      this.fileList = fileList;
    },
    resetUpload() {
      this.$refs.upload && this.$refs.upload.clearFiles();
      this.fileList = [];
      this.selectedFiles = [];
    },
    async submitUpload() {
      if (!this.selectedFiles.length) {
        this.$message.warning("请先选择文件");
        return;
      }
      this.uploading = true;
      try {
        await uploadResources(this.selectedFiles);
        this.$message.success("上传成功");
        this.dialogVisible = false;
        this.resetUpload();
        this.loadData();
      } catch (error) {
        this.$message.error(error?.response?.data?.message || error?.message || "上传失败");
      } finally {
        this.uploading = false;
      }
    },
    async handleDelete(row) {
      try {
        await this.$confirm(`确认删除素材 "${row.name}" 吗？`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        });
        const res = await deleteResource(row.id);
        if (res && res.success) {
          this.$message.success("删除成功");
          this.loadData();
        } else {
          this.$message.error(res ? res.message : "删除失败");
        }
      } catch (error) {
        if (error === "cancel") return;
        this.$message.error(error?.response?.data?.message || error?.message || "删除失败");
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

.filter-form {
  margin-bottom: 16px;
}

.upload-tip {
  margin-top: 12px;
  color: #909399;
  font-size: 12px;
}

.image-preview-cell {
  display: flex;
  align-items: center;
  min-height: 60px;
}

.thumb-image {
  width: 80px;
  height: 80px;
  border-radius: 4px;
  border: 1px solid #ebeef5;
  cursor: pointer;
  object-fit: cover;
}

.no-image {
  color: #909399;
  font-size: 12px;
}

.audio-cell {
  display: flex;
  align-items: center;
  min-height: 40px;
}

.audio-play-icon {
  margin-left: 12px;
  color: #409eff;
  cursor: pointer;
  font-size: 16px;
}
</style>
