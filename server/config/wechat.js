const { envConfig } = require("./env");

const wechatConfig = {
  appId: envConfig.wechatAppId,
  appSecret: envConfig.wechatAppSecret
};

module.exports = { wechatConfig };
