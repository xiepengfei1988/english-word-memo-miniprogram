const { requireLogin } = require("../../utils/auth");
const { getLoginStorage } = require("../../utils/storage");
const { envConfig } = require("../../utils/env");

function getCurrentUserId() {
  return getLoginStorage("userId");
}

function markLearned(unitName, wordId) {
  const { version, stage, grade, term } = {
    version: getLoginStorage("bookVersion") || "人教PEP",
    stage: getLoginStorage("bookStage") || "小学",
    grade: getLoginStorage("bookGrade") || 6,
    term: getLoginStorage("bookTerm") || "上册"
  };
  const userId = getCurrentUserId();
  if (!userId || !wordId) {
    console.warn("markLearned skipped: missing userId or wordId", { userId, wordId });
    return;
  }
  console.log("markLearned request:", { userId, unitName, wordId });
  wx.request({
    url: `${envConfig.baseUrl}/progress/mark`,
    method: "POST",
    data: {
      userId,
      version,
      stage,
      grade,
      term,
      unit: unitName,
      wordId
    },
    success: (res) => {
      console.log("markLearned response:", res.data);
    },
    fail: (err) => {
      console.error("markLearned failed:", err);
    }
  });
}

Page({
  data: {
    unitId: "",
    unitName: "",
    words: [],
    currentIndex: 0,
    isFavorite: false,
    statusBarHeight: 20,
    navHeight: 44
  },

  onLoad(options) {
    if (!requireLogin({ message: "游客模式不可进入学习页" })) {
      return;
    }
    const sysInfo = wx.getSystemInfoSync();
    const unitName = options.unitName || ("Unit " + (options.unitId || 1));
    this.setData({
      unitId: options.unitId || "",
      unitName,
      currentIndex: Math.max(0, Number(options.index || 0)),
      statusBarHeight: sysInfo.statusBarHeight || 20,
      navHeight: 44
    });
    this.fetchWords(options.wordId);
  },

  getBookQuery() {
    return {
      version: getLoginStorage("bookVersion") || "人教PEP",
      stage: getLoginStorage("bookStage") || "小学",
      grade: getLoginStorage("bookGrade") || 6,
      term: getLoginStorage("bookTerm") || "上册"
    };
  },

  fetchWords(targetWordId) {
    const { version, stage, grade, term } = this.getBookQuery();
    const unit = this.data.unitName;
    wx.request({
      url: `${envConfig.baseUrl}/words/list`,
      method: "GET",
      data: { version, stage, grade, term, unit },
      success: (res) => {
        const result = res.data || {};
        if (result.success && Array.isArray(result.data)) {
          let currentIndex = this.data.currentIndex;
          if (targetWordId) {
            const found = result.data.findIndex((item) => String(item.id) === String(targetWordId));
            if (found >= 0) {
              currentIndex = found;
            }
          }
          this.setData({
            words: result.data,
            currentIndex: Math.max(0, Math.min(currentIndex, result.data.length - 1))
          });
          this.fetchFavoriteIds();
          const currentWord = result.data[Math.max(0, Math.min(currentIndex, result.data.length - 1))];
          if (currentWord) {
            markLearned(unit, currentWord.id);
          }
        } else {
          this.setData({ words: [] });
          this.updateCurrentState();
        }
      },
      fail: () => {
        wx.showToast({ title: "单词加载失败", icon: "none" });
        this.setData({ words: [] });
        this.updateCurrentState();
      }
    });
  },

  fetchFavoriteIds() {
    const userId = getCurrentUserId();
    if (!userId) return;
    wx.request({
      url: `${envConfig.baseUrl}/favorites`,
      method: "GET",
      data: { userId },
      success: (res) => {
        const result = res.data || {};
        if (result.success && Array.isArray(result.data)) {
          const favoriteIds = new Set(result.data.map(String));
          const words = this.data.words.map((item) => ({
            ...item,
            isFavorite: favoriteIds.has(String(item.id))
          }));
          this.setData({ words }, () => {
            this.updateCurrentState();
          });
        }
      },
      fail: (err) => {
        console.error("fetchFavoriteIds failed:", err);
      }
    });
  },

  goBack() {
    wx.navigateBack({ delta: 1 });
  },

  updateCurrentState() {
    const { words, currentIndex, unitName } = this.data;
    const word = words[currentIndex] || {};
    this.setData({
      isFavorite: !!word.isFavorite
    });
    wx.setNavigationBarTitle({
      title: `${unitName} · ${currentIndex + 1}/${words.length}`
    });
  },

  toggleFavorite() {
    const { words, currentIndex } = this.data;
    const word = words[currentIndex];
    if (!word) return;

    const userId = getCurrentUserId();
    if (!userId) {
      wx.showToast({ title: "请先登录", icon: "none" });
      return;
    }

    const newValue = !word.isFavorite;
    this.setData({
      [`words[${currentIndex}].isFavorite`]: newValue,
      isFavorite: newValue
    });

    wx.request({
      url: `${envConfig.baseUrl}/favorites/toggle`,
      method: "POST",
      data: {
        userId,
        wordId: word.id
      },
      success: (res) => {
        const result = res.data || {};
        if (!result.success) {
          this.setData({
            [`words[${currentIndex}].isFavorite`]: !newValue,
            isFavorite: !newValue
          });
          wx.showToast({ title: result.message || "操作失败", icon: "none" });
          return;
        }
        wx.showToast({
          title: result.data && result.data.isFavorite ? "已加入生词本" : "已取消收藏",
          icon: "none"
        });
      },
      fail: () => {
        this.setData({
          [`words[${currentIndex}].isFavorite`]: !newValue,
          isFavorite: !newValue
        });
        wx.showToast({ title: "网络异常，请重试", icon: "none" });
      }
    });
  },

  prevWord() {
    if (this.data.currentIndex <= 0) {
      wx.showToast({ title: "已经是第一个单词", icon: "none" });
      return;
    }
    const { words, currentIndex, unitName } = this.data;
    const currentWord = words[currentIndex];
    if (currentWord) {
      markLearned(unitName, currentWord.id);
    }
    this.setData({
      currentIndex: currentIndex - 1
    });
    this.updateCurrentState();
  },

  nextWord() {
    const { words, currentIndex, unitName } = this.data;
    const currentWord = words[currentIndex];
    if (currentWord) {
      markLearned(unitName, currentWord.id);
    }
    if (currentIndex >= words.length - 1) {
      wx.showToast({
        title: "本单元单词全部学习完成",
        icon: "none"
      });
      return;
    }
    this.setData({
      currentIndex: currentIndex + 1
    });
    this.updateCurrentState();
  }
});
