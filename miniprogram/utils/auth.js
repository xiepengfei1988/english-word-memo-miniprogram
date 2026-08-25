function getAppInstance() {
  return getApp();
}

function setMode(mode) {
  getAppInstance().globalData.userMode = mode;
}

function isGuestMode() {
  return getAppInstance().globalData.userMode !== "login";
}

function requireLogin(options = {}) {
  if (isGuestMode()) {
    wx.showToast({
      title: options.message || "游客模式不可用",
      icon: "none"
    });
    if (options.redirect !== false) {
      wx.navigateTo({ url: "/pages/login/index" });
    }
    return false;
  }
  return true;
}

module.exports = {
  setMode,
  isGuestMode,
  requireLogin
};
