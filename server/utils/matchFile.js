﻿﻿﻿﻿﻿﻿function normalizeKeyword(value = "") {
  const baseName = String(value).trim().replace(/\.[a-z0-9]+$/i, "");
  const beforeUnderline = baseName.split("_")[0];
  return beforeUnderline.toLowerCase().replace(/[\s-]+/g, "");
}

// 例句音频匹配：去掉 _sent 后缀后匹配单词
function normalizeSentenceAudioKeyword(value = "") {
  const baseName = String(value).trim().replace(/\.[a-z0-9]+$/i, "");
  const cleanedName = baseName.replace(/_sent$/i, "");
  return cleanedName.toLowerCase().replace(/[\s-]+/g, "");
}

function isFileMatched(fileName, word) {
  return normalizeKeyword(fileName) === normalizeKeyword(word);
}

// 例句音频匹配：文件名需包含 _sent，且去掉后能匹配单词
function isSentenceAudioMatched(fileName, word) {
  const baseName = String(fileName).trim().replace(/\.[a-z0-9]+$/i, "").toLowerCase();
  if (!baseName.endsWith("_sent")) return false;
  return normalizeSentenceAudioKeyword(fileName) === normalizeKeyword(word);
}

module.exports = { normalizeKeyword, isFileMatched, normalizeSentenceAudioKeyword, isSentenceAudioMatched };
