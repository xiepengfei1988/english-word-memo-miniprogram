const { getPool } = require("../config/db");
const fs = require("fs");
const path = require("path");
const { isFileMatched } = require("../utils/matchFile");

let demoWords = [
  {
    id: 1,
    unitId: 1,
    version: "人教PEP",
    stage: "小学",
    grade: 6,
    term: "上册",
    unit: "Unit1",
    word: "library",
    meaning: "图书馆",
    phonetic: "/ˈlaɪbreri/",
    tip: "把单词和图书馆里一排排图书联想在一起。",
    sentence: "We read books in the library. 我们在图书馆读书。",
    imgUrl: "",
    audioUrl: "",
    sentenceAudioUrl: "",
    createdAt: Date.now()
  },
  {
    id: 2,
    unitId: 1,
    version: "人教PEP",
    stage: "小学",
    grade: 6,
    term: "上册",
    unit: "Unit1",
    word: "science museum",
    meaning: "科学博物馆",
    phonetic: "/ˈsaɪəns mjuːˈziːəm/",
    tip: "把 museum 想成满是展品的地方。",
    sentence: "I want to visit the science museum. 我想参观科学博物馆。",
    imgUrl: "",
    audioUrl: "",
    sentenceAudioUrl: "",
    createdAt: Date.now()
  },
  {
    id: 3,
    unitId: 1,
    version: "人教PEP",
    stage: "小学",
    grade: 3,
    term: "上册",
    unit: "Unit1",
    word: "ruler",
    meaning: "尺子",
    phonetic: "/ˈruːlər/",
    tip: "ru 发音像「入」，尺子放入书包。",
    sentence: "I have a ruler. 我有一把尺子。",
    imgUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20cute%20cartoon%20ruler%20for%20children%2C%20flat%20illustration%2C%20white%20background%2C%20bright%20colors&image_size=square",
    audioUrl: "",
    sentenceAudioUrl: "",
    createdAt: Date.now()
  },
  {
    id: 4,
    unitId: 1,
    version: "人教PEP",
    stage: "小学",
    grade: 3,
    term: "上册",
    unit: "Unit1",
    word: "eraser",
    meaning: "橡皮",
    phonetic: "/ɪˈreɪsər/",
    tip: "e-ra-ser 像“一擦净”，就是橡皮。",
    sentence: "This is my eraser. 这是我的橡皮。",
    imgUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20cute%20cartoon%20eraser%20for%20children%2C%20flat%20illustration%2C%20white%20background%2C%20pink%20and%20blue&image_size=square",
    audioUrl: "",
    sentenceAudioUrl: "",
    createdAt: Date.now()
  },
  {
    id: 5,
    unitId: 1,
    version: "人教PEP",
    stage: "小学",
    grade: 3,
    term: "上册",
    unit: "Unit1",
    word: "pencil",
    meaning: "铅笔",
    phonetic: "/ˈpensl/",
    tip: "pen 是钢笔，cil 像“细”，铅笔细细长长的。",
    sentence: "Show me your pencil. 给我看看你的铅笔。",
    imgUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20cute%20cartoon%20yellow%20pencil%20for%20children%2C%20flat%20illustration%2C%20white%20background&image_size=square",
    audioUrl: "",
    sentenceAudioUrl: "",
    createdAt: Date.now()
  },
  {
    id: 6,
    unitId: 2,
    version: "人教PEP",
    stage: "小学",
    grade: 3,
    term: "上册",
    unit: "Unit2",
    word: "red",
    meaning: "红色",
    phonetic: "/red/",
    tip: "red 发音像“热的”，火是红色的。",
    sentence: "I like red. 我喜欢红色。",
    imgUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20cute%20cartoon%20red%20apple%20for%20children%2C%20flat%20illustration%2C%20white%20background&image_size=square",
    audioUrl: "",
    sentenceAudioUrl: "",
    createdAt: Date.now()
  },
  {
    id: 7,
    unitId: 2,
    version: "人教PEP",
    stage: "小学",
    grade: 3,
    term: "上册",
    unit: "Unit2",
    word: "green",
    meaning: "绿色",
    phonetic: "/ɡriːn/",
    tip: "gree 像“草地”，草地是绿色的。",
    sentence: "The grass is green. 草是绿色的。",
    imgUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20cute%20cartoon%20green%20grass%20and%20leaf%20for%20children%2C%20flat%20illustration%2C%20white%20background&image_size=square",
    audioUrl: "",
    sentenceAudioUrl: "",
    createdAt: Date.now()
  },
  {
    id: 8,
    unitId: 3,
    version: "人教PEP",
    stage: "小学",
    grade: 3,
    term: "上册",
    unit: "Unit3",
    word: "cat",
    meaning: "猫",
    phonetic: "/kæt/",
    tip: "ca 像“擦”，猫喜欢擦脸。",
    sentence: "Look at the cat. 看那只猫。",
    imgUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20cute%20cartoon%20white%20cat%20sitting%20for%20children%2C%20flat%20illustration%2C%20white%20background&image_size=square",
    audioUrl: "",
    sentenceAudioUrl: "",
    createdAt: Date.now()
  },
  {
    id: 9,
    unitId: 3,
    version: "人教PEP",
    stage: "小学",
    grade: 3,
    term: "上册",
    unit: "Unit3",
    word: "dog",
    meaning: "狗",
    phonetic: "/dɔːɡ/",
    tip: "do 像“做”，狗会做很多动作。",
    sentence: "I have a dog. 我有一只狗。",
    imgUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=A%20cute%20cartoon%20happy%20dog%20for%20children%2C%20flat%20illustration%2C%20white%20background&image_size=square",
    audioUrl: "",
    sentenceAudioUrl: "",
    createdAt: Date.now()
  }
];
let nextId = 10;

