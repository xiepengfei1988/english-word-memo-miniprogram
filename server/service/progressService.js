const progressModel = require("../model/progressModel");
const wordModel = require("../model/wordModel");

async function markWordLearned(req, payload) {
  const { version, stage, grade, term, unit, wordId } = payload;
  if (!version || !stage || !grade || !term || !unit || wordId === undefined) {
    throw new Error("参数不完整");
  }
  return progressModel.markLearned(req, { version, stage, grade, term, unit, wordId });
}

async function getUnitProgress(req, { version, stage, grade, term, unit }) {
  const records = progressModel.getUnitProgress(req, { version, stage, grade, term, unit });
  const wordResult = await wordModel.listAdminWords({ version, stage, grade, term, unit });
  const words = wordResult.data || [];
  const total = words.length;
  const learnedWordIds = new Set(records.map((item) => String(item.wordId)));
  const learned = learnedWordIds.size;
  return {
    unit,
    total,
    learned,
    isCompleted: total > 0 && learned >= total,
    learnedWordIds: Array.from(learnedWordIds)
  };
}

async function getBookUnitProgress(req, { version, stage, grade, term, units }) {
  if (!Array.isArray(units)) {
    throw new Error("units 必须是数组");
  }
  const list = await Promise.all(
    units.map((unit) => getUnitProgress(req, { version, stage, grade, term, unit }))
  );
  return list;
}

module.exports = {
  markWordLearned,
  getUnitProgress,
  getBookUnitProgress
};
