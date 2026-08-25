function setLoginStorage(key, value) {
  try {
    wx.setStorageSync(key, value);
  } catch (error) {
    console.warn("set storage failed", error);
  }
}

function getLoginStorage(key) {
  try {
    return wx.getStorageSync(key);
  } catch (error) {
    return "";
  }
}

function removeStorage(key) {
  try {
    wx.removeStorageSync(key);
  } catch (error) {
    console.warn("remove storage failed", error);
  }
}

module.exports = {
  setLoginStorage,
  getLoginStorage,
  removeStorage
};
