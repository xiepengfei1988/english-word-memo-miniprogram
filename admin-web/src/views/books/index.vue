<template>
  <el-card>
    <div slot="header" class="header-row">
      <span>教材与单元管理</span>
      <el-button type="primary" size="small" @click="openCreateDialog">新增教材单元</el-button>
    </div>
    <el-table :data="pagedRows" border v-loading="loading" class="book-table">
      <el-table-column prop="version" label="版本" min-width="120" />
      <el-table-column prop="stage" label="学段" min-width="100" />
      <el-table-column prop="grade" label="年级" min-width="80" />
      <el-table-column prop="term" label="学期" min-width="100" />
      <el-table-column label="单元" min-width="260">
        <template slot-scope="{ row }">
          <div class="unit-tag-list">
            <el-tag
              v-for="(unit, index) in row.unitList"
              :key="unit"
              size="mini"
              class="unit-tag"
              draggable
              @dragstart.native="handleDragStart($event, row, index)"
              @dragover.native.prevent="handleDragOver($event)"
              @drop.native.prevent="handleDrop($event, row, index)"
              @dragenter.native.prevent
            >
              {{ unit }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="140" fixed="right">
        <template slot-scope="{ row, $index }">
          <el-button type="text" size="mini" @click="openEditDialog(row, $index)">编辑</el-button>
          <el-button type="text" size="mini" style="color:#F56C6C" @click="handleDelete(row, $index)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrapper">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :current-page.sync="pagination.page"
        :page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50]"
        :total="pagination.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <el-dialog
      :title="dialogMode === 'create' ? '新增教材单元' : '编辑教材单元'"
      :visible.sync="dialogVisible"
      width="560px"
      @close="resetForm"
    >
      <el-form ref="bookForm" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="版本" prop="version">
          <el-select v-model="form.version" placeholder="请选择教材版本" style="width: 100%">
            <el-option
              v-for="item in versionOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="学段" prop="stage">
          <el-select v-model="form.stage" placeholder="请选择学段" style="width: 100%">
            <el-option
              v-for="item in stageOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="年级" prop="grade">
          <el-input-number v-model="form.grade" :min="1" :max="9" style="width: 100%" />
        </el-form-item>
        <el-form-item label="学期" prop="term">
          <el-select v-model="form.term" placeholder="请选择学期" style="width: 100%">
            <el-option
              v-for="item in termOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="教材封面" prop="cover">
          <el-upload
            class="cover-uploader"
            name="files"
            :action="uploadAction"
            :headers="uploadHeaders"
            :show-file-list="false"
            :before-upload="beforeCoverUpload"
            :on-success="handleCoverSuccess"
            :on-error="handleCoverError"
            accept="image/*"
          >
            <img v-if="form.cover" :src="resolveCoverUrl(form.cover)" class="cover-preview" />
            <div v-else class="cover-placeholder">
              <i class="el-icon-plus cover-plus"></i>
              <span>点击上传封面</span>
            </div>
          </el-upload>
          <div class="cover-tip">支持 jpg、png 格式，建议尺寸 400×300</div>
        </el-form-item>
        <el-form-item label="单元" prop="units">
          <el-input
            v-model="form.units"
            type="textarea"
            :rows="4"
            placeholder="请输入单元名称，多个单元用逗号分隔，例如：Unit1,Unit2,Unit3"
          />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">保存</el-button>
      </div>
    </el-dialog>
  </el-card>
</template>

<script>
import { fetchBookList, createBook, updateBook, deleteBook, sortBooks } from "../../api/book";
import { envConfig } from "../../config/env";

const createDefaultForm = () => ({
  version: "",
  stage: "",
  grade: 1,
  term: "",
  units: "",
  cover: ""
});

