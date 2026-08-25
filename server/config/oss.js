﻿﻿﻿﻿const OSS = require("ali-oss");
const { envConfig } = require("./env");

function createOssClient() {
  if (!envConfig.ossAccessKeyId || !envConfig.ossAccessKeySecret || !envConfig.ossBucket) {
    return null;
  }
  return new OSS({
    region: envConfig.ossRegion,
    bucket: envConfig.ossBucket,
    accessKeyId: envConfig.ossAccessKeyId,
    accessKeySecret: envConfig.ossAccessKeySecret,
    endpoint: envConfig.ossEndpoint || undefined,
    secure: true
  });
}

module.exports = { createOssClient };
