<template>
  <div>
    <el-card>
      <div slot="header" class="header-row">
        <span>单词管理</span>
        <div class="header-actions">
          <el-button type="primary" size="small" plain @click="goImport">批量导入</el-button>
          <el-button type="primary" size="small" @click="openCreateDialog">新增单词</el-button>
        </div>
      </div>

      <el-form :inline="true" :model="query" class="filter-form">
        <el-form-item label="版本">
          <el-select v-model="query.version" placeholder="全部" clearable>
            <el-option v-for="item in filterVersionOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="学段">
          <el-select v-model="query.stage" placeholder="全部" clearable>
            <el-option v-for="item in filterStageOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="年级">
          <el-select v-model="query.grade" placeholder="全部" clearable>
            <el-option v-for="item in filterGradeOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="学期">
          <el-select v-model="query.term" placeholder="全部" clearable>
            <el-option v-for="item in filterTermOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="单元">
          <el-input v-model="query.unit" placeholder="请输入单元" clearable />
        </el-form-item>
        <el-form-item label="关键字">
          <el-input v-model="query.keyword" placeholder="英文单词" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <div class="table-toolbar">
        <el-button
          type="danger"
          size="small"
          :disabled="selectedIds.length === 0"
          @click="handleBatchDelete"
        >
          批量删除
        </el-button>
      </div>

      <el-table :data="tableData" border class="word-table" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="word" label="英文单词" min-width="140" />
        <el-table-column prop="meaning" label="中文释义" min-width="140" />
        <el-table-column prop="phonetic" label="音标" min-width="120" />
        <el-table-column prop="version" label="版本" min-width="100" />
        <el-table-column prop="stage" label="学段" min-width="80" />
        <el-table-column prop="grade" label="年级" min-width="70" />
        <el-table-column prop="term" label="学期" min-width="80" />
        <el-table-column prop="unit" label="单元" min-width="90" />
        <el-table-column label="插画" min-width="90">
          <template slot-scope="{ row }">
            <el-tag :type="row.imgUrl ? 'success' : 'info'" size="mini">{{ row.imgUrl ? '已绑定' : '未绑定' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="音频" min-width="90">
          <template slot-scope="{ row }">
            <el-tag :type="row.audioUrl ? 'success' : 'info'" size="mini">{{ row.audioUrl ? '已绑定' : '未绑定' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template slot-scope="{ row }">
            <el-button type="text" size="mini" @click="openEditDialog(row)">编辑</el-button>
            <el-button type="text" size="mini" style="color: #f56c6c" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        class="pagination"
        background
        layout="total, sizes, prev, pager, next"
        :current-page="query.page"
        :page-size="query.pageSize"
        :page-sizes="[10, 20, 50]"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </el-card>

    <el-dialog :title="dialogMode === 'create' ? '新增单词' : '编辑单词'" :visible.sync="dialogVisible" width="620px" @close="resetForm">
      <el-form ref="wordForm" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="英文单词" prop="word">
          <el-input v-model="form.word" placeholder="请输入英文单词" />
        </el-form-item>
        <el-form-item label="中文释义" prop="meaning">
          <el-input v-model="form.meaning" placeholder="请输入中文释义" />
        </el-form-item>
        <el-form-item label="音标" prop="phonetic">
          <el-input v-model="form.phonetic" placeholder="请输入音标" />
        </el-form-item>
        <el-form-item label="版本" prop="version">
          <el-select v-model="form.version" placeholder="请选择教材版本" style="width: 100%" @change="handleVersionChange">
            <el-option v-for="item in dialogVersionOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="学段" prop="stage">
          <el-select v-model="form.stage" placeholder="请选择学段" style="width: 100%" @change="handleStageChange" :disabled="!form.version">
            <el-option v-for="item in dialogStageOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="年级" prop="grade">
          <el-select v-model="form.grade" placeholder="请选择年级" style="width: 100%" @change="handleGradeChange" :disabled="!form.stage">
            <el-option v-for="item in dialogGradeOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="学期" prop="term">
          <el-select v-model="form.term" placeholder="请选择学期" style="width: 100%" @change="handleTermChange" :disabled="!form.grade">
            <el-option v-for="item in dialogTermOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="单元" prop="unit">
          <el-select v-model="form.unit" placeholder="请选择单元" style="width: 100%" :disabled="!canLoadUnits">
            <el-option v-for="item in unitOptions" :key="item.unitName" :label="item.unitName" :value="item.unitName" />
          </el-select>
        </el-form-item>
        <el-form-item label="记忆文案" prop="tip">
          <el-input v-model="form.tip" type="textarea" :rows="3" placeholder="卡片底部灰色横幅记忆说明" />
        </el-form-item>
        <el-form-item label="双语例句" prop="sentence">
          <el-input v-model="form.sentence" type="textarea" :rows="3" placeholder="英文例句 + 中文翻译" />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  fetchWordList,
  createWord,
  updateWord,
  deleteWord,
  batchDeleteWords,
  sortWords
} from "../../api/word";
import { fetchBookUnits, fetchBookList } from "../../api/book";

const createDefaultForm = () => ({
  word: "",
  meaning: "",
  phonetic: "",
  version: "",
  stage: "",
  grade: "",
  term: "",
  unit: "",
  tip: "",
  sentence: ""
});

export default {
  data() {
    return {
      bookList: [],
      unitOptions: [],
      query: {
        version: "",
        stage: "",
        grade: "",
        term: "",
        unit: "",
        keyword: "",
        page: 1,
        pageSize: 10
      },
      tableData: [],
      total: 0,
      selectedIds: [],
      rowDragState: { fromIndex: null },
      sorting: false,
      dialogVisible: false,
      dialogMode: "create",
      editingId: null,
      form: createDefaultForm(),
      rules: {
        word: [{ required: true, message: "请输入英文单词", trigger: "blur" }],
        meaning: [{ required: true, message: "请输入中文释义", trigger: "blur" }],
        version: [{ required: true, message: "请选择教材版本", trigger: "change" }],
        stage: [{ required: true, message: "请选择学段", trigger: "change" }],
        grade: [{ required: true, message: "请选择年级", trigger: "change" }],
        term: [{ required: true, message: "请选择学期", trigger: "change" }],
        unit: [{ required: true, message: "请选择单元", trigger: "change" }]
      }
    };
  },
  computed: {
    canLoadUnits() {
      const { version, stage, grade, term } = this.form;
      return !!(version && stage && grade && term);
    },
    filterVersionOptions() {
      return [...new Set(this.bookList.map((b) => b.version))].filter(Boolean).sort();
    },
    filterStageOptions() {
      return [...new Set(this.bookList.map((b) => b.stage))].filter(Boolean).sort();
    },
    filterGradeOptions() {
      return [...new Set(this.bookList.map((b) => Number(b.grade)))].filter(Boolean).sort((a, b) => a - b);
    },
    filterTermOptions() {
      return [...new Set(this.bookList.map((b) => b.term))].filter(Boolean).sort();
    },
    dialogVersionOptions() {
      return [...new Set(this.bookList.map((b) => b.version))].filter(Boolean).sort();
    },
    dialogStageOptions() {
      return [...new Set(this.bookList.filter((b) => b.version === this.form.version).map((b) => b.stage))]
        .filter(Boolean)
        .sort();
    },
    dialogGradeOptions() {
      return [...new Set(
        this.bookList
          .filter((b) => b.version === this.form.version && b.stage === this.form.stage)
          .map((b) => Number(b.grade))
      )]
        .filter(Boolean)
        .sort((a, b) => a - b);
    },
    dialogTermOptions() {
      return [...new Set(
        this.bookList
          .filter((b) => b.version === this.form.version && b.stage === this.form.stage && String(b.grade) === String(this.form.grade))
          .map((b) => b.term)
      )]
        .filter(Boolean)
        .sort();
    }
  },
  mounted() {
    this.loadData();
    this.loadBookList();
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
      const tbody = this.$el.querySelector(".word-table .el-table__body-wrapper tbody");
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
      const index = Array.from(tr.parentNode.children).indexOf(tr);
      this.rowDragState = { fromIndex: index };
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
      const toIndex = Array.from(tr.parentNode.children).indexOf(tr);
      const { fromIndex } = this.rowDragState;
      document.querySelectorAll(".word-table tr.row-dragging").forEach((el) => el.classList.remove("row-dragging"));
      this.rowDragState = { fromIndex: null };
      if (fromIndex === null || fromIndex === toIndex) return;

      const newRows = [...this.tableData];
      const [moved] = newRows.splice(fromIndex, 1);
      newRows.splice(toIndex, 0, moved);

      const ids = newRows.map((r) => r.id);
      this.sorting = true;
      try {
        const res = await sortWords(ids);
        if (res && res.success) {
          this.$message.success("排序已保存");
          await this.loadData();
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
      document.querySelectorAll(".word-table tr.row-dragging").forEach((el) => el.classList.remove("row-dragging"));
      this.rowDragState = { fromIndex: null };
    },
    async loadData() {
      try {
        const params = { ...this.query };
        Object.keys(params).forEach((key) => {
          if (params[key] === "") delete params[key];
        });
        const res = await fetchWordList(params);
        this.tableData = res.data.data || [];
        this.total = res.data.total || 0;
      } catch (error) {
        this.$message.error(error?.response?.data?.message || error?.message || "加载单词列表失败");
      }
    },
    handleSearch() {
      this.query.page = 1;
      this.loadData();
    },
    handleReset() {
      this.query = {
        version: "",
        stage: "",
        grade: "",
        term: "",
        unit: "",
        keyword: "",
        page: 1,
        pageSize: 10
      };
      this.loadData();
    },
    handleSizeChange(size) {
      this.query.pageSize = size;
      this.query.page = 1;
      this.loadData();
    },
    handlePageChange(page) {
      this.query.page = page;
      this.loadData();
    },
    handleSelectionChange(selection) {
      this.selectedIds = selection.map((item) => item.id);
    },
    async loadBookList() {
      try {
        const res = await fetchBookList();
        this.bookList = res.data || [];
      } catch (error) {
        this.$message.error(error?.response?.data?.message || error?.message || "加载教材列表失败");
      }
    },
    handleVersionChange() {
      this.form.stage = "";
      this.form.grade = "";
      this.form.term = "";
      this.form.unit = "";
      this.unitOptions = [];
    },
    handleStageChange() {
      this.form.grade = "";
      this.form.term = "";
      this.form.unit = "";
      this.unitOptions = [];
    },
    handleGradeChange() {
      this.form.term = "";
      this.form.unit = "";
      this.unitOptions = [];
    },
    handleTermChange() {
      this.form.unit = "";
      if (this.canLoadUnits) {
        this.loadUnits();
      }
    },
    async loadUnits() {
      try {
        const { version, stage, grade, term } = this.form;
        const res = await fetchBookUnits({ version, stage, grade, term });
        this.unitOptions = res.data || [];
      } catch (error) {
        this.$message.error(error?.response?.data?.message || error?.message || "加载单元列表失败");
      }
    },
    goImport() {
      this.$router.push("/imports");
    },
    openCreateDialog() {
      this.dialogMode = "create";
      this.editingId = null;
      this.form = createDefaultForm();
      this.unitOptions = [];
      this.dialogVisible = true;
      this.$nextTick(() => {
        this.$refs.wordForm && this.$refs.wordForm.clearValidate();
      });
    },
    openEditDialog(row) {
      this.dialogMode = "edit";
      this.editingId = row.id;
      this.form = { ...row };
      this.unitOptions = [];
      this.dialogVisible = true;
      this.$nextTick(() => {
        this.$refs.wordForm && this.$refs.wordForm.clearValidate();
        if (this.canLoadUnits) {
          this.loadUnits();
        }
      });
    },
    submitForm() {
      this.$refs.wordForm.validate(async (valid) => {
        if (!valid) return;
        try {
          if (this.dialogMode === "create") {
            await createWord(this.form);
            this.$message.success("单词新增成功");
          } else {
            await updateWord(this.editingId, this.form);
            this.$message.success("单词更新成功");
          }
          this.dialogVisible = false;
          this.loadData();
        } catch (error) {
          this.$message.error(error?.response?.data?.message || error?.message || "保存失败");
        }
      });
    },
    resetForm() {
      this.form = createDefaultForm();
      this.editingId = null;
      this.$nextTick(() => {
        this.$refs.wordForm && this.$refs.wordForm.resetFields();
      });
    },
    handleDelete(row) {
      this.$confirm(`确认删除单词 "${row.word}" 吗？`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        try {
          await deleteWord(row.id);
          this.$message.success("删除成功");
          this.loadData();
        } catch (error) {
          this.$message.error(error?.response?.data?.message || error?.message || "删除失败");
        }
      });
    },
    handleBatchDelete() {
      if (!this.selectedIds.length) return;
      this.$confirm(`确认删除选中的 ${this.selectedIds.length} 个单词吗？`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        try {
          await batchDeleteWords(this.selectedIds);
          this.$message.success("批量删除成功");
          this.selectedIds = [];
          this.loadData();
        } catch (error) {
          this.$message.error(error?.response?.data?.message || error?.message || "批量删除失败");
        }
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

.header-actions {
  display: flex;
  gap: 12px;
}

.filter-form {
  margin-bottom: 16px;
}

.table-toolbar {
  margin-bottom: 12px;
}

.pagination {
  margin-top: 16px;
  text-align: right;
}

.word-table .el-table__row {
  cursor: move;
}

.word-table .el-table__row.row-dragging {
  opacity: 0.5;
  background-color: #f5f7fa;
}
</style>
