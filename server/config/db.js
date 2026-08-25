﻿﻿﻿﻿const mysql = require("mysql2/promise");
const { envConfig } = require("./env");

let pool = null;

function getPool() {
  if (!envConfig.dbEnabled) {
    return null;
  }
  if (!pool) {
    pool = mysql.createPool({
      host: envConfig.dbHost,
      port: envConfig.dbPort,
      user: envConfig.dbUser,
      password: envConfig.dbPassword,
      database: envConfig.dbName,
      connectionLimit: envConfig.dbConnectionLimit,
      waitForConnections: true
    });
  }
  return pool;
}

module.exports = { getPool };
