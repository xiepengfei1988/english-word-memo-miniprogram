const { envConfig } = require("../../utils/env");

const STATIC_VERSIONS = ["人教PEP", "外研版", "译林版"];
const STATIC_STAGES = ["小学", "初中"];
const STATIC_TERMS = ["上册", "下册"];

const GRADE_MAP = {
  小学: [1, 2, 3, 4, 5, 6],
  初中: [7, 8, 9]
};

function computeCanConfirm(selection) {
  const { version, stage, grade, term } = selection;
  return !!(version && stage && grade && term);
}

function unique(arr) {
  return Array.from(new Set(arr));
}

function sortByOrder(arr, orderArr) {
  const orderMap = new Map(orderArr.map((item, index) => [item, index]));
  return arr.slice().sort((a, b) => {
    const orderA = orderMap.has(a) ? orderMap.get(a) : Infinity;
    const orderB = orderMap.has(b) ? orderMap.get(b) : Infinity;
    return orderA - orderB;
  });
}

Component({
  options: {
    styleIsolation: "apply-shared"
  },
  properties: {
    visible: {
      type: Boolean,
      value: false
    },
    showClose: {
      type: Boolean,
      value: true
    }
  },

  data: {
    versions: STATIC_VERSIONS,
    stages: STATIC_STAGES,
    terms: STATIC_TERMS,
    grades: GRADE_MAP["小学"].map(String),
    gradeLabels: ["1", "2", "3", "4", "5", "6"],
    selection: {
      version: "",
      stage: "",
      grade: "",
      term: ""
    },
    canConfirm: false,
    bookTree: []
  },

  lifetimes: {
    attached() {
      this.fetchBookTree();
    }
  },

  methods: {
    fetchBookTree() {
      wx.request({
        url: `${envConfig.baseUrl}/books/tree`,
        method: "GET",
        success: (res) => {
          const result = res.data || {};
          if (result.success && Array.isArray(result.data)) {
            this.setData({ bookTree: result.data });
            this.buildOptions();
          } else {
            this.useStaticOptions();
          }
        },
        fail: () => {
          wx.showToast({ title: "教材数据加载失败，使用默认选项", icon: "none" });
          this.useStaticOptions();
        }
      });
    },

    useStaticOptions() {
      this.setData({
        versions: STATIC_VERSIONS,
        stages: STATIC_STAGES,
        terms: STATIC_TERMS,
        grades: GRADE_MAP["小学"].map(String),
        gradeLabels: GRADE_MAP["小学"].map(String)
      });
    },

    buildOptions() {
      const tree = this.data.bookTree;
      if (!tree.length) {
        this.useStaticOptions();
        return;
      }

      const versions = sortByOrder(unique(tree.map((item) => item.version)).filter(Boolean), STATIC_VERSIONS);
      const version = this.data.selection.version && versions.includes(this.data.selection.version)
        ? this.data.selection.version
        : (versions[0] || "");

      const stages = sortByOrder(unique(tree.filter((item) => item.version === version).map((item) => item.stage)).filter(Boolean), STATIC_STAGES);
      const stage = this.data.selection.stage && stages.includes(this.data.selection.stage)
        ? this.data.selection.stage
        : (stages[0] || "");

      const grades = unique(
        tree
          .filter((item) => item.version === version && item.stage === stage)
          .map((item) => String(item.grade))
      ).sort((a, b) => Number(a) - Number(b));
      const grade = this.data.selection.grade && grades.includes(String(this.data.selection.grade))
        ? String(this.data.selection.grade)
        : (grades[0] || "");

      const terms = sortByOrder(
        unique(
          tree
            .filter(
              (item) =>
                item.version === version &&
                item.stage === stage &&
                String(item.grade) === grade
            )
            .map((item) => item.term)
        ).filter(Boolean),
        STATIC_TERMS
      );
      const term = this.data.selection.term && terms.includes(this.data.selection.term)
        ? this.data.selection.term
        : (terms[0] || "");

      this.setData({
        versions,
        stages,
        grades,
        gradeLabels: grades,
        terms,
        selection: { version, stage, grade, term },
        canConfirm: computeCanConfirm({ version, stage, grade, term })
      });
    },

    onSelect(event) {
      const { type, value } = event.currentTarget.dataset;
      if (value === undefined) return;

      this.setData({
        [`selection.${type}`]: value
      }, () => {
        if (type === "version" || type === "stage" || type === "grade") {
          this.refineOptions(type);
        } else {
          this.setData({
            canConfirm: computeCanConfirm(this.data.selection)
          });
        }
      });
    },

    refineOptions(changedType) {
      const tree = this.data.bookTree;
      if (!tree.length) {
        const grades = (GRADE_MAP[this.data.selection.stage] || GRADE_MAP["小学"]).map(String);
        this.setData({
          grades,
          gradeLabels: grades,
          canConfirm: computeCanConfirm(this.data.selection)
        });
        return;
      }

      const { version, stage, grade, term } = this.data.selection;

      const availableVersions = sortByOrder(unique(tree.map((item) => item.version)).filter(Boolean), STATIC_VERSIONS);
      const safeVersion = availableVersions.includes(version) ? version : (availableVersions[0] || "");

      const availableStages = sortByOrder(
        unique(tree.filter((item) => item.version === safeVersion).map((item) => item.stage)).filter(Boolean),
        STATIC_STAGES
      );
      const safeStage = availableStages.includes(stage) ? stage : (availableStages[0] || "");

      const availableGrades = unique(
        tree
          .filter((item) => item.version === safeVersion && item.stage === safeStage)
          .map((item) => String(item.grade))
      ).sort((a, b) => Number(a) - Number(b));
      const safeGrade = availableGrades.includes(String(grade))
        ? String(grade)
        : (availableGrades[0] || "");

      const availableTerms = sortByOrder(
        unique(
          tree
            .filter(
              (item) =>
                item.version === safeVersion &&
                item.stage === safeStage &&
                String(item.grade) === safeGrade
            )
            .map((item) => item.term)
        ).filter(Boolean),
        STATIC_TERMS
      );
      const safeTerm = availableTerms.includes(term) ? term : (availableTerms[0] || "");

      this.setData({
        versions: availableVersions,
        stages: availableStages,
        grades: availableGrades,
        gradeLabels: availableGrades,
        terms: availableTerms,
        selection: {
          version: safeVersion,
          stage: safeStage,
          grade: safeGrade,
          term: safeTerm
        },
        canConfirm: computeCanConfirm({
          version: safeVersion,
          stage: safeStage,
          grade: safeGrade,
          term: safeTerm
        })
      });
    },

    onConfirm() {
      const { version, stage, grade, term } = this.data.selection;
      if (!version || !stage || !grade || !term) {
        wx.showToast({ title: "请完整选择四级教材", icon: "none" });
        return;
      }
      this.triggerEvent("confirm", { version, stage, grade, term });
    },

    onCancel() {
      this.triggerEvent("cancel");
    },

    stopPropagation() {},
    preventScroll() {}
  }
});
