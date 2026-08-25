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
    mode: "learn",
    resume: false,
    restart: false,
    newWords: [],
    reviewWords: [],
    stats: { newTotal: 0, reviewTotal: 0 },
    startDisabled: false,
    playingId: null,
    statusBarHeight: 20,
    navHeight: 44
  },

  onLoad(options) {
    const sysInfo = wx.getSystemInfoSync();
    const app = getApp();
    const payload = app.globalData.planTaskPayload || {};
    this.setData({
      mode: options.mode || "learn",
      resume: options.resume === "1",
      restart: options.restart === "1",
      statusBarHeight: sysInfo.statusBarHeight || 20,
      navHeight: 44
    });
    this.buildTaskList(payload);
  },

  buildTaskList(payload) {
    const newWords = (payload.newWords || []).map((w) => ({ ...w, id: w.id }));
    const reviewWords = (payload.reviewWords || []).map((w) => ({ ...w, id: w.id }));
    const stats = {
      newTotal: newWords.length,
      reviewTotal: reviewWords.length
    };
    this.setData({
      newWords,
      reviewWords,
      stats,
      startDisabled: newWords.length + reviewWords.length === 0
    });
  },

  onPlayAudio(event) {
    const { id, url } = event.currentTarget.dataset;
    const fullUrl = resolveMediaUrl(url);
    if (!fullUrl) {
      wx.showToast({ title: "暂无音频", icon: "none" });
      return;
    }
    this.setData({ playingId: id });
    audio.play(fullUrl);
    setTimeout(() => {
      this.setData({ playingId: null });
    }, 1500);
  },

  onStart() {
    if (this.data.startDisabled) return;
    const app = getApp();
    const payload = app.globalData.planTaskPayload || {};
    wx.navigateTo({
      url: `/pages/taskCard/index?mode=${this.data.mode}${this.data.resume ? "&resume=1" : ""}`
    });
  },

  goBack() {
    wx.navigateBack({ delta: 1 });
  }
});