// 内存模式下从外部备份文件预加载单词（持久化，重启不丢）
// 备份文件由 server/data 目录下的 words_backup_*.json 提供（如 words_backup_g4.json）
function loadWordBackups() {
  const fs = require("fs");
  const path = require("path");
  const dataDir = path.join(__dirname, "..", "data");
  let files = [];
  try {
    files = fs.readdirSync(dataDir).filter((f) => /^words_backup_.+\.json$/.test(f));
  } catch (e) {
    return;
  }
  const existingKeys = new Set(
    demoWords.map((w) => normalizeKey(w, `unit=${w.unit}`))
  );
  files.forEach((file) => {
    try {
      const raw = fs.readFileSync(path.join(dataDir, file), "utf8");
      const rows = JSON.parse(raw);
      if (!Array.isArray(rows)) return;
      const clean = rows.filter(
        (w) =>
          w &&
          typeof w.word === "string" &&
          w.word &&
          typeof w.grade !== "undefined"
      );
      // 按词的完整上下文去重，避免与内建 demo 及多份备份重复
      const seen = new Set();
      clean.forEach((w) => {
        const key = normalizeKey(w, `unit=${w.unit}`);
        if (existingKeys.has(key)) return;
        if (seen.has(key)) return;
        seen.add(key);
        existingKeys.add(key);
        demoWords.push({
          id: nextId++,
          unitId: 0,
          version: w.version || "",
          stage: w.stage || "",
          grade: Number(w.grade),
          term: w.term || "",
          unit: w.unit || "",
          word: w.word,
          meaning: w.meaning || "",
          phonetic: w.phonetic || "",
          tip: w.tip || "",
          sentence: w.sentence || "",
          imgUrl: w.imgUrl || "",
          audioUrl: w.audioUrl || "",
          sentenceAudioUrl: w.sentenceAudioUrl || "",
          sort: typeof w.sort === "number" ? w.sort : 0,
          createdAt: w.createdAt || Date.now()
        });
      });
      console.log(`[wordModel] 已从备份加载 ${clean.length} 条单词 (${file})`);
    } catch (e) {
      console.error(`[wordModel] 加载备份失败 ${file}:`, e.message);
    }
  });
}
loadWordBackups();

function normalizeKey(w, extra) {
  return `${normalizeText(w.version || "")}|${normalizeText(w.stage || "")}|${normalizeText(String(w.grade || ""))}|${normalizeText(w.term || "")}|${extra || ""}|${normalizeText(w.word || "")}`;
}

async function getWordsByUnit(unitId) {
  return demoWords
    .filter((item) => String(item.unitId) === String(unitId))
    .sort((a, b) => {
      const sortA = typeof a.sort === "number" ? a.sort : Number.MAX_SAFE_INTEGER;
      const sortB = typeof b.sort === "number" ? b.sort : Number.MAX_SAFE_INTEGER;
      if (sortA !== sortB) return sortA - sortB;
      return a.id - b.id;
    });
}

