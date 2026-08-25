const { isGuestMode, requireLogin } = require("../../utils/auth");
const { getLoginStorage } = require("../../utils/storage");
const { envConfig } = require("../../utils/env");

function getBookLabel(word) {
  const { version = "", grade = "", term = "", unit = "" } = word || {};
  const numMap = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  const gradeChar = numMap[Number(grade)] || grade;
  const shortTerm = term.replace("上册", "上").replace("下册", "下");
  const shortUnit = (unit || "").replace(/\s+/g, "").replace(/^Unit/i, "U");
  return [version, `${gradeChar}${shortTerm}`, shortUnit].filter(Boolean).join("·");
}

Page({
  data: {
    guestMode: true,
    words: [],
    loading: false
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }

    const guestMode = isGuestMode();
    this.setData({ guestMode });

    if (!guestMode) {
      this.fetchFavoriteWords();
    } else {
      this.setData({ words: [] });
    }
  },

  fetchFavoriteWords() {
    const userId = getLoginStorage("userId");
    if (!userId) {
      this.setData({ words: [] });
      return;
    }

    this.setData({ loading: true });
    wx.request({
      url: `${envConfig.baseUrl}/words/collect`,
      method: "GET",
      data: { userId },
      success: (res) => {
        const result = res.data || {};
        if (result.success && Array.isArray(result.data)) {
          const words = result.data.map((item) => ({
            ...item,
            bookLabel: getBookLabel(item)
          }));
          this.setData({ words });
        } else {
          this.setData({ words: [] });
        }
      },
      fail: () => {
        wx.showToast({ title: "生词本加载失败", icon: "none" });
        this.setData({ words: [] });
      },
      complete: () => {
        this.setData({ loading: false });
      }
    });
  },

  goLogin() {
    requireLogin({ message: "登录后可查看生词本" });
  },

  goStudy() {
    wx.switchTab({ url: "/pages/index/index" });
  },

  unfavorite(event) {
    const wordId = event.currentTarget.dataset.id;
    const userId = getLoginStorage("userId");
    if (!userId || !wordId) return;

    wx.showModal({
      title: "取消收藏",
      content: "确定将该单词从生词本移除吗？",
      confirmColor: "#FF6B6B",
      success: (modalRes) => {
        if (!modalRes.confirm) return;

        const words = this.data.words.filter((item) => String(item.id) !== String(wordId));
        this.setData({ words });

        wx.request({
          url: `${envConfig.baseUrl}/favorites/toggle`,
          method: "POST",
          data: { userId, wordId },
          success: (res) => {
            const result = res.data || {};
            if (!result.success) {
              wx.showToast({ title: result.message || "操作失败", icon: "none" });
              this.fetchFavoriteWords();
              return;
            }
            wx.showToast({
              title: "已取消收藏",
              icon: "none"
            });
          },
          fail: () => {
            wx.showToast({ title: "网络异常，请重试", icon: "none" });
            this.fetchFavoriteWords();
          }
        });
      }
    });
  }
});
