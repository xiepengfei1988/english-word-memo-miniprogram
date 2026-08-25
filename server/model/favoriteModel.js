const favoriteList = [];

function getUserId(req) {
  if (!req) return "anonymous";
  const auth = req.headers.authorization || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (token) return token;
  return (req.body && req.body.userId) || (req.query && req.query.userId) || "anonymous";
}

function toggleFavorite(req, wordId) {
  const userId = getUserId(req);
  const index = favoriteList.findIndex(
    (item) => item.userId === userId && String(item.wordId) === String(wordId)
  );
  if (index >= 0) {
    favoriteList.splice(index, 1);
    return { isFavorite: false };
  }
  favoriteList.push({
    userId,
    wordId,
    createdAt: new Date().toISOString()
  });
  return { isFavorite: true };
}

function getFavoriteWordIds(req) {
  const userId = getUserId(req);
  return favoriteList
    .filter((item) => item.userId === userId)
    .map((item) => String(item.wordId));
}

function isFavorite(req, wordId) {
  const userId = getUserId(req);
  return favoriteList.some(
    (item) => item.userId === userId && String(item.wordId) === String(wordId)
  );
}

module.exports = { toggleFavorite, getFavoriteWordIds, isFavorite };
