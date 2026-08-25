const progressList = [];

function getUserId(req) {
  if (!req) return "anonymous";
  const auth = req.headers.authorization || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (token) return token;
  return (req.body && req.body.userId) || (req.query && req.query.userId) || "anonymous";
}

function buildKey(userId, version, stage, grade, term, unit) {
  return [userId, version, stage, grade, term, unit].join("::");
}

function markLearned(req, { version, stage, grade, term, unit, wordId }) {
  const userId = getUserId(req);
  const record = {
    userId,
    version,
    stage,
    grade,
    term,
    unit,
    wordId,
    learnedAt: new Date().toISOString()
  };
  const exists = progressList.find(
    (item) =>
      item.userId === userId &&
      item.version === version &&
      item.stage === stage &&
      item.grade === grade &&
      item.term === term &&
      item.unit === unit &&
      String(item.wordId) === String(wordId)
  );
  if (!exists) {
    progressList.push(record);
  }
  return record;
}

function getUnitProgress(req, { version, stage, grade, term, unit }) {
  const userId = getUserId(req);
  return progressList.filter(
    (item) =>
      item.userId === userId &&
      item.version === version &&
      item.stage === stage &&
      item.grade === grade &&
      item.term === term &&
      item.unit === unit
  );
}

function getBookProgress(req, { version, stage, grade, term }) {
  const userId = getUserId(req);
  return progressList.filter(
    (item) =>
      item.userId === userId &&
      item.version === version &&
      item.stage === stage &&
      item.grade === grade &&
      item.term === term
  );
}

module.exports = {
  markLearned,
  getUnitProgress,
  getBookProgress
};
