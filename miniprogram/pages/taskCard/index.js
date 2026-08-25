const { getLoginStorage } = require("../../utils/storage");
const { envConfig } = require("../../utils/env");

Page({
  data: {
    mode: "learn",
    resume: false,
    taskWords: [],
    currentIndex: 0,
    currentWord: {},
    favorited: false,
    showComplete: false,
    newDone: 0,
    reviewDone: 0,
    statusBarHeight: 20,
    navHeight: 44
  },

  onLoad(options) {
    const sysInfo = wx.getSystemInfoSync();
    const app = getApp();
    const payload = app.globalData.planTaskPayload || {};
    const taskWords = [...(payload.newWords || []), ...(payload.reviewWords || [])];
    this.setData({
      mode: options.mode || "learn",
      resume: options.resume === "1",
      statusBarHeight: sysInfo.statusBarHeight || 20,
      navHeight: 44
    });
    this.buildTaskQueue(taskWords, payload, options.resume === "1");
  },

  buildTaskQueue(taskWords, payload, isResume) {
    if (!taskWords.length) {
      wx.showToast({ title: "暂无学习任务", icon: "none" });
      setTimeout(() => wx.navigateBack(), 500);
      return;
    }
    // 从断点恢复：使用断点记录的 currentIndex / wordId 在任务列表中定位（PRD 2.4）
    let startIndex = 0;
    if (isResume && payload.resume) {
      const resumeObj = payload.resume;
      if (typeof resumeObj.currentIndex === "number") {
        // 优先使用 currentIndex，但需校验该位置单词的 wordId 是否匹配，防止队列错位
        const idx = resumeObj.currentIndex;
        if (idx >= 0 && idx < taskWords.length) {
          const resumeWordId = String(resumeObj.wordId || "");
          const taskWordId = String(taskWords[idx].id || "");
          if (resumeWordId && resumeWordId === taskWordId) {
            startIndex = idx;
          }
        }
      }
      // 如果 currentIndex 校验不通过，改用 wordId 在列表中查找
      if (startIndex === 0 && resumeObj.wordId) {
        const resumeWordId = String(resumeObj.wordId);
        const foundIdx = taskWords.findIndex((w) => String(w.id) === resumeWordId);
        if (foundIdx >= 0) {
          startIndex = foundIdx;
        }
      }
    }
    this.setData({
      taskWords,
      currentIndex: startIndex,
      currentWord: taskWords[startIndex] || taskWords[0]
    });
    // 检查当前单词收藏状态
    this.checkFavorite(taskWords[startIndex] || taskWords[0]);
  },

  // 检查当前单词是否已收藏
  checkFavorite(word) {
    if (!word || !word.id) return;
    const userId = getLoginStorage("userId");
    if (!userId) return;
    wx.request({
      url: `${envConfig.baseUrl}/favorites/check`,
      method: "GET",
      data: { wordId: word.id, userId },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          this.setData({ favorited: !!result.data.isFavorite });
        }
      }
    });
  },

  // 切换收藏/取消收藏
  toggleFavorite() {
    const word = this.data.currentWord;
    if (!word || !word.id) return;
    const userId = getLoginStorage("userId");
    if (!userId) {
      wx.showToast({ title: "请先登录", icon: "none" });
      return;
    }
    wx.request({
      url: `${envConfig.baseUrl}/favorites/toggle`,
      method: "POST",
      data: { wordId: word.id, userId },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          this.setData({ favorited: result.data.isFavorite });
          wx.showToast({
            title: result.data.isFavorite ? "已收藏" : "已取消收藏",
            icon: "success"
          });
        }
      }
    });
  },

  goQuiz() {
    const { taskWords, currentIndex } = this.data;
    const word = taskWords[currentIndex];
    if (!word) return;
    // 保存当前任务上下文到全局
    const app = getApp();
    app.globalData.planTaskPayload = {
      ...app.globalData.planTaskPayload,
      taskWords,
      currentTaskIndex: currentIndex
    };
    wx.navigateTo({
      url: `/pages/quiz/index?wordId=${word.id}&mode=task`
    });
  },

  // 从考核页返回时更新状态
  onQuizResult(event) {
    const { wordId, correct } = event.detail || {};
    const { taskWords, currentIndex } = this.data;
    if (correct) {
      // 答对：推进到下一个单词
      const nextIndex = currentIndex + 1;
      if (nextIndex >= taskWords.length) {
        // 全部完成
        this.setData({ showComplete: true });
      } else {
        const nextWord = taskWords[nextIndex];
        this.setData({
          currentIndex: nextIndex,
          currentWord: nextWord
        });
        // 检查新单词收藏状态
        this.checkFavorite(nextWord);
      }
    }
    // 答错：停留在当前单词，不推进
  },

  finishLearning() {
    // 清除断点
    const userId = getLoginStorage("userId");
    wx.request({
      url: `${envConfig.baseUrl}/plans/breakpoint/clear`,
      method: "POST",
      data: { userId },
      complete: () => {
        const app = getApp();
        app.globalData.planTaskPayload = null;
        wx.reLaunch({ url: "/pages/index/index" });
      }
    });
  },

  goBack() {
    // 退出学习，保存断点
    const { taskWords, currentIndex } = this.data;
    const word = taskWords[currentIndex];
    if (word) {
      const userId = getLoginStorage("userId");
      wx.request({
        url: `${envConfig.baseUrl}/plans/breakpoint`,
        method: "POST",
        data: { userId, context: { wordId: word.id, taskWords, currentIndex } }
      });
    }
    wx.navigateBack({ delta: 1 });
  }
});