const { success, fail } = require("../utils/response");
const {
  toggleFavorite: modelToggleFavorite,
  getFavoriteWordIds,
  isFavorite
} = require("../model/favoriteModel");
const { getWordById } = require("../model/wordModel");
const { populateWordMedia } = require("../service/wordService");

async function toggleFavorite(req, res, next) {
  try {
    const { wordId } = req.body || {};
    if (!wordId) {
      res.status(400).json(fail("缺少单词ID", 400));
      return;
    }
    const result = modelToggleFavorite(req, wordId);
    res.json(success(result, result.isFavorite ? "已加入生词本" : "已取消收藏"));
  } catch (error) {
    next(error);
  }
}

async function getFavorites(req, res, next) {
  try {
    const ids = getFavoriteWordIds(req);
    res.json(success(ids));
  } catch (error) {
    next(error);
  }
}

async function getFavoriteWords(req, res, next) {
  try {
    const ids = getFavoriteWordIds(req);
    const words = [];
    for (const wordId of ids) {
      const word = await getWordById(wordId);
      if (word) {
        words.push({ ...word, isFavorite: true });
      }
    }
    const populated = await populateWordMedia(words);
    res.json(success(populated));
  } catch (error) {
    next(error);
  }
}

async function checkFavorite(req, res, next) {
  try {
    const { wordId } = req.query || {};
    if (!wordId) {
      res.status(400).json(fail("缺少单词ID", 400));
      return;
    }
    const result = isFavorite(req, wordId);
    res.json(success({ isFavorite: result }));
  } catch (error) {
    next(error);
  }
}

module.exports = {
  toggleFavorite,
  getFavorites,
  getFavoriteWords,
  checkFavorite
};
