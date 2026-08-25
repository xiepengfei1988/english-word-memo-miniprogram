﻿﻿﻿﻿const { success } = require("../utils/response");
const userService = require("../service/userService");

async function login(req, res, next) {
  try {
    const data = await userService.loginByWechat(req.body);
    res.json(success(data, "登录成功"));
  } catch (error) {
    next(error);
  }
}

async function profile(req, res, next) {
  try {
    const data = await userService.getProfile();
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

module.exports = { login, profile };
