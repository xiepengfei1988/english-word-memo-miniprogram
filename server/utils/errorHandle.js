﻿﻿﻿﻿const { fail } = require("./response");

function notFoundHandler(req, res) {
  res.status(404).json(fail("接口不存在", 404));
}

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || "服务器异常";
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).json(fail(message, status));
}

module.exports = { notFoundHandler, errorHandler };
