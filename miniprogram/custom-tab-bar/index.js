const TAB_LIST = [
  { pagePath: "/pages/index/index", text: "首页" },
  { pagePath: "/pages/wordBook/index", text: "生词本" }
];

Component({
  options: {
    styleIsolation: "apply-shared"
  },

  data: {
    selected: 0,
    hidden: false
  },

  attached() {
    this.syncSelected();
  },

  methods: {
    switchTab(event) {
      const index = Number(event.currentTarget.dataset.index);
      const item = TAB_LIST[index];
      if (!item) return;

      wx.switchTab({ url: item.pagePath });
      this.setData({ selected: index });
    },

    syncSelected() {
      const pages = getCurrentPages();
      if (!pages.length) return;
      const route = pages[pages.length - 1].route;
      const index = TAB_LIST.findIndex((item) => item.pagePath.replace(/^\//, "") === route);
      if (index >= 0) {
        this.setData({ selected: index });
      }
    }
  }
});
