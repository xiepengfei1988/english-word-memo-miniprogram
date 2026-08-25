const express = require("express");
const {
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
} = require("../controller/plan");

const router = express.Router();

// 修改计划：重置整套艾宾浩斯计划（清空旧记忆数据）
router.post("/reset", resetPlan);
// 登录选教材/切换教材后自动创建默认计划（幂等：教材相同不重建）
router.post("/ensure-default", ensureDefaultPlan);
// 首页计划统计
router.get("/summary", getPlanSummary);
// 选词页单元-单词树
router.get("/word-tree", getWordTree);
// 今日任务列表（mode=learn 新词+复习 / mode=review 仅复习）
router.get("/tasks", getPlanTasks);
// 单题四选一选项（浏览模式自测）
router.get("/quiz/question", getQuestion);
// 答题提交（后端判题；practice=true 自测不更新记忆）
router.post("/quiz/answer", submitAnswer);
// 断点保存 / 清除
router.post("/breakpoint", saveBreakpoint);
router.post("/breakpoint/clear", clearBreakpoint);
// 单元词汇表页单元统计
router.get("/unit-stats", getUnitStats);
// 档位与间隔配置
router.get("/config", getConfig);

module.exports = router;
