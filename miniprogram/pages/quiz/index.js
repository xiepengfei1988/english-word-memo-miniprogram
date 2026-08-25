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

const OPTION_LETTERS = ["A", "B", "C", "D"];

Page({
  data: {
    wordData: {},
    options: [],
    optionLetters: OPTION_LETTERS,
    selectedIndex: -1,
    resultState: "", // "" | "correct" | "wrong"
    disabled: false,
    playing: false,
    progressText: "",
    mode: "task", // task | self
    statusBarHeight: 20,
    navHeight: 44
  },

  // 答题音效实例
  rightAudio: null,
  wrongAudio: null,

  onLoad(options) {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: sysInfo.statusBarHeight || 20,
      navHeight: 44,
      mode: options.mode || "task"
    });

    // 初始化答题音效，由用户点击触发播放，兼容iOS
    this.rightAudio = wx.createInnerAudioContext();
    this.wrongAudio = wx.createInnerAudioContext();
    this.rightAudio.src = "/sounds/correct.mp3";
    this.wrongAudio.src = "/sounds/wrong.mp3";
    this.rightAudio.onError((err) => {
      console.error("rightAudio error:", err);
    });
    this.wrongAudio.onError((err) => {
      console.error("wrongAudio error:", err);
    });

    const wordId = options.wordId;
    if (wordId) {
      this.loadQuiz(wordId);
    }
  },

  // 页面卸载时销毁音频实例，释放资源
  onUnload() {
    if (this.rightAudio) {
      this.rightAudio.destroy();
      this.rightAudio = null;
    }
    if (this.wrongAudio) {
      this.wrongAudio.destroy();
      this.wrongAudio = null;
    }
  },

  loadQuiz(wordId) {
    const app = getApp();
    const payload = app.globalData.planTaskPayload || {};
    const taskWords = payload.taskWords || [];
    const currentTaskIndex = payload.currentTaskIndex || 0;
    const word = taskWords[currentTaskIndex];
    if (!word) {
      wx.showToast({ title: "单词数据异常", icon: "none" });
      return;
    }
    // 直接从任务队列中的 wordData 提取选项，无需额外 API 请求
    const options = (word.options && word.options.length) ? word.options : [];
    this.setData({
      wordData: word,
      options: options
    });
    this.updateProgress(currentTaskIndex, taskWords.length);
  },

  updateProgress(index, total) {
    const app = getApp();
    const payload = app.globalData.planTaskPayload || {};
    const newCount = (payload.newWords || []).length;
    const reviewCount = (payload.reviewWords || []).length;
    this.setData({
      progressText: `新词 ${newCount}｜复习 ${reviewCount}`
    });
  },

  onOptionTap(event) {
    if (this.data.disabled) return;
    const index = Number(event.currentTarget.dataset.index);
    const { wordData, options } = this.data;
    const selectedMeaning = options[index];
    if (!selectedMeaning) return;
    this.setData({ selectedIndex: index, disabled: true });

    // 提交答案到后端校验
    const userId = getLoginStorage("userId");
    wx.request({
      url: `${envConfig.baseUrl}/plans/quiz/answer`,
      method: "POST",
      data: {
        userId,
        wordId: wordData.id,
        answer: selectedMeaning, // 后端通过对比 meaning 文本判题
        practice: this.data.mode === "practice"
      },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          if (result.data && result.data.correct) {
            // 答对播放正确音效，先停止防止重叠
            if (this.rightAudio) {
              this.rightAudio.stop();
              this.rightAudio.play();
            }
            this.setData({ resultState: "correct" });
            setTimeout(() => {
              // 答对：返回 taskCard 推进到下一个单词
              const pages = getCurrentPages();
              const taskCardPage = pages.find((p) => p.route === "pages/taskCard/index");
              if (taskCardPage) {
                taskCardPage.onQuizResult({ detail: { wordId: wordData.id, correct: true } });
              }
              wx.navigateBack();
            }, 800);
          } else {
            // 答错播放错误音效，先停止防止重叠
            if (this.wrongAudio) {
              this.wrongAudio.stop();
              this.wrongAudio.play();
            }
            this.setData({ resultState: "wrong" });
            // 答错：停留在当前题目，1秒后允许重新选择
            setTimeout(() => {
              this.setData({
                selectedIndex: -1,
                resultState: "",
                disabled: false
              });
            }, 1200);
          }
        } else {
          this.setData({ disabled: false });
          wx.showToast({ title: result.message || "提交失败", icon: "none" });
        }
      },
      fail: () => {
        this.setData({ disabled: false });
        wx.showToast({ title: "网络异常，请重试", icon: "none" });
      }
    });
  },

  playAudio() {
    const url = resolveMediaUrl(this.data.wordData.audioUrl);
    if (!url) {
      wx.showToast({ title: "暂无音频", icon: "none" });
      return;
    }
    this.setData({ playing: true });
    audio.play(url);
    setTimeout(() => {
      this.setData({ playing: false });
    }, 1200);
  },

  goBack() {
    wx.navigateBack();
  }
});