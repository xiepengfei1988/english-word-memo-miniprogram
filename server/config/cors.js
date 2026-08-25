const { envConfig } = require("./env");

const corsOptions = {
  origin(origin, callback) {
    const allowList = [envConfig.adminWebOrigin, undefined, null];
    if (allowList.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true
};

module.exports = { corsOptions };
