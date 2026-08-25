﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿const { success, fail } = require("../utils/response");
const { saveUploadedFiles, listResources, deleteResource } = require("../service/resourceService");

async function uploadResources(req, res, next) {
  try {
    const data = await saveUploadedFiles(req.files || []);
    res.json(success(data, "上传成功"));
  } catch (error) {
    next(error);
  }
}

async function getResources(req, res, next) {
  try {
    const filters = {
      type: req.query.type,
      keyword: req.query.keyword,
      status: req.query.status
    };
    Object.keys(filters).forEach((key) => {
      if (!filters[key]) delete filters[key];
    });
    const data = await listResources(filters);
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function removeResource(req, res, next) {
  try {
    const { id } = req.params;
    if (!id) {
      res.status(400).json(fail("参数不完整", 400));
      return;
    }
    const result = await deleteResource(id);
    if (!result) {
      res.status(404).json(fail("素材不存在", 404));
      return;
    }
    res.json(success(null, "删除成功"));
  } catch (error) {
    next(error);
  }
}

module.exports = { uploadResources, getResources, removeResource };