function normalizeUnits(unitsText) {
  return unitsText
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default {
  data() {
    return {
      loading: false,
      submitting: false,
      dialogVisible: false,
      dialogMode: "create",
      editingId: null,
      versionOptions: ["人教PEP", "外研版", "译林版"],
      stageOptions: ["小学", "初中"],
      termOptions: ["上册", "下册"],
      form: createDefaultForm(),
      dragState: { row: null, fromIndex: null },
      rowDragState: { fromIndex: null },
      sorting: false,
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      rules: {
        version: [{ required: true, message: "请选择教材版本", trigger: "change" }],
        stage: [{ required: true, message: "请选择学段", trigger: "change" }],
        grade: [{ required: true, message: "请输入年级", trigger: "change" }],
        term: [{ required: true, message: "请选择学期", trigger: "change" }],
        units: [{ required: true, message: "请输入单元名称", trigger: "blur" }],
        cover: [{ required: true, message: "请上传教材封面", trigger: "change" }]
      },
      rows: [],
      uploadAction: `${envConfig.apiBaseUrl}/resources/upload`,
      uploadHeaders: {}
    };
  },
  computed: {
    pagedRows() {
      const { page, pageSize } = this.pagination;
      const start = (page - 1) * pageSize;
      return this.rows.slice(start, start + pageSize);
    }
  },
  mounted() {
    this.loadList();
    this.$nextTick(() => {
      this.bindRowDragEvents();
    });
  },
  updated() {
    this.$nextTick(() => {
      this.bindRowDragEvents();
    });
  },
  methods: {
    bindRowDragEvents() {
      const tbody = this.$el.querySelector(".book-table .el-table__body-wrapper tbody");
      if (!tbody) return;
      Array.from(tbody.children).forEach((tr) => {
        tr.setAttribute("draggable", "true");
      });
      if (tbody.dataset.dragBound) return;
      tbody.dataset.dragBound = "true";
      tbody.addEventListener("dragstart", this.onRowDragStart);
      tbody.addEventListener("dragover", this.onRowDragOver);
      tbody.addEventListener("drop", this.onRowDrop);
      tbody.addEventListener("dragend", this.onRowDragEnd);
    },
    onRowDragStart(event) {
      const tr = event.target.closest("tr");
      if (!tr) return;
      const localIndex = Array.from(tr.parentNode.children).indexOf(tr);
      const fromIndex = (this.pagination.page - 1) * this.pagination.pageSize + localIndex;
      this.rowDragState = { fromIndex };
      event.dataTransfer.effectAllowed = "move";
      tr.classList.add("row-dragging");
    },
    onRowDragOver(event) {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    },
    async onRowDrop(event) {
      event.preventDefault();
      if (this.sorting) return;
      const tr = event.target.closest("tr");
      if (!tr) return;
      const localToIndex = Array.from(tr.parentNode.children).indexOf(tr);
      const toIndex = (this.pagination.page - 1) * this.pagination.pageSize + localToIndex;
      const { fromIndex } = this.rowDragState;
      document.querySelectorAll(".book-table tr.row-dragging").forEach((el) => el.classList.remove("row-dragging"));
      this.rowDragState = { fromIndex: null };
      if (fromIndex === null || fromIndex === toIndex) return;

      const newRows = [...this.rows];
      const [moved] = newRows.splice(fromIndex, 1);
      newRows.splice(toIndex, 0, moved);

      const ids = newRows.map((r) => r.id);
      this.sorting = true;
      try {
        const res = await sortBooks(ids);
        if (res && res.success) {
          this.$message.success("排序已保存");
          await this.loadList();
        } else {
          this.$message.error(res ? res.message : "保存排序失败");
        }
      } catch (error) {
        this.$message.error(error.response ? error.response.data.message : "保存排序失败");
      } finally {
        this.sorting = false;
      }
    },
    onRowDragEnd() {
      document.querySelectorAll(".book-table tr.row-dragging").forEach((el) => el.classList.remove("row-dragging"));
      this.rowDragState = { fromIndex: null };
    },
    async handleDragStart(event, row, index) {
      this.dragState = { row, fromIndex: index };
      event.dataTransfer.effectAllowed = "move";
      event.target.classList.add("dragging");
    },
    handleDragOver(event) {
      event.dataTransfer.dropEffect = "move";
    },
    async handleDrop(event, row, toIndex) {
      const dragTag = document.querySelector(".unit-tag.dragging");
      if (dragTag) {
        dragTag.classList.remove("dragging");
      }
      const { row: fromRow, fromIndex } = this.dragState;
      this.dragState = { row: null, fromIndex: null };
      if (!fromRow || fromRow.id !== row.id || fromIndex === toIndex) {
        return;
      }
      const newUnits = [...row.unitList];
      const [moved] = newUnits.splice(fromIndex, 1);
      newUnits.splice(toIndex, 0, moved);
      try {
        const res = await updateBook(row.id, {
          version: row.version,
          stage: row.stage,
          grade: row.grade,
          term: row.term,
          units: newUnits
        });
        if (res && res.success) {
          this.$message.success("单元排序已保存");
          await this.loadList();
        } else {
          this.$message.error(res ? res.message : "保存排序失败");
        }
      } catch (error) {
        this.$message.error(error.response ? error.response.data.message : "保存排序失败");
      }
    },
    async loadList() {
      this.loading = true;
      try {
        const res = await fetchBookList();
        if (res && res.success) {
          this.rows = (res.data || []).map((item) => ({
            ...item,
            unitList: item.units || []
          }));
          this.pagination.total = this.rows.length;
        } else {
          this.$message.error(res ? res.message : "获取数据失败");
        }
      } catch (error) {
        this.$message.error(error.response ? error.response.data.message : "获取数据失败");
      } finally {
        this.loading = false;
      }
    },
    handleSizeChange(pageSize) {
      this.pagination.pageSize = pageSize;
      this.pagination.page = 1;
    },
    handleCurrentChange(page) {
      this.pagination.page = page;
    },
    openCreateDialog() {
      this.dialogMode = "create";
      this.editingId = null;
      this.form = createDefaultForm();
      this.dialogVisible = true;
      this.$nextTick(() => {
        this.$refs.bookForm && this.$refs.bookForm.clearValidate();
      });
    },
    openEditDialog(row) {
      this.dialogMode = "edit";
      this.editingId = row.id;
      this.form = {
        version: row.version,
        stage: row.stage,
        grade: row.grade,
        term: row.term,
        units: (row.unitList || []).join(","),
        cover: row.cover || ""
      };
      this.dialogVisible = true;
      this.$nextTick(() => {
        this.$refs.bookForm && this.$refs.bookForm.clearValidate();
      });
    },
    submitForm() {
      this.$refs.bookForm.validate(async (valid) => {
        if (!valid) {
          return;
        }
        const unitList = normalizeUnits(this.form.units);
        if (!unitList.length) {
          this.$message.warning("请至少填写一个单元");
          return;
        }
        const payload = {
          version: this.form.version,
          stage: this.form.stage,
          grade: this.form.grade,
          term: this.form.term,
          units: unitList,
          cover: this.form.cover
        };
        this.submitting = true;
        try {
          let res;
          if (this.dialogMode === "create") {
            res = await createBook(payload);
          } else {
            res = await updateBook(this.editingId, payload);
          }
          if (res && res.success) {
            this.$message.success(this.dialogMode === "create" ? "教材单元已新增" : "教材单元已更新");
            this.dialogVisible = false;
            this.resetForm();
            await this.loadList();
          } else {
            this.$message.error(res ? res.message : "保存失败");
          }
        } catch (error) {
          this.$message.error(error.response ? error.response.data.message : "保存失败");
        } finally {
          this.submitting = false;
        }
      });
    },
    handleDelete(row) {
      this.$confirm("确认删除该教材单元？", "提示", { type: "warning" })
        .then(async () => {
          try {
            const res = await deleteBook(row.id);
            if (res && res.success) {
              this.$message.success("删除成功");
              await this.loadList();
            } else {
              this.$message.error(res ? res.message : "删除失败");
            }
          } catch (error) {
            this.$message.error(error.response ? error.response.data.message : "删除失败");
          }
        })
        .catch(() => {});
    },
    resolveCoverUrl(url) {
      if (!url) return "";
      if (/^https?:\/\//i.test(url)) return url;
      const fileName = url.replace(/^\/static\//, "");
      if (!fileName) return "";
      return `http://localhost:3000/static/${fileName}`;
    },
    beforeCoverUpload(file) {
      const isImage = file.type.startsWith("image/");
      if (!isImage) {
        this.$message.error("只能上传图片文件");
        return false;
      }
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!isLt2M) {
        this.$message.error("图片大小不能超过 2MB");
        return false;
      }
      return true;
    },
    handleCoverSuccess(response) {
      if (response && response.success && response.data && response.data.length) {
        const file = response.data[0];
        this.form.cover = file.url || file.staticUrl || "";
        this.$refs.bookForm && this.$refs.bookForm.validateField("cover");
      } else {
        this.$message.error("上传失败");
      }
    },
    handleCoverError() {
      this.$message.error("封面上传失败");
    },
    resetForm() {
      this.form = createDefaultForm();
      this.editingId = null;
      this.$nextTick(() => {
        this.$refs.bookForm && this.$refs.bookForm.resetFields();
      });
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

.unit-tag {
  margin-right: 8px;
  margin-bottom: 8px;
  cursor: move;
  user-select: none;
  transition: opacity 0.2s, transform 0.2s;
}

.unit-tag.dragging {
  opacity: 0.5;
  transform: scale(1.05);
}

.unit-tag-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  min-height: 28px;
}

.book-table .el-table__row {
  cursor: move;
}

.book-table .el-table__row.row-dragging {
  opacity: 0.5;
  background-color: #f5f7fa;
}

.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.cover-uploader /deep/ .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  width: 160px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: border-color 0.3s;
}

.cover-uploader /deep/ .el-upload:hover {
  border-color: #409EFF;
}

.cover-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8c939d;
  font-size: 12px;
}

.cover-plus {
  font-size: 24px;
  margin-bottom: 4px;
}

.cover-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
</style>
