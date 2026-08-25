const path = require("path");
const fs = require("fs-extra");
const { normalizeKeyword, normalizeSentenceAudioKeyword } = require("../utils/matchFile");

const uploadDir = path.join(__dirname, "..", "upload");
const { getResources, addMockResource, bindResourceToWord, deleteMockResource } = require("../model/resourceModel");
const { matchWordByFileName, updateAdminWord } = require("../model/wordModel");

async function saveUploadedFiles(files = []) {
  const results = [];
  for (const file of files) {
    const fileName = path.basename(file.path);
    const staticUrl = `/static/${fileName}`;
    const baseName = file.originalname.replace(/\.[^.]+$/, "").toLowerCase();
    const isSentenceAudio = baseName.endsWith("_sent");
    const keyword = isSentenceAudio
      ? normalizeSentenceAudioKeyword(file.originalname)
      : normalizeKeyword(file.originalname);
    const meta = {
      name: file.originalname,
      keyword,
      localPath: file.path,
      staticUrl,
      size: file.size
    };
    const resource = await addMockResource(meta);
    const matchedWord = await matchWordByFileName(keyword);
    if (matchedWord) {
      await bindResourceToWord(resource.id, matchedWord.word);
      let field;
      if (resource.type === "image") {
        field = "imgUrl";
      } else if (resource.type === "sentence_audio") {
        field = "sentenceAudioUrl";
      } else {
        field = "audioUrl";
      }
      await updateAdminWord(matchedWord.id, { [field]: staticUrl });
      resource.status = "bound";
      resource.boundWord = matchedWord.word;
    }
    results.push(resource);
  }
  return results;
}

async function listResources(filters = {}) {
  await fs.ensureDir(path.join(__dirname, "..", "upload"));
  return getResources(filters);
}

async function deleteResource(resourceId) {
  const resource = await deleteMockResource(resourceId);
  if (!resource) return false;
  const fileName = resource.url ? path.basename(resource.url) : path.basename(resource.name);
  const localPath = path.join(uploadDir, fileName);
  if (fs.existsSync(localPath)) {
    try {
      fs.unlinkSync(localPath);
    } catch (error) {
      console.error("delete resource file error:", error.message);
    }
  }
  if (resource.boundWord) {
    let field;
    if (resource.type === "image") {
      field = "imgUrl";
    } else if (resource.type === "sentence_audio") {
      field = "sentenceAudioUrl";
    } else {
      field = "audioUrl";
    }
    const word = await matchWordByFileName(resource.name);
    if (word) {
      await updateAdminWord(word.id, { [field]: "" });
    }
  }
  return true;
}

module.exports = { saveUploadedFiles, listResources, deleteResource };
