const { success, fail } = require("../utils/response");
const planService = require("../service/planService");

function getUserId(req) {
  const auth = req.headers.authorization || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (token) return token;
  return (req.body && req.body.userId) || (req.query && req.query.userId) || "";
}

function getBook(req) {
  const source = req.method === "GET" ? req.query : req.body;
  const { version, stage, grade, term } = source || {};
  if (!version || !stage || !grade || !term) {
    return null;
  }
  return { version, stage, grade, term };
}

async function resetPlan(req, res, next) {
  try {
    const userId = getUserId(req);
    const book = getBook(req);
    const { planWordIds, dailyNewCount } = req.body || {};
    if (!userId) {
      return res.status(400).json(fail("缺少用户标识", 400));
    }
    if (!book) {
      return res.status(400).json(fail("教材信息不完整", 400));
    }
    if (!Array.isArray(planWordIds) || !planWordIds.length) {
      return res.status(400).json(fail("请至少选择一个单词", 400));
    }
    const data = await planService.resetPlan(userId, {
      planWordIds,
      dailyNewCount,
      book
    });
    res.json(success(data, "学习计划已重置"));
  } catch (error) {
    next(error);
  }
}

async function ensureDefaultPlan(req, res, next) {
  try {
    const userId = getUserId(req);
    const book = getBook(req);
    if (!userId) {
      return res.status(400).json(fail("缺少用户标识", 400));
    }
    if (!book) {
      return res.status(400).json(fail("教材信息不完整", 400));
    }
    const data = await planService.ensureDefaultPlan(userId, book);
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function getPlanSummary(req, res, next) {
  try {
    const userId = getUserId(req);
    const book = getBook(req);
    if (!userId) {
      return res.status(400).json(fail("缺少用户标识", 400));
    }
    if (!book) {
      return res.status(400).json(fail("教材信息不完整", 400));
    }
    const data = await planService.getSummary(userId, book);
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function getWordTree(req, res, next) {
  try {
    const userId = getUserId(req);
    const book = getBook(req);
    if (!userId) {
      return res.status(400).json(fail("缺少用户标识", 400));
    }
    if (!book) {
      return res.status(400).json(fail("教材信息不完整", 400));
    }
    const data = await planService.getWordTree(userId, book);
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function getPlanTasks(req, res, next) {
  try {
    const userId = getUserId(req);
    const book = getBook(req);
    const mode = req.query.mode === "review" ? "review" : "learn";
    if (!userId) {
      return res.status(400).json(fail("缺少用户标识", 400));
    }
    if (!book) {
      return res.status(400).json(fail("教材信息不完整", 400));
    }
    const data = await planService.getTasks(userId, book, mode);
    res.json(success(data));
  } catch (error) {
    if (error.message && error.message.includes("学习计划")) {
      return res.status(400).json(fail(error.message, 400));
    }
    next(error);
  }
}

async function getQuestion(req, res, next) {
  try {
    const userId = getUserId(req);
    const book = getBook(req);
    const wordId = req.query.wordId;
    if (!wordId) {
      return res.status(400).json(fail("缺少单词ID", 400));
    }
    if (!book) {
      return res.status(400).json(fail("教材信息不完整", 400));
    }
    const data = await planService.getQuizQuestion(userId, wordId, book);
    res.json(success(data));
  } catch (error) {
    if (error.message && error.message.includes("不存在")) {
      return res.status(404).json(fail(error.message, 404));
    }
    next(error);
  }
}

async function submitAnswer(req, res, next) {
  try {
    const userId = getUserId(req);
    const { wordId, answer, practice } = req.body || {};
    if (!userId) {
      return res.status(400).json(fail("缺少用户标识", 400));
    }
    if (!wordId || answer === undefined || answer === null || answer === "") {
      return res.status(400).json(fail("参数不完整", 400));
    }
    const data = await planService.submitAnswer(userId, wordId, answer, !!practice);
    res.json(success(data));
  } catch (error) {
    if (error.message && error.message.includes("不存在")) {
      return res.status(404).json(fail(error.message, 404));
    }
    next(error);
  }
}

async function saveBreakpoint(req, res, next) {
  try {
    const userId = getUserId(req);
    const { context } = req.body || {};
    if (!userId) {
      return res.status(400).json(fail("缺少用户标识", 400));
    }
    if (!context || !context.wordId) {
      return res.status(400).json(fail("断点上下文不完整", 400));
    }
    const data = await planService.saveBreakpoint(userId, context);
    res.json(success(data));
  } catch (error) {
    if (error.message && error.message.includes("学习计划")) {
      return res.status(400).json(fail(error.message, 400));
    }
    next(error);
  }
}

async function clearBreakpoint(req, res, next) {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(400).json(fail("缺少用户标识", 400));
    }
    const data = await planService.clearBreakpoint(userId);
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function getUnitStats(req, res, next) {
  try {
    const userId = getUserId(req);
    const book = getBook(req);
    if (!userId) {
      return res.status(400).json(fail("缺少用户标识", 400));
    }
    if (!book) {
      return res.status(400).json(fail("教材信息不完整", 400));
    }
    const data = await planService.getUnitStats(userId, book);
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function getConfig(req, res) {
  res.json(
    success({
      dailyCountOptions: planService.DAILY_COUNT_OPTIONS,
      reviewIntervals: planService.REVIEW_INTERVALS
    })
  );
}

module.exports = {
  resetPlan,
  ensureDefaultPlan,
  getPlanSummary,
  getWordTree,
  getPlanTasks,
  getQuestion,
  submitAnswer,
  saveBreakpoint,
  clearBreakpoint,
  getUnitStats,
  getConfig
};
