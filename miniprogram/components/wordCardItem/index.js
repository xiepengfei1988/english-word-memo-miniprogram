const audio = require("../../utils/audio");
const { envConfig } = require("../../utils/env");

function resolveMediaUrl(rawUrl) {
  if (!rawUrl) return "";
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  const base = envConfig.ossBaseUrl || "";
  const path = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`;
  return `${base}${path}`;
}

Component({
  options: {
    styleIsolation: "apply-shared"
  },
  properties: {
    wordItem: {
      type: Object,
      value: {}
    }
  },

  data: {
    playing: false,
    sentencePlaying: false,
    imageUrl: "",
    _autoPlayTimer: null
  },

  lifetimes: {
    ready() {
      const imgUrl = this.data.wordItem && this.data.wordItem.imgUrl;
      this.setData({
        imageUrl: resolveMediaUrl(imgUrl) || "/images/word-demo.jpg"
      });
    },
    detached() {
      const timer = this.data._autoPlayTimer;
      if (timer) {
        clearTimeout(timer);
      }
    }
  },

  observers: {
    "wordItem.id": function () {
      this.setData({ playing: false });
      // 切换单词时自动触发播放
      this.triggerAutoPlay();
    },
    "wordItem.imgUrl": function (imgUrl) {
      this.setData({
        imageUrl: resolveMediaUrl(imgUrl) || "/images/word-demo.jpg"
      });
    }
  },

  methods: {
    playAudio(silent) {
      const url = resolveMediaUrl(this.data.wordItem.audioUrl);
      if (!url) {
        if (!silent) {
          wx.showToast({ title: "暂无音频", icon: "none" });
        }
        return;
      }
      this.setData({ playing: true });
      audio.play(url);
      setTimeout(() => {
        this.setData({ playing: false });
      }, 1200);
    },

    playSentenceAudio() {
      const url = resolveMediaUrl(this.data.wordItem.sentenceAudioUrl);
      if (!url) {
        wx.showToast({ title: "暂无例句音频", icon: "none" });
        return;
      }
      this.setData({ sentencePlaying: true });
      audio.play(url);
      setTimeout(() => {
        this.setData({ sentencePlaying: false });
      }, 2000);
    },

    // 页面加载/切换单词时自动播放当前单词发音，由用户点击触发，兼容iOS
    triggerAutoPlay() {
      const timer = this.data._autoPlayTimer;
      if (timer) {
        clearTimeout(timer);
      }
      const newTimer = setTimeout(() => {
        this.playAudio(true);
      }, 300);
      this.setData({ _autoPlayTimer: newTimer });
    },

    onImageError(error) {
      console.error("word image load error:", this.data.imageUrl, error);
      this.setData({
        imageUrl: "/images/word-demo.jpg"
      });
    }
  }
});
