Page({
  onLoad() {
    setTimeout(() => {
      wx.reLaunch({
        url: "/pages/login/index"
      });
    }, 2000);
  }
});
