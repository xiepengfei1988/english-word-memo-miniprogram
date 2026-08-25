const { requireLogin } = require("../../utils/auth");
const { getLoginStorage } = require("../../utils/storage");
const { envConfig } = require("../../utils/env");
const audio = require("../../utils/audio");

const DAILY_OPTIONS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];

function resolveMediaUrl(rawUrl) {
  if (!rawUrl) return "";
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  const base = envConfig.ossBaseUrl || "";
  const path = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`;
  return `${base}${path}`;
}

function calcEstimateDays(totalWords, dailyCount) {
  const base = totalWords < dailyCount ? 1 : Math.ceil(totalWords / dailyCount);
  return base + 30;
}

Page({
  data: {
    units: [],
    loading: true,
    selectedCount: 0,
    selectedUnitCount: 0,
    selectAllChecked: false,
    nextDisabled: true,
    showConfigModal: false,
    dailyOptions: [],
    dailyCount: 5,
    submitting: false,
    playingWordId: null,
    statusBarHeight: 20,
    navHeight: 44
  },

  onLoad() {
    if (!requireLogin({ message: "登录后即可修改学习计划" })) {
      return;
    }
    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: sysInfo.statusBarHeight || 20,
      navHeight: 44
    });
    this.fetchTree();
    this.fetchDailyCount();
  },

  getBookQuery() {
    return {
      userId: getLoginStorage("userId"),
      version: getLoginStorage("bookVersion") || "人教PEP",
      stage: getLoginStorage("bookStage") || "小学",
      grade: getLoginStorage("bookGrade") || 6,
      term: getLoginStorage("bookTerm") || "上册"
    };
  },

  // 弹窗默认选中上一次用户设置的每日新词档位
  fetchDailyCount() {
    wx.request({
      url: `${envConfig.baseUrl}/plans/summary`,
      method: "GET",
      data: this.getBookQuery(),
      success: (res) => {
        const result = res.data || {};
        if (result.success && result.data && result.data.dailyNewCount) {
          this.setData({ dailyCount: result.data.dailyNewCount });
        }
      }
    });
  },

  fetchTree() {
    wx.request({
      url: `${envConfig.baseUrl}/plans/word-tree`,
      method: "GET",
      data: this.getBookQuery(),
      success: (res) => {
        const result = res.data || {};
        if (result.success && Array.isArray(result.data)) {
          const units = result.data.map((unit) => ({
            unitName: unit.unitName,
            wordCount: unit.wordCount,
            expanded: false,
            words: (unit.words || []).map((word) => ({ ...word }))
          }));
          this.setData({ units, loading: false });
          this.refreshStats();
        } else {
          this.setData({ loading: false });
          wx.showToast({ title: result.message || "选词数据加载失败", icon: "none" });
        }
      },
      fail: () => {
        this.setData({ loading: false });
        wx.showToast({ title: "选词数据加载失败", icon: "none" });
      }
    });
  },

  getUnitCheckState(unit) {
    const words = unit.words || [];
    if (!words.length) return "none";
    const checked = words.filter((word) => word.checked).length;
    if (checked === 0) return "none";
    if (checked === words.length) return "all";
    return "half";
  },

  // 统计口径：单元内至少勾选 1 个单词即计入单元数；半选同样计入
  refreshStats(patch) {
    const units = (patch || this.data.units).map((unit) => ({
      ...unit,
      checkState: this.getUnitCheckState(unit)
    }));
    let selectedCount = 0;
    let selectedUnitCount = 0;
    units.forEach((unit) => {
      const checked = (unit.words || []).filter((word) => word.checked).length;
      selectedCount += checked;
      if (checked > 0) selectedUnitCount += 1;
    });
    const dailyOptions = DAILY_OPTIONS.map((value) => ({
      value,
      days: calcEstimateDays(selectedCount, value)
    }));
    const totalWords = units.reduce((s, u) => s + (u.words || []).length, 0);
    const selectAllChecked = totalWords > 0 && selectedCount === totalWords;
    this.setData({
      units,
      selectedCount,
      selectedUnitCount,
      selectAllChecked,
      dailyOptions,
      nextDisabled: selectedCount === 0
    });
  },

  onUnitCheckTap(event) {
    const index = Number(event.currentTarget.dataset.index);
    const units = this.data.units;
    const unit = units[index];
    if (!unit || !unit.words.length) return;
    const state = this.getUnitCheckState(unit);
    const targetChecked = state !== "all";
    const words = unit.words.map((word) => ({ ...word, checked: targetChecked }));
    const next = units.map((item, i) => (i === index ? { ...item, words } : item));
    this.refreshStats(next);
  },

  onUnitToggle(event) {
    const index = Number(event.currentTarget.dataset.index);
    // 尖角箭头仅切换展开/折叠，不改动任何勾选状态
    this.setData({ [`units[${index}].expanded`]: !this.data.units[index].expanded });
  },

  onWordCheckTap(event) {
    const { unit: unitIndex, word: wordIndex } = event.currentTarget.dataset;
    const units = this.data.units;
    const word = units[unitIndex] && units[unitIndex].words[wordIndex];
    if (!word) return;
    this.setData(
      { [`units[${unitIndex}].words[${wordIndex}].checked`]: !word.checked },
      () => this.refreshStats()
    );
  },

  onPlayAudio(event) {
    const { unit: unitIndex, word: wordIndex } = event.currentTarget.dataset;
    const word = this.data.units[unitIndex] && this.data.units[unitIndex].words[wordIndex];
    if (!word) return;
    const url = resolveMediaUrl(word.audioUrl);
    if (!url) {
      wx.showToast({ title: "暂无音频资源", icon: "none" });
      return;
    }
    this.setData({ playingWordId: word.id });
    audio.play(url);
    setTimeout(() => {
      this.setData({ playingWordId: null });
    }, 1500);
  },

  // 底部全选：切换全选/取消全选状态
  onSelectAll() {
    const units = this.data.units;
    if (!units.length) return;
    const allSelected = units.every(
      (unit) => !unit.words.length || unit.words.every((word) => word.checked)
    );
    const targetChecked = !allSelected;
    const next = units.map((unit) => ({
      ...unit,
      words: unit.words.map((word) => ({ ...word, checked: targetChecked }))
    }));
    this.refreshStats(next);
  },

  onNextStep() {
    if (this.data.selectedCount === 0) return;
    this.setData({ showConfigModal: true });
  },

  onConfigClose() {
    // 关闭弹窗回选词页：保留所有勾选与展开/折叠状态
    this.setData({ showConfigModal: false });
  },

  stopTap() {},

  onOptionTap(event) {
    this.setData({ dailyCount: Number(event.currentTarget.dataset.value) });
  },

  onConfigConfirm() {
    if (this.data.submitting || this.data.selectedCount === 0) return;
    const book = this.getBookQuery();
    const planWordIds = [];
    this.data.units.forEach((unit) => {
      unit.words.forEach((word) => {
        if (word.checked) planWordIds.push(word.id);
      });
    });
    this.setData({ submitting: true });
    wx.request({
      url: `${envConfig.baseUrl}/plans/reset`,
      method: "POST",
      data: {
        planWordIds,
        dailyNewCount: this.data.dailyCount,
        ...book
      },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          wx.showToast({ title: "学习计划已重置", icon: "success" });
          setTimeout(() => {
            wx.reLaunch({ url: "/pages/index/index" });
          }, 800);
        } else {
          this.setData({ submitting: false });
          wx.showToast({ title: result.message || "计划重置失败", icon: "none" });
        }
      },
      fail: () => {
        this.setData({ submitting: false });
        wx.showToast({ title: "网络异常，请重试", icon: "none" });
      }
    });
  },

  goBack() {
    wx.navigateBack({ delta: 1 });
  }
});
