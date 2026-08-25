const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const envConfig = {
  port: Number(process.env.PORT || 3000),
  appEnv: process.env.APP_ENV || "development",
  adminWebOrigin: process.env.ADMIN_WEB_ORIGIN || "http://localhost:8080",
  dbEnabled: String(process.env.DB_ENABLED || "false") === "true",
  dbHost: process.env.DB_HOST || "127.0.0.1",
  dbPort: Number(process.env.DB_PORT || 3306),
  dbName: process.env.DB_NAME || "english_word_memory",
  dbUser: process.env.DB_USER || "root",
  dbPassword: process.env.DB_PASSWORD || "",
  dbConnectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  redisEnabled: String(process.env.REDIS_ENABLED || "false") === "true",
  redisHost: process.env.REDIS_HOST || "127.0.0.1",
  redisPort: Number(process.env.REDIS_PORT || 6379),
  redisPassword: process.env.REDIS_PASSWORD || "",
  ossProvider: process.env.OSS_PROVIDER || "aliyun",
  ossRegion: process.env.OSS_REGION || "",
  ossBucket: process.env.OSS_BUCKET || "",
  ossAccessKeyId: process.env.OSS_ACCESS_KEY_ID || "",
  ossAccessKeySecret: process.env.OSS_ACCESS_KEY_SECRET || "",
  ossEndpoint: process.env.OSS_ENDPOINT || "",
  ossCdnBaseUrl: process.env.OSS_CDN_BASE_URL || "",
  wechatAppId: process.env.WECHAT_APPID || "",
  wechatAppSecret: process.env.WECHAT_APP_SECRET || "",
  demoVersion: process.env.DEMO_VERSION || "人教PEP",
  demoStage: process.env.DEMO_STAGE || "小学",
  demoGrade: Number(process.env.DEMO_GRADE || 6),
  demoTerm: process.env.DEMO_TERM || "上册",
  demoUnits: (process.env.DEMO_UNITS || "Unit1,Unit2,Unit3")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
};

module.exports = { envConfig };
