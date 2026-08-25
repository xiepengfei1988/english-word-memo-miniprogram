const { isGuestMode, setMode, requireLogin } = require("../../utils/auth");
const { getLoginStorage, setLoginStorage } = require("../../utils/storage");
const { envConfig } = require("../../utils/env");

const DEFAULT_BOOK = {
  version: "人教PEP",
  stage: "小学",
  grade: 6,
  term: "上册"
};

const DEFAULT_SUMMARY = {
  hasPlan: false,
  planEmpty: true,
  book: { cover: "" },
  todayNewCount: 0,
  todayReviewCount: 0,
  pendingCount: 0,
  learnedCount: 0,
  remainCount: 0,
  totalWords: 0,
  dailyNewCount: 5,
  estimateDays: 0
};

function getBookInfo() {
  return {
    version: getLoginStorage("bookVersion") || DEFAULT_BOOK.version,
    stage: getLoginStorage("bookStage") || DEFAULT_BOOK.stage,
    grade: getLoginStorage("bookGrade") || DEFAULT_BOOK.grade,
    term: getLoginStorage("bookTerm") || DEFAULT_BOOK.term
  };
}

function formatGrade(grade) {
  if (grade === undefined || grade === null) return "";
  if (/^\d+$/.test(String(grade))) {
    return `${grade}年级`;
  }
  return String(grade);
}

function formatBookTitle(book) {
  return `${book.version} ${book.stage}${formatGrade(book.grade)}${book.term}`;
}

