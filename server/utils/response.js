function success(data = {}, message = "ok") {
  return {
    success: true,
    message,
    data,
    timestamp: Date.now()
  };
}

function fail(message = "error", code = 500, details = null) {
  return {
    success: false,
    message,
    code,
    details,
    timestamp: Date.now()
  };
}

module.exports = { success, fail };
