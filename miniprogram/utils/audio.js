const audioContext = wx.createInnerAudioContext();

audioContext.onError((error) => {
  console.error("audio play error:", error);
  wx.showToast({ title: "音频播放失败", icon: "none" });
});

audioContext.onEnded(() => {
  console.log("audio play ended");
});

function play(url) {
  if (!url) {
    wx.showToast({
      title: "暂无音频资源",
      icon: "none"
    });
    return;
  }
  console.log("audio play url:", url);
  audioContext.stop();
  audioContext.src = url;
  audioContext.play();
}

function stop() {
  audioContext.stop();
}

module.exports = { play, stop };
