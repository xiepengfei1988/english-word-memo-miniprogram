const { requireLogin } = require("../../utils/auth");
const { getLoginStorage } = require("../../utils/storage");
const { envConfig } = require("../../utils/env");
const audio = require("../../utils/audio");

function resolveMediaUrl(rawUrl) {
  if (!rawUrl) return "";
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  const base = envConfig.ossBaseUrl || "";
  const path = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`;
  return `${base}${path}`;
}

Page({
  data: {
    unitId: "",
    unitName: "",
    words: [],
    playingId: null
  },

  onLoad(options) {
    if (!requireLogin({ message: "游客模式不可进入单词列表" })) {
      return;
    }
    const unitId = options.unitId || 1;
    const unitName = options.unitName || ("Unit " + unitId);
    this.setData({
      unitId,
      unitName
    });
    wx.setNavigationBarTitle({
      title: `${unitName} 单词列表`
    });
    this.fetchWords();
  },

  getBookQuery() {
    return {
      version: getLoginStorage("bookVersion") || "人教PEP",
      stage: getLoginStorage("bookStage") || "小学",
      grade: getLoginStorage("bookGrade") || 6,
      term: getLoginStorage("bookTerm") || "上册"
    };
  },

  fetchWords() {
    const { version, stage, grade, term } = this.getBookQuery();
    const unit = this.data.unitName;
    wx.request({
      url: `${envConfig.baseUrl}/words/list`,
      method: "GET",
      data: { version, stage, grade, term, unit },
      success: (res) => {
        const result = res.data || {};
        if (result.success && Array.isArray(result.data)) {
          this.setData({ words: result.data });
        } else {
          this.setData({ words: [] });
        }
      },
      fail: () => {
        wx.showToast({ title: "单词加载失败", icon: "none" });
        this.setData({ words: [] });
      }
    });
  },

  onPullDownRefresh() {
    this.fetchWords();
    setTimeout(() => {
      wx.stopPullDownRefresh();
      wx.showToast({
        title: "已刷新",
        icon: "none"
      });
    }, 600);
  },

  goStudy() {
    wx.navigateTo({
      url: `/pages/wordCard/index?unitName=${encodeURIComponent(this.data.unitName)}&index=0`
    });
  },

  goWordCard(event) {
    const index = event.currentTarget.dataset.index;
    wx.navigateTo({
      url: `/pages/wordCard/index?unitName=${encodeURIComponent(this.data.unitName)}&index=${index}`
    });
  },

  playWordAudio(event) {
    const { id, audio: audioUrl } = event.currentTarget.dataset;
    const url = resolveMediaUrl(audioUrl);
    if (!url) {
      wx.showToast({ title: "暂无音频资源", icon: "none" });
      return;
    }
    this.setData({ playingId: id });
    audio.play(url);
    setTimeout(() => {
      this.setData({ playingId: null });
    }, 1500);
  }
});
