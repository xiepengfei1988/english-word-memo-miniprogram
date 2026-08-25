App({
  globalData: {
    userMode: "guest",
    selectedBook: {
      version: "人教PEP",
      stage: "小学",
      grade: 6,
      term: "上册"
    },
    lastWordId: 1,
    planTaskPayload: null
  },
  onLaunch() {
    this.globalData.userMode = "guest";
  }
});
