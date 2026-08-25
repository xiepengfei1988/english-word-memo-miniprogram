const { getLoginStorage } = require("../../utils/storage");
const { envConfig } = require("../../utils/env");

Page({
  data: {
    units: [],
    loading: true,
    statusBarHeight: 20,
    navHeight: 44
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: sysInfo.statusBarHeight || 20,
      navHeight: 44
    });
    this.fetchUnitStats();
  },

  fetchUnitStats() {
    const book = {
      version: getLoginStorage("bookVersion") || "人教PEP",
      stage: getLoginStorage("bookStage") || "小学",
      grade: getLoginStorage("bookGrade") || 6,
      term: getLoginStorage("bookTerm") || "上册"
    };
    const userId = getLoginStorage("userId");
    // 先获取该教材下所有单元列表
    wx.request({
      url: `${envConfig.baseUrl}/books/units`,
      method: "GET",
      data: { ...book },
      success: (res) => {
        const result = res.data || {};
        const unitList = (result.data || result || []);
        if (!Array.isArray(unitList) || !unitList.length) {
          this.setData({ loading: false });
          return;
        }
        const unitNames = unitList.map((u) => u.unitName || u).filter(Boolean);
        // 通过旧 progress 系统获取各单元已学数量
        wx.request({
          url: `${envConfig.baseUrl}/progress/units`,
          method: "GET",
          data: { userId, units: unitNames.join(","), ...book },
          success: (progressRes) => {
            const progressResult = progressRes.data || {};
            if (progressResult.success && Array.isArray(progressResult.data)) {
              const units = progressResult.data.map((item) => ({
                unitName: item.unit || item.unitName,
                wordCount: item.total,
                learnedWords: item.learned,
                completed: item.total > 0 && item.learned >= item.total
              }));
              this.setData({ units, loading: false });
            } else {
              this.setData({ loading: false });
            }
          },
          fail: () => {
            this.setData({ loading: false });
          }
        });
      },
      fail: () => {
        this.setData({ loading: false });
      }
    });
  },

  onUnitTap(event) {
    const unit = event.currentTarget.dataset.unit;
    if (!unit || !unit.unitName) return;
    // 浏览模式：跳转到单词列表页，不产生任何艾宾浩斯记忆状态变更
    wx.navigateTo({
      url: `/pages/wordList/index?unitName=${encodeURIComponent(unit.unitName)}`
    });
  },

  goBack() {
    wx.navigateBack({ delta: 1 });
  }
});