Page({
  data: {
    guestMode: true,
    bookTitle: "",
    termText: "",
    summary: DEFAULT_SUMMARY,
    planEmpty: true,
    learnDisabled: true,
    reviewDisabled: true,
    defaultCover: "/images/word-demo.jpg",
    showPicker: false,
    showResumeModal: false,
    statusBarHeight: 20,
    navHeight: 44,
    taskPayload: null
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0, hidden: false });
    }

    const guestMode = isGuestMode();
    const hasSelectedBook = getLoginStorage("hasSelectedBook") === true || getLoginStorage("hasSelectedBook") === "true";
    const sysInfo = wx.getSystemInfoSync();

    if (!guestMode && !getLoginStorage("userId")) {
      setLoginStorage("userId", `u_${Date.now()}_${Math.floor(Math.random() * 1000)}`);
    }

    const book = getBookInfo();
    this.setData({
      guestMode,
      bookTitle: formatBookTitle(book),
      termText: `${book.stage}${formatGrade(book.grade)} · ${book.term}`,
      statusBarHeight: sysInfo.statusBarHeight || 20,
      navHeight: 44
    });

    if (guestMode) {
      this.setData({
        summary: { ...DEFAULT_SUMMARY },
        planEmpty: true,
        learnDisabled: true,
        reviewDisabled: true
      });
      return;
    }

    if (!hasSelectedBook) {
      this.setData({ showPicker: true });
      this.setTabBarHidden(true);
      return;
    }
    this.setTabBarHidden(false);
    this.loadSummary();
  },

  loadSummary() {
    const userId = getLoginStorage("userId");
    const book = getBookInfo();
    wx.request({
      url: `${envConfig.baseUrl}/plans/summary`,
      method: "GET",
      data: { userId, ...book },
      success: (res) => {
        const result = res.data || {};
        if (result.success && result.data) {
          if (result.data.planEmpty) {
            // 无计划/空词池：自动创建默认计划（幂等，教材相同不重建）
            this.ensureDefaultPlan();
            return;
          }
          this.applySummary(result.data);
        } else {
          wx.showToast({ title: result.message || "计划数据加载失败", icon: "none" });
        }
      },
      fail: () => {
        wx.showToast({ title: "计划数据加载失败", icon: "none" });
      }
    });
  },

  ensureDefaultPlan() {
    const userId = getLoginStorage("userId");
    const book = getBookInfo();
    wx.request({
      url: `${envConfig.baseUrl}/plans/ensure-default`,
      method: "POST",
      data: { userId, ...book },
      success: (res) => {
        const result = res.data || {};
        if (result.success && result.data) {
          this.applySummary(result.data);
        }
      },
      fail: () => {
        wx.showToast({ title: "默认计划创建失败", icon: "none" });
      }
    });
  },

  applySummary(summary) {
    const learnDisabled = summary.todayNewCount + summary.pendingCount <= 0;
    const reviewDisabled = summary.todayReviewCount <= 0;
    this.setData({ summary, planEmpty: !!summary.planEmpty, learnDisabled, reviewDisabled });
  },

  setTabBarHidden(hidden) {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ hidden });
    }
  },

  openBookPicker() {
    if (this.data.guestMode) {
      wx.showToast({ title: "游客模式不可切换教材", icon: "none" });
      return;
    }
    this.setData({ showPicker: true });
    this.setTabBarHidden(true);
  },

  onPickerConfirm(event) {
    const { version, stage, grade, term } = event.detail;
    setLoginStorage("bookVersion", version);
    setLoginStorage("bookStage", stage);
    setLoginStorage("bookGrade", grade);
    setLoginStorage("bookTerm", term);
    setLoginStorage("hasSelectedBook", true);

    this.setData({
      showPicker: false,
      bookTitle: formatBookTitle({ version, stage, grade, term }),
      termText: `${stage}${formatGrade(grade)} · ${term}`
    });
    this.setTabBarHidden(false);
    // 切换教材：后端自动清空旧计划并生成新教材默认计划（教材相同则不重建）
    this.ensureDefaultPlan();
    wx.showToast({ title: "教材切换成功", icon: "success" });
  },

  onPickerCancel() {
    this.setData({ showPicker: false });
    this.setTabBarHidden(false);
  },

  onCoverError() {
    this.setData({ "summary.book.cover": "" });
  },

  stopTap() {},

  // ===== 今日任务入口 =====
  onLearnTap() {
    if (this.data.guestMode) {
      requireLogin({ message: "登录后即可开始学习" });
      return;
    }
    if (this.data.learnDisabled) {
      wx.showToast({ title: "今日暂无新词任务", icon: "none" });
      return;
    }
    this.fetchTasks("learn");
  },

  onReviewTap() {
    if (this.data.guestMode) {
      requireLogin({ message: "登录后即可开始复习" });
      return;
    }
    if (this.data.reviewDisabled) {
      wx.showToast({ title: "今日暂无到期复习任务", icon: "none" });
      return;
    }
    this.fetchTasks("review");
  },

  fetchTasks(mode) {
    const userId = getLoginStorage("userId");
    const book = getBookInfo();
    wx.showLoading({ title: "任务加载中", mask: true });
    wx.request({
      url: `${envConfig.baseUrl}/plans/tasks`,
      method: "GET",
      data: { userId, mode, ...book },
      success: (res) => {
        wx.hideLoading();
        const result = res.data || {};
        if (!result.success) {
          wx.showToast({ title: result.message || "任务加载失败", icon: "none" });
          return;
        }
        const data = result.data;
        if (mode === "learn" && data.breakpoint) {
          this.setData({ taskPayload: data, showResumeModal: true });
          return;
        }
        this.goTaskConfirm(mode, data, null);
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: "任务加载失败", icon: "none" });
      }
    });
  },

  // 用断点保存的当日完整任务队列重建 payload
  // 说明：/plans/tasks 每次动态计算会排除当日已答对的单词（memoryLevel>0），
  // 重新拉取会导致队列前移错位；断点 context 中保存的 taskWords 才是当日完整队列（PRD 2.4）
  buildResumePayload(payload, breakpoint) {
    const taskWords = breakpoint && Array.isArray(breakpoint.taskWords) ? breakpoint.taskWords : [];
    if (!taskWords.length) return payload;
    return {
      ...payload,
      newWords: taskWords.filter((w) => w.type !== "review"),
      reviewWords: taskWords.filter((w) => w.type === "review")
    };
  },

  onResumeConfirm() {
    // 继续学习：使用断点保存的当日完整队列，从断点位置接续（PRD 2.4）
    const payload = this.data.taskPayload;
    const breakpoint = payload.breakpoint;
    this.setData({ showResumeModal: false });
    this.goTaskConfirm("learn", this.buildResumePayload(payload, breakpoint), breakpoint);
  },

  onResumeCancel() {
    // 重新开始：丢弃断点，从头执行当日完整任务队列（PRD 2.4）
    const payload = this.data.taskPayload;
    const breakpoint = payload.breakpoint;
    const fullPayload = this.buildResumePayload(payload, breakpoint);
    const userId = getLoginStorage("userId");
    this.setData({ showResumeModal: false });
    wx.request({
      url: `${envConfig.baseUrl}/plans/breakpoint/clear`,
      method: "POST",
      data: { userId },
      complete: () => {
        this.goTaskConfirm("learn", fullPayload, null, true);
      }
    });
  },

  goTaskConfirm(mode, payload, resumeData, restart) {
    const app = getApp();
    // resumeData 为断点 context 对象（含 currentIndex）或 null
    app.globalData.planTaskPayload = { mode, ...payload, resume: resumeData };
    const query = [`mode=${mode}`];
    if (resumeData) query.push("resume=1");
    if (restart) query.push("restart=1");
    wx.navigateTo({ url: `/pages/taskConfirm/index?${query.join("&")}` });
  },

  // ===== 功能入口 =====
  goPlanEdit() {
    if (this.data.guestMode) {
      requireLogin({ message: "登录后即可修改学习计划" });
      return;
    }
    wx.navigateTo({ url: "/pages/planSelect/index" });
  },

  goUnitVocab() {
    wx.navigateTo({ url: "/pages/unitVocab/index" });
  },

  onComingSoon() {
    wx.showToast({ title: "敬请期待", icon: "none" });
  },

  goLogin() {
    wx.navigateTo({ url: "/pages/login/index" });
  }
});
