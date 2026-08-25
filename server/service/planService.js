const planModel = require("../model/planModel");
const wordModel = require("../model/wordModel");
const wordService = require("./wordService");
const bookModel = require("../model/bookModel");
const { listAdminWords } = require("../model/wordModel");

// 艾宾浩斯复习间隔（天）：level 1-5 答对后下一次复习间隔
const REVIEW_INTERVALS = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 };
// 每日新词档位（PRD 固定档位，不允许自定义）
const DAILY_COUNT_OPTIONS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
// 干扰释义兜底词库（词池内释义不足 3 个时使用）
const FALLBACK_MEANINGS = [
  "苹果", "学校", "老师", "学生", "书", "朋友", "家庭", "颜色",
  "动物", "食物", "运动", "音乐", "天气", "季节", "身体", "衣服",
  "数字", "时间", "城市", "旅行", "快乐", "美丽", "勇敢", "聪明"
];

function todayStr() {
  // 统一使用东八区日期，避免服务器时区差异影响跨天判断
  const now = new Date(Date.now() + 8 * 3600 * 1000);
  return now.toISOString().slice(0, 10);
}

function addDays(dateStr, days) {
  const date = new Date(`${dateStr}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function daysBetween(fromStr, toStr) {
  const from = new Date(`${fromStr}T00:00:00Z`).getTime();
  const to = new Date(`${toStr}T00:00:00Z`).getTime();
  return Math.round((to - from) / 86400000);
}

function calcEstimateDays(totalWords, dailyCount) {
  const base = totalWords < dailyCount ? 1 : Math.ceil(totalWords / dailyCount);
  return base + 30;
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// 获取教材下全部单词（按单元顺序 + sort 排序）
async function getBookWords(book) {
  const result = await listAdminWords(
    {
      version: book.version,
      stage: book.stage,
      grade: book.grade,
      term: book.term
    },
    1,
    5000
  );
  const words = result.data || [];
  words.sort((a, b) => {
    const unitA = String(a.unit || "");
    const unitB = String(b.unit || "");
    if (unitA !== unitB) return unitA.localeCompare(unitB, "zh-CN", { numeric: true });
    const sortA = typeof a.sort === "number" ? a.sort : Number.MAX_SAFE_INTEGER;
    const sortB = typeof b.sort === "number" ? b.sort : Number.MAX_SAFE_INTEGER;
    if (sortA !== sortB) return sortA - sortB;
    return Number(a.id) - Number(b.id);
  });
  return words;
}

function sameBook(plan, book) {
  return (
    plan.version === book.version &&
    plan.stage === book.stage &&
    String(plan.grade) === String(book.grade) &&
    plan.term === book.term
  );
}

// 惰性跨天处理：断点过期作废、遗留新词数组刷新
async function normalizePlan(plan) {
  const today = todayStr();
  let changed = false;
  if (plan.breakpointDate && plan.breakpointDate < today) {
    plan.todayBreakpoint = null;
    plan.breakpointDate = null;
    plan.breakpointContext = null;
    changed = true;
  }
  const memories = await planModel.getMemories(plan.userId);
  const memoryMap = new Map(memories.map((m) => [String(m.wordId), m]));
  const pending = [];
  plan.planWordIds.forEach((wordId) => {
    const record = memoryMap.get(String(wordId));
    if (record && record.memoryLevel === 0 && record.assignedDate && record.assignedDate < today) {
      pending.push(Number(wordId));
    }
  });
  const pendingStr = JSON.stringify(pending);
  const oldStr = JSON.stringify(plan.pendingNewWordIds || []);
  if (pendingStr !== oldStr) {
    plan.pendingNewWordIds = pending;
    changed = true;
  }
  if (changed) {
    await planModel.savePlan(plan);
  }
  return { plan, memories, memoryMap };
}

// 计算今日任务（新词队列 + 复习队列 + 遗留数）
function buildDailyTasks(plan, memories, memoryMap) {
  const today = todayStr();
  const startDate = plan.startDate || today;
  const planDays = Math.max(1, daysBetween(startDate, today) + 1);
  const cumulative = Math.min(planDays * plan.dailyNewCount, plan.planWordIds.length);

  const newWords = [];
  let pendingCount = 0;
  for (let i = 0; i < cumulative; i += 1) {
    const wordId = plan.planWordIds[i];
    const record = memoryMap.get(String(wordId));
    if (!record || record.memoryLevel > 0 || record.isMastered) continue;
    newWords.push(Number(wordId));
    if (record.assignedDate && record.assignedDate < today) {
      pendingCount += 1;
    }
  }

  const reviewWords = [];
  memories.forEach((record) => {
    if (record.memoryLevel < 1 || record.isMastered) return;
    if (!record.nextReviewDate || record.nextReviewDate > today) return;
    if (!plan.planWordIds.includes(Number(record.wordId))) return;
    reviewWords.push(Number(record.wordId));
  });
  reviewWords.sort((a, b) => {
    const ra = memoryMap.get(String(a));
    const rb = memoryMap.get(String(b));
    const da = ra && ra.nextReviewDate ? ra.nextReviewDate : "9999-12-31";
    const db = rb && rb.nextReviewDate ? rb.nextReviewDate : "9999-12-31";
    if (da !== db) return da < db ? -1 : 1;
    return plan.planWordIds.indexOf(a) - plan.planWordIds.indexOf(b);
  });

  return { newWords, reviewWords, pendingCount };
}

// 为单词生成四选一选项（正确释义 + 3 个干扰项，去重、乱序）
function buildOptions(word, poolWords) {
  const correct = String(word.meaning || "").trim();
  const candidates = new Set();
  const poolShuffled = shuffle(poolWords);
  for (const item of poolShuffled) {
    const meaning = String(item.meaning || "").trim();
    if (!meaning || meaning === correct || candidates.has(meaning)) continue;
    candidates.add(meaning);
    if (candidates.size >= 3) break;
  }
  if (candidates.size < 3) {
    for (const meaning of shuffle(FALLBACK_MEANINGS)) {
      if (!meaning || meaning === correct || candidates.has(meaning)) continue;
      candidates.add(meaning);
      if (candidates.size >= 3) break;
    }
  }
  const options = shuffle([correct, ...Array.from(candidates).slice(0, 3)]);
  return options;
}

// ========== 对外业务方法 ==========

// 创建/重置计划（修改计划页确认、切换教材默认计划共用）
async function resetPlan(userId, { planWordIds, dailyNewCount, book }) {
  if (!Array.isArray(planWordIds) || planWordIds.length === 0) {
    throw new Error("计划词池不能为空");
  }
  if (!DAILY_COUNT_OPTIONS.includes(Number(dailyNewCount))) {
    throw new Error("每日新词数量不合法");
  }
  const today = todayStr();
  await planModel.deletePlan(userId);
  await planModel.deleteMemories(userId);
  const plan = {
    userId,
    version: book.version,
    stage: book.stage,
    grade: book.grade,
    term: book.term,
    planWordIds: planWordIds.map(Number),
    dailyNewCount: Number(dailyNewCount),
    pendingNewWordIds: [],
    todayBreakpoint: null,
    breakpointDate: null,
    breakpointContext: null,
    startDate: today,
    createTime: new Date()
  };
  await planModel.savePlan(plan);
  await planModel.initMemories(userId, plan.planWordIds, today);
  return getSummary(userId, book);
}

// 确保默认计划存在（登录选教材/切换教材后调用；教材相同则不重建）
async function ensureDefaultPlan(userId, book) {
  const exist = await planModel.getPlan(userId);
  if (exist && sameBook(exist, book) && exist.planWordIds.length) {
    return getSummary(userId, book);
  }
  const words = await getBookWords(book);
  const planWordIds = words.map((item) => Number(item.id));
  if (!planWordIds.length) {
    // 教材暂无单词：建立空词池计划，首页展示空状态引导修改计划
    const today = todayStr();
    await planModel.deletePlan(userId);
    await planModel.deleteMemories(userId);
    await planModel.savePlan({
      userId,
      version: book.version,
      stage: book.stage,
      grade: book.grade,
      term: book.term,
      planWordIds: [],
      dailyNewCount: 5,
      pendingNewWordIds: [],
      todayBreakpoint: null,
      breakpointDate: null,
      breakpointContext: null,
      startDate: today,
      createTime: new Date()
    });
    return getSummary(userId, book);
  }
  return resetPlan(userId, { planWordIds, dailyNewCount: 5, book });
}

// 首页计划统计
async function getSummary(userId, book) {
  const plan = await planModel.getPlan(userId);
  const bookInfo = await getBookMeta(book);
  if (!plan || !plan.planWordIds.length) {
    return {
      hasPlan: false,
      planEmpty: true,
      book: bookInfo,
      todayNewCount: 0,
      todayReviewCount: 0,
      pendingCount: 0,
      learnedCount: 0,
      remainCount: 0,
      totalWords: plan ? plan.planWordIds.length : 0,
      dailyNewCount: plan ? plan.dailyNewCount : 5,
      estimateDays: 0
    };
  }
  const normalized = await normalizePlan(plan);
  const { newWords, reviewWords, pendingCount } = buildDailyTasks(
    normalized.plan,
    normalized.memories,
    normalized.memoryMap
  );
  const learnedCount = normalized.plan.planWordIds.filter((wordId) => {
    const record = normalized.memoryMap.get(String(wordId));
    return record && record.memoryLevel > 0;
  }).length;

  return {
    hasPlan: true,
    planEmpty: false,
    book: bookInfo,
    todayNewCount: newWords.length,
    todayReviewCount: reviewWords.length,
    pendingCount,
    learnedCount,
    remainCount: plan.planWordIds.length - learnedCount,
    totalWords: plan.planWordIds.length,
    dailyNewCount: plan.dailyNewCount,
    estimateDays: calcEstimateDays(plan.planWordIds.length, plan.dailyNewCount)
  };
}

async function getBookMeta(book) {
  const books = await bookModel.getAllBooks();
  const target = books.find(
    (item) =>
      item.version === book.version &&
      item.stage === book.stage &&
      String(item.grade) === String(book.grade) &&
      item.term === book.term
  );
  return {
    version: book.version,
    stage: book.stage,
    grade: book.grade,
    term: book.term,
    cover: target ? target.cover || "" : ""
  };
}

// 选词页单元-单词树（附带当前计划勾选状态）
async function getWordTree(userId, book) {
  const units = await bookModel.findBookUnits(book.version, book.stage, book.grade, book.term);
  const words = await getBookWords(book);
  const plan = await planModel.getPlan(userId);
  const selectedSet = new Set(plan ? plan.planWordIds.map(String) : []);
  const byUnit = new Map();
  words.forEach((word) => {
    const unitName = word.unit || "";
    if (!byUnit.has(unitName)) byUnit.set(unitName, []);
    byUnit.get(unitName).push(word);
  });
  const populated = await wordService.populateWordMedia(words);
  const mediaMap = new Map(populated.map((item) => [String(item.id), item]));
  const tree = units.map((unit) => {
    const unitWords = byUnit.get(unit.unitName) || [];
    return buildTreeUnit(unit.unitName, unitWords, selectedSet, mediaMap);
  });
  // 兜底：单词表存在但教材单元配置缺失的单元，追加展示，避免选词遗漏
  const knownUnits = new Set(tree.map((item) => item.unitName));
  byUnit.forEach((unitWords, unitName) => {
    if (!knownUnits.has(unitName)) {
      tree.push(buildTreeUnit(unitName, unitWords, selectedSet, mediaMap));
    }
  });
  return tree;
}

function buildTreeUnit(unitName, unitWords, selectedSet, mediaMap) {
  return {
    unitName,
    wordCount: unitWords.length,
    words: unitWords.map((word) => {
      const media = mediaMap.get(String(word.id)) || {};
      return {
        id: Number(word.id),
        word: word.word,
        phonetic: word.phonetic || "",
        meaning: word.meaning || "",
        audioUrl: media.audioUrl || "",
        checked: selectedSet.has(String(word.id))
      };
    })
  };
}

// 任务列表（确认页 + 断点信息）
async function getTasks(userId, book, mode) {
  const plan = await planModel.getPlan(userId);
  if (!plan || !plan.planWordIds.length) {
    throw new Error("当前没有学习计划，请先修改计划选择单词");
  }
  const normalized = await normalizePlan(plan);
  const { newWords, reviewWords } = buildDailyTasks(
    normalized.plan,
    normalized.memories,
    normalized.memoryMap
  );
  const allIds = [...newWords, ...reviewWords];
  const wordMap = new Map();
  for (const wordId of allIds) {
    const word = await wordModel.getWordById(wordId);
    if (word) wordMap.set(String(wordId), word);
  }
  const poolWords = [];
  for (const wordId of plan.planWordIds) {
    const word = await wordModel.getWordById(wordId);
    if (word) poolWords.push(word);
  }
  const finalPlan = normalized.plan;
  const includeNew = mode !== "review";
  const newTasks = includeNew
    ? await Promise.all(
        newWords.map(async (wordId) => {
          const word = wordMap.get(String(wordId));
          return buildTaskWord(word, wordId, "new", poolWords);
        })
      )
    : [];
  const reviewTasks = await Promise.all(
    reviewWords.map(async (wordId) => {
      const word = wordMap.get(String(wordId));
      return buildTaskWord(word, wordId, "review", poolWords);
    })
  );

  const hasBreakpoint =
    !!finalPlan.todayBreakpoint && finalPlan.breakpointDate === todayStr() && !!finalPlan.breakpointContext;

  return {
    mode: includeNew ? "learn" : "review",
    newWords: newTasks,
    reviewWords: reviewTasks,
    stats: {
      newTotal: newTasks.length,
      reviewTotal: reviewTasks.length
    },
    breakpoint: hasBreakpoint ? finalPlan.breakpointContext : null
  };
}

async function buildTaskWord(word, wordId, type, poolWords) {
  const [media] = await wordService.populateWordMedia(word ? [word] : []);
  return {
    id: Number(wordId),
    type,
    word: media ? media.word : "",
    phonetic: media ? media.phonetic || "" : "",
    meaning: media ? media.meaning || "" : "",
    tip: media ? media.tip || "" : "",
    sentence: media ? media.sentence || "" : "",
    sentenceTranslation: media ? media.sentenceTranslation || "" : "",
    imgUrl: media ? media.imgUrl || "" : "",
    audioUrl: media ? media.audioUrl || "" : "",
    sentenceAudioUrl: media ? media.sentenceAudioUrl || "" : "",
    options: buildOptions(media || { meaning: "" }, poolWords)
  };
}

// 单题选项（浏览模式自测考核用）
async function getQuizQuestion(userId, wordId, book) {
  const word = await wordModel.getWordById(wordId);
  if (!word) {
    throw new Error("单词不存在");
  }
  let poolWords = [];
  const plan = await planModel.getPlan(userId);
  if (plan && plan.planWordIds.length) {
    for (const id of plan.planWordIds) {
      const item = await wordModel.getWordById(id);
      if (item) poolWords.push(item);
    }
  } else {
    poolWords = await getBookWords(book);
  }
  return buildTaskWord(word, wordId, "practice", poolWords);
}

// 答题提交（后端判题，禁止前端传答案；practice 自测不更新记忆）
async function submitAnswer(userId, wordId, answer, practice) {
  const word = await wordModel.getWordById(wordId);
  if (!word) {
    throw new Error("单词不存在");
  }
  const correctText = String(word.meaning || "").trim();
  const isCorrect = String(answer || "").trim() === correctText;
  if (!isCorrect || practice) {
    return { correct: isCorrect, memoryLevel: null, nextReviewDate: null, mastered: false };
  }
  const memories = await planModel.getMemories(userId);
  const record = memories.find((item) => String(item.wordId) === String(wordId));
  const today = todayStr();
  // 同一天内已答对过（如重新开始后重学）：记忆等级当日只晋升一次，避免跳过复习节点
  if (record && record.lastStudyDate === today) {
    return {
      correct: true,
      memoryLevel: record.memoryLevel,
      nextReviewDate: record.nextReviewDate,
      mastered: record.isMastered
    };
  }
  const currentLevel = record ? record.memoryLevel : 0;
  const nextLevel = currentLevel + 1;
  let nextReviewDate = null;
  let mastered = false;
  if (nextLevel >= 5) {
    mastered = true;
    nextLevel = 5;
    nextReviewDate = null;
  } else {
    nextReviewDate = addDays(today, REVIEW_INTERVALS[nextLevel]);
  }
  await planModel.updateMemory(userId, wordId, {
    memoryLevel: nextLevel,
    nextReviewDate,
    lastStudyDate: today,
    isMastered: mastered
  });
  return { correct: true, memoryLevel: nextLevel, nextReviewDate, mastered };
}

// 保存断点（任务模式退出学习时调用）
async function saveBreakpoint(userId, context) {
  const plan = await planModel.getPlan(userId);
  if (!plan) {
    throw new Error("当前没有学习计划");
  }
  const today = todayStr();
  plan.todayBreakpoint = context && context.wordId ? Number(context.wordId) : null;
  plan.breakpointDate = plan.todayBreakpoint ? today : null;
  plan.breakpointContext = plan.todayBreakpoint ? context : null;
  await planModel.savePlan(plan);
  return { saved: true };
}

// 清除断点（完成学习结算后调用）
async function clearBreakpoint(userId) {
  const plan = await planModel.getPlan(userId);
  if (!plan) return { cleared: true };
  plan.todayBreakpoint = null;
  plan.breakpointDate = null;
  plan.breakpointContext = null;
  await planModel.savePlan(plan);
  return { cleared: true };
}

// 单元词汇表页：各单元单词总数 + 记忆口径已学数
async function getUnitStats(userId, book) {
  const units = await bookModel.findBookUnits(book.version, book.stage, book.grade, book.term);
  const words = await getBookWords(book);
  const memories = await planModel.getMemories(userId);
  const memoryMap = new Map(memories.map((m) => [String(m.wordId), m]));
  return units.map((unit) => {
    const unitWords = words.filter((item) => item.unit === unit.unitName);
    const learned = unitWords.filter((item) => {
      const record = memoryMap.get(String(item.id));
      return record && record.memoryLevel > 0;
    }).length;
    return {
      unitName: unit.unitName,
      total: unitWords.length,
      learned
    };
  });
}

module.exports = {
  DAILY_COUNT_OPTIONS,
  REVIEW_INTERVALS,
  ensureDefaultPlan,
  resetPlan,
  getSummary,
  getWordTree,
  getTasks,
  getQuizQuestion,
  submitAnswer,
  saveBreakpoint,
  clearBreakpoint,
  getUnitStats,
  calcEstimateDays
};
