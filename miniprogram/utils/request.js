const { envConfig } = require("./env");
const { isGuestMode } = require("./auth");

function request(options = {}) {
  if (options.auth && isGuestMode()) {
    return Promise.reject(new Error("guest_blocked"));
  }
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${envConfig.baseUrl}${options.url}`,
      method: options.method || "GET",
      data: options.data || {},
      success(res) {
        resolve(res.data);
      },
      fail(error) {
        reject(error);
      }
    });
  });
}

module.exports = { request };
