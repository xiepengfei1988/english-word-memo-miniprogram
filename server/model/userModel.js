async function getUserProfile() {
  return {
    id: 1,
    nickname: "演示用户",
    avatar: "",
    lastVersionId: 1,
    lastUnitId: 1,
    lastWordId: 1
  };
}

module.exports = { getUserProfile };
