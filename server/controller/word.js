﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿const { success, fail } = require("../utils/response");
const wordService = require("../service/wordService");

async function getWords(req, res, next) {
  try {
    const { unitId, version, stage, grade, term, unit } = req.query || {};
    let data = [];
    if (version && stage && grade && term && unit) {
      const result = await wordService.getAdminWordList({
        version,
        stage,
        grade,
        term,
        unit,
        pageSize: 1000
      });
      data = result.data || [];
    } else {
      data = await wordService.getUnitWords(unitId || 1);
    }
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function getWord(req, res, next) {
  try {
    const data = await wordService.getWordDetail(req.params.wordId);
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function getWordBook(req, res, next) {
  try {
    const data = await wordService.getWordBook(req);
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function getAdminWords(req, res, next) {
  try {
    const data = await wordService.getAdminWordList(req.query);
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function createAdminWord(req, res, next) {
  try {
    const data = await wordService.addAdminWord(req.body);
    res.json(success(data, "单词新增成功"));
  } catch (error) {
    next(error);
  }
}

async function updateAdminWord(req, res, next) {
  try {
    const data = await wordService.editAdminWord(req.params.wordId, req.body);
    if (!data) {
      res.status(404).json(fail("单词不存在", 404));
      return;
    }
    res.json(success(data, "单词更新成功"));
  } catch (error) {
    next(error);
  }
}

async function deleteAdminWord(req, res, next) {
  try {
    await wordService.removeAdminWord(req.params.wordId);
    res.json(success(null, "单词删除成功"));
  } catch (error) {
    next(error);
  }
}

async function batchDeleteAdminWords(req, res, next) {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || !ids.length) {
      res.status(400).json(fail("请选择要删除的单词", 400));
      return;
    }
    await wordService.removeAdminWordsBatch(ids);
    res.json(success(null, "批量删除成功"));
  } catch (error) {
    next(error);
  }
}

async function sortAdminWordList(req, res, next) {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || !ids.length) {
      res.status(400).json(fail("参数不完整", 400));
      return;
    }
    await wordService.sortAdminWordList(ids);
    res.json(success(null, "排序已保存"));
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getWords,
  getWord,
  getWordBook,
  getAdminWords,
  createAdminWord,
  updateAdminWord,
  deleteAdminWord,
  batchDeleteAdminWords,
  sortAdminWordList
};
