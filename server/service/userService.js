const { getUserProfile } = require("../model/userModel");

async function loginByWechat() {
  return getUserProfile();
}

async function getProfile() {
  return getUserProfile();
}

module.exports = { loginByWechat, getProfile };
