const path = require("path");
const {
  getWordsByUnit,
  getWordById,
  getCollectedWords,
  listAdminWords,
  createAdminWord,
  updateAdminWord,
  deleteAdminWord,
  batchDeleteAdminWords,
  sortAdminWords
} = require("../model/wordModel");
const { getResources } = require("../model/resourceModel");
const { getFavoriteWordIds } = require("../model/favoriteModel");

function resolveResourceUrl(rawUrl) {
  if (!rawUrl) return "";
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  const fileName = path.basename(rawUrl);
  return `/static/${fileName}`;
}

async function populateWordMedia(words) {
  if (!Array.isArray(words) || !words.length) return words;
  const resources = await getResources({ status: "bound" });
  const imageMap = {};
  const audioMap = {};
  const sentenceAudioMap = {};
  resources.forEach((r) => {
    if (!r.boundWord) return;
    if (r.type === "image") imageMap[r.boundWord] = resolveResourceUrl(r.url);
    if (r.type === "audio") audioMap[r.boundWord] = resolveResourceUrl(r.url);
    if (r.type === "sentence_audio") sentenceAudioMap[r.boundWord] = resolveResourceUrl(r.url);
  });
  return words.map((w) => ({
    ...w,
    imgUrl: imageMap[w.word] || resolveResourceUrl(w.imgUrl) || "",
    audioUrl: audioMap[w.word] || resolveResourceUrl(w.audioUrl) || "",
    sentenceAudioUrl: sentenceAudioMap[w.word] || resolveResourceUrl(w.sentenceAudioUrl) || ""
  }));
}

async function getUnitWords(unitId) {
  const words = await getWordsByUnit(unitId);
  return populateWordMedia(words);
}

async function getWordDetail(wordId) {
  const word = await getWordById(wordId);
  if (!word) return null;
  const [populated] = await populateWordMedia([word]);
  return populated;
}

async function getWordBook(req) {
  const ids = getFavoriteWordIds(req);
  const words = [];
  for (const wordId of ids) {
    const word = await getWordById(wordId);
    if (word) {
      words.push({ ...word, isFavorite: true });
    }
  }
  return populateWordMedia(words);
}

async function getAdminWordList(query = {}) {
  const filters = {
    version: query.version || "",
    stage: query.stage || "",
    grade: query.grade || "",
    term: query.term || "",
    unit: query.unit || "",
    keyword: query.keyword || ""
  };
  const page = Math.max(1, Number(query.page) || 1);
  const pageSize = Math.max(1, Number(query.pageSize) || 20);
  const result = await listAdminWords(filters, page, pageSize);
  result.data = await populateWordMedia(result.data);
  return result;
}

async function countWordsByUnit(version, stage, grade, term, unit) {
  const result = await listAdminWords(
    { version, stage, grade, term, unit },
    1,
    1
  );
  return result.total || 0;
}

async function addAdminWord(payload) {
  return createAdminWord(payload);
}

async function editAdminWord(wordId, payload) {
  return updateAdminWord(wordId, payload);
}

async function removeAdminWord(wordId) {
  return deleteAdminWord(wordId);
}

async function removeAdminWordsBatch(wordIds) {
  return batchDeleteAdminWords(wordIds);
}

async function sortAdminWordList(ids) {
  return sortAdminWords(ids);
}

module.exports = {
  getUnitWords,
  getWordDetail,
  getWordBook,
  getAdminWordList,
  countWordsByUnit,
  addAdminWord,
  editAdminWord,
  removeAdminWord,
  removeAdminWordsBatch,
  sortAdminWordList,
  populateWordMedia
};