async function getWordById(wordId) {
  return demoWords.find((item) => String(item.id) === String(wordId)) || null;
}

async function getCollectedWords() {
  return demoWords.slice(0, 1);
}

// 归一化比较：去除首尾及内部所有空白字符，兼容"人教 PEP"/"人教PEP"/"人教 pEP"等命名差异
function normalizeText(value) {
  return String(value == null ? "" : value).replace(/\s+/g, "").toLowerCase();
}

function matchFilters(item, filters) {
  const target = (field) => normalizeText(item[field]);
  const filter = (field) => (filters[field] ? normalizeText(filters[field]) : "");
  if (filter("version") && target("version") !== filter("version")) return false;
  if (filter("stage") && target("stage") !== filter("stage")) return false;
  if (filter("grade") && target("grade") !== filter("grade")) return false;
  if (filter("term") && target("term") !== filter("term")) return false;
  if (filter("unit") && target("unit") !== filter("unit")) return false;
  if (filters.keyword && !item.word.toLowerCase().includes(filters.keyword.toLowerCase())) return false;
  return true;
}

async function listAdminWords(filters = {}, page = 1, pageSize = 20) {
  const pool = getPool();
  if (!pool) {
    const list = demoWords.filter((item) => matchFilters(item, filters));
    list.sort((a, b) => {
      const sortA = typeof a.sort === "number" ? a.sort : Number.MAX_SAFE_INTEGER;
      const sortB = typeof b.sort === "number" ? b.sort : Number.MAX_SAFE_INTEGER;
      if (sortA !== sortB) return sortA - sortB;
      return a.id - b.id;
    });
    const total = list.length;
    const start = (page - 1) * pageSize;
    const data = list.slice(start, start + pageSize);
    return { total, page, pageSize, data };
  }
  const conditions = [];
  const params = [];
  if (filters.version) {
    conditions.push("version = ?");
    params.push(filters.version);
  }
  if (filters.stage) {
    conditions.push("stage = ?");
    params.push(filters.stage);
  }
  if (filters.grade) {
    conditions.push("grade = ?");
    params.push(filters.grade);
  }
  if (filters.term) {
    conditions.push("term = ?");
    params.push(filters.term);
  }
  if (filters.unit) {
    conditions.push("unit = ?");
    params.push(filters.unit);
  }
  if (filters.keyword) {
    conditions.push("word LIKE ?");
    params.push(`%${filters.keyword}%`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const countSql = `SELECT COUNT(*) AS total FROM words ${where}`;
  const [countRows] = await pool.execute(countSql, params);
  const total = countRows[0].total;
  const dataSql = `SELECT * FROM words ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  const [rows] = await pool.execute(dataSql, [...params, pageSize, (page - 1) * pageSize]);
  return { total, page, pageSize, data: rows };
}

async function createAdminWord(payload) {
  const pool = getPool();
  if (!pool) {
    const exists = demoWords.some(
      (item) =>
        item.version === payload.version &&
        item.stage === payload.stage &&
        String(item.grade) === String(payload.grade) &&
        item.term === payload.term &&
        item.unit === payload.unit &&
        item.word.toLowerCase() === payload.word.toLowerCase()
    );
    if (exists) {
      throw new Error("该单元下已存在相同单词");
    }
    const sameUnit = demoWords.filter(
      (item) =>
        item.version === payload.version &&
        item.stage === payload.stage &&
        String(item.grade) === String(payload.grade) &&
        item.term === payload.term &&
        item.unit === payload.unit
    );
    const maxSort = sameUnit.reduce((max, item) => (typeof item.sort === "number" ? Math.max(max, item.sort) : max), 0);
    const record = {
      id: nextId++,
      ...payload,
      imgUrl: payload.imgUrl || "",
      audioUrl: payload.audioUrl || "",
      sort: maxSort + 1,
      createdAt: Date.now()
    };
    demoWords.push(record);
    return record;
  }
  const checkSql = `SELECT id FROM words WHERE version = ? AND stage = ? AND grade = ? AND term = ? AND unit = ? AND LOWER(word) = LOWER(?)`;
  const [exists] = await pool.execute(checkSql, [
    payload.version,
    payload.stage,
    payload.grade,
    payload.term,
    payload.unit,
    payload.word
  ]);
  if (exists.length) {
    throw new Error("该单元下已存在相同单词");
  }
  const fields = Object.keys(payload);
  const placeholders = fields.map(() => "?").join(", ");
  const values = fields.map((key) => payload[key]);
  const sql = `INSERT INTO words (${fields.join(", ")}) VALUES (${placeholders})`;
  const [result] = await pool.execute(sql, values);
  return { id: result.insertId, ...payload };
}

async function updateAdminWord(wordId, payload) {
  const pool = getPool();
  if (!pool) {
    const index = demoWords.findIndex((item) => String(item.id) === String(wordId));
    if (index === -1) return null;
    demoWords[index] = { ...demoWords[index], ...payload };
    return demoWords[index];
  }
  const fields = Object.keys(payload);
  if (!fields.length) return null;
  const setClause = fields.map((key) => `${key} = ?`).join(", ");
  const values = fields.map((key) => payload[key]);
  const sql = `UPDATE words SET ${setClause} WHERE id = ?`;
  await pool.execute(sql, [...values, wordId]);
  return { id: wordId, ...payload };
}

async function deleteAdminWord(wordId) {
  const pool = getPool();
  if (!pool) {
    const index = demoWords.findIndex((item) => String(item.id) === String(wordId));
    if (index === -1) return false;
    demoWords.splice(index, 1);
    return true;
  }
  await pool.execute("DELETE FROM words WHERE id = ?", [wordId]);
  return true;
}

async function batchDeleteAdminWords(wordIds) {
  const pool = getPool();
  if (!pool) {
    const ids = wordIds.map(String);
    demoWords = demoWords.filter((item) => !ids.includes(String(item.id)));
    return true;
  }
  const placeholders = wordIds.map(() => "?").join(", ");
  await pool.execute(`DELETE FROM words WHERE id IN (${placeholders})`, wordIds);
  return true;
}

async function sortAdminWords(ids) {
  const pool = getPool();
  if (!pool) {
    const map = new Map(demoWords.map((item) => [String(item.id), item]));
    ids.forEach((id, index) => {
      const item = map.get(String(id));
      if (item) {
        item.sort = index + 1;
      }
    });
    return true;
  }
  // 真实数据库模式：按顺序更新 sort
  for (let i = 0; i < ids.length; i += 1) {
    await pool.execute("UPDATE words SET sort = ? WHERE id = ?", [i + 1, ids[i]]);
  }
  return true;
}

async function matchWordByFileName(fileName) {
  const pool = getPool();
  if (!pool) {
    return demoWords.find((item) => isFileMatched(fileName, item.word)) || null;
  }
  const [rows] = await pool.execute("SELECT * FROM words");
  return rows.find((item) => isFileMatched(fileName, item.word)) || null;
}

async function batchCreateAdminWords(rows) {
  const pool = getPool();
  if (!pool) {
    let inserted = 0;
    let duplicated = 0;
    const records = [];
    rows.forEach((row, index) => {
      const exists = demoWords.some(
        (item) =>
          item.version === row.version &&
          item.stage === row.stage &&
          String(item.grade) === String(row.grade) &&
          item.term === row.term &&
          item.unit === row.unit &&
          item.word.toLowerCase() === String(row.word).toLowerCase()
      );
      if (exists) {
        duplicated += 1;
        return;
      }
      const record = {
        id: nextId++,
        version: String(row.version || "").trim(),
        stage: String(row.stage || "").trim(),
        grade: Number(row.grade),
        term: String(row.term || "").trim(),
        unit: String(row.unit || "").trim(),
        word: String(row.word).trim(),
        meaning: String(row.meaning || "").trim(),
        phonetic: String(row.phonetic || "").trim(),
        tip: String(row.tip || "").trim(),
        sentence: String(row.sentence || "").trim(),
        imgUrl: "",
        audioUrl: "",
        sort: index + 1,
        createdAt: Date.now()
      };
      demoWords.push(record);
      records.push(record);
      inserted += 1;
    });
    return { inserted, duplicated, records };
  }
  // 真实数据库模式由调用方逐条插入或使用事务批量插入
  let inserted = 0;
  for (const row of rows) {
    await createAdminWord(row);
    inserted += 1;
  }
  return { inserted, duplicated: 0, records: [] };
}

module.exports = {
  getWordsByUnit,
  getWordById,
  getCollectedWords,
  listAdminWords,
  createAdminWord,
  updateAdminWord,
  deleteAdminWord,
  batchDeleteAdminWords,
  batchCreateAdminWords,
  sortAdminWords,
  matchWordByFileName
};
