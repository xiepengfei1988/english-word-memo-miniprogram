const { setMode } = require("../../utils/auth");
const { setLoginStorage } = require("../../utils/storage");

Page({
  data: {
    showPicker: false
  },

  handleWechatLogin() {
    setMode("login");
    const userId = `u_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    setLoginStorage("userId", userId);
    this.setData({ showPicker: true });
  },

  handleGuestMode() {
    setMode("guest");
    wx.reLaunch({
      url: "/pages/index/index"
    });
  },

  onPickerConfirm(event) {
    const { version, stage, grade, term } = event.detail;
    setLoginStorage("bookVersion", version);
    setLoginStorage("bookStage", stage);
    setLoginStorage("bookGrade", grade);
    setLoginStorage("bookTerm", term);
    setLoginStorage("hasSelectedBook", true);

    wx.showToast({
      title: "教材选择成功",
      icon: "success"
    });

    setTimeout(() => {
      wx.reLaunch({
        url: "/pages/index/index"
      });
    }, 800);
  },

  onPickerCancel() {
    this.setData({ showPicker: false });
  }
});
