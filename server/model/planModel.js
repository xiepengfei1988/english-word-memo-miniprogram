const { getPool } = require("../config/db");

// 内存兜底存储（无数据库模式）
const memoryPlans = new Map(); // userId -> plan
const memoryRecords = []; // { userId, wordId, memoryLevel, nextReviewDate, lastStudyDate, assignedDate, isMastered }

let tablesReady = null;

const PLAN_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS \`user_study_plan\` (
  \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`user_id\` VARCHAR(64) NOT NULL COMMENT '用户标识',
  \`version\` VARCHAR(64) NOT NULL DEFAULT '' COMMENT '教材版本',
  \`stage\` VARCHAR(32) NOT NULL DEFAULT '' COMMENT '学段',
  \`grade\` VARCHAR(16) NOT NULL DEFAULT '' COMMENT '年级',
  \`term\` VARCHAR(16) NOT NULL DEFAULT '' COMMENT '学期',
  \`plan_word_ids\` TEXT NOT NULL COMMENT '计划词池单词ID数组JSON',
  \`daily_new_count\` INT NOT NULL DEFAULT 5 COMMENT '每日新词数量',
  \`pending_new_word_ids\` TEXT COMMENT '遗留新词ID数组JSON',
  \`today_breakpoint\` BIGINT NULL COMMENT '当日断点单词ID',
  \`breakpoint_date\` DATE NULL COMMENT '断点产生日期，跨天作废',
  \`breakpoint_context\` TEXT COMMENT '断点上下文JSON（任务队列/位置）',
  \`start_date\` DATE NULL COMMENT '计划起始日期(东八区)，用于每日新词分配推算',
  \`create_time\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`update_time\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uk_user\` (\`user_id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='艾宾浩斯用户学习计划表'`;

const MEMORY_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS \`user_word_memory\` (
  \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`user_id\` VARCHAR(64) NOT NULL COMMENT '用户标识',
  \`word_id\` BIGINT NOT NULL COMMENT '单词ID',
  \`memory_level\` INT NOT NULL DEFAULT 0 COMMENT '记忆等级 0初学 1-5五轮复习',
  \`next_review_date\` DATE NULL COMMENT '下一次复习日期',
  \`last_study_date\` DATE NULL COMMENT '最近一次答对日期',
  \`assigned_date\` DATE NULL COMMENT '首次纳入新词分配队列日期',
  \`is_mastered\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否完成全套复习',
  \`create_time\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`update_time\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uk_user_word\` (\`user_id\`, \`word_id\`),
  KEY \`idx_user_review\` (\`user_id\`, \`next_review_date\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='艾宾浩斯用户单词记忆状态表'`;

async function ensureTables() {
  const pool = getPool();
  if (!pool) return;
  if (!tablesReady) {
    tablesReady = (async () => {
      await pool.query(PLAN_TABLE_SQL);
      await pool.query(MEMORY_TABLE_SQL);
    })();
  }
  return tablesReady;
}

function rowToPlan(row) {
  if (!row) return null;
  return {
    userId: row.user_id,
    version: row.version,
    stage: row.stage,
    grade: row.grade,
    term: row.term,
    planWordIds: safeParseArray(row.plan_word_ids),
    dailyNewCount: row.daily_new_count,
    pendingNewWordIds: safeParseArray(row.pending_new_word_ids),
    todayBreakpoint: row.today_breakpoint === null ? null : Number(row.today_breakpoint),
    breakpointDate: row.breakpoint_date ? String(row.breakpoint_date).slice(0, 10) : null,
    breakpointContext: safeParseObject(row.breakpoint_context),
    startDate: row.start_date ? String(row.start_date).slice(0, 10) : null,
    createTime: row.create_time,
    updateTime: row.update_time
  };
}

function memoryRowToRecord(row) {
  return {
    userId: row.user_id,
    wordId: Number(row.word_id),
    memoryLevel: row.memory_level,
    nextReviewDate: row.next_review_date ? String(row.next_review_date).slice(0, 10) : null,
    lastStudyDate: row.last_study_date ? String(row.last_study_date).slice(0, 10) : null,
    assignedDate: row.assigned_date ? String(row.assigned_date).slice(0, 10) : null,
    isMastered: !!row.is_mastered
  };
}

function safeParseArray(text) {
  if (Array.isArray(text)) return text.map(Number);
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed.map(Number) : [];
  } catch (e) {
    return [];
  }
}

function safeParseObject(text) {
  if (!text) return null;
  if (typeof text === "object") return text;
  try {
    return JSON.parse(text);
  } catch (e) {
    return null;
  }
}

async function getPlan(userId) {
  await ensureTables();
  const pool = getPool();
  if (!pool) {
    return memoryPlans.get(userId) || null;
  }
  const [rows] = await pool.execute("SELECT * FROM user_study_plan WHERE user_id = ?", [userId]);
  return rows.length ? rowToPlan(rows[0]) : null;
}

async function savePlan(plan) {
  await ensureTables();
  const pool = getPool();
  if (!pool) {
    memoryPlans.set(plan.userId, { ...plan });
    return plan;
  }
  const values = [
    plan.userId,
    plan.version,
    plan.stage,
    String(plan.grade),
    plan.term,
    JSON.stringify(plan.planWordIds || []),
    plan.dailyNewCount,
    JSON.stringify(plan.pendingNewWordIds || []),
    plan.todayBreakpoint === null || plan.todayBreakpoint === undefined ? null : Number(plan.todayBreakpoint),
    plan.breakpointDate || null,
    plan.breakpointContext ? JSON.stringify(plan.breakpointContext) : null,
    plan.startDate || null
  ];
  await pool.execute(
    `INSERT INTO user_study_plan
      (user_id, version, stage, grade, term, plan_word_ids, daily_new_count, pending_new_word_ids, today_breakpoint, breakpoint_date, breakpoint_context, start_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
      version = VALUES(version), stage = VALUES(stage), grade = VALUES(grade), term = VALUES(term),
      plan_word_ids = VALUES(plan_word_ids), daily_new_count = VALUES(daily_new_count),
      pending_new_word_ids = VALUES(pending_new_word_ids), today_breakpoint = VALUES(today_breakpoint),
      breakpoint_date = VALUES(breakpoint_date), breakpoint_context = VALUES(breakpoint_context),
      start_date = VALUES(start_date)`,
    values
  );
  return plan;
}

async function deletePlan(userId) {
  await ensureTables();
  const pool = getPool();
  if (!pool) {
    memoryPlans.delete(userId);
    return;
  }
  await pool.execute("DELETE FROM user_study_plan WHERE user_id = ?", [userId]);
}

async function deleteMemories(userId) {
  await ensureTables();
  const pool = getPool();
  if (!pool) {
    for (let i = memoryRecords.length - 1; i >= 0; i -= 1) {
      if (memoryRecords[i].userId === userId) {
        memoryRecords.splice(i, 1);
      }
    }
    return;
  }
  await pool.execute("DELETE FROM user_word_memory WHERE user_id = ?", [userId]);
}

async function initMemories(userId, wordIds, assignedDate) {
  await ensureTables();
  const pool = getPool();
  if (!pool) {
    wordIds.forEach((wordId) => {
      memoryRecords.push({
        userId,
        wordId: Number(wordId),
        memoryLevel: 0,
        nextReviewDate: null,
        lastStudyDate: null,
        assignedDate,
        isMastered: false
      });
    });
    return;
  }
  const batch = 200;
  for (let i = 0; i < wordIds.length; i += batch) {
    const chunk = wordIds.slice(i, i + batch);
    const placeholders = chunk.map(() => "(?, ?, 0, NULL, NULL, ?, 0)").join(", ");
    const params = [];
    chunk.forEach((wordId) => {
      params.push(userId, Number(wordId), assignedDate);
    });
    await pool.execute(
      `INSERT IGNORE INTO user_word_memory (user_id, word_id, memory_level, next_review_date, last_study_date, assigned_date, is_mastered)
       VALUES ${placeholders}`,
      params
    );
  }
}

async function getMemories(userId) {
  await ensureTables();
  const pool = getPool();
  if (!pool) {
    return memoryRecords.filter((item) => item.userId === userId);
  }
  const [rows] = await pool.execute(
    "SELECT * FROM user_word_memory WHERE user_id = ?",
    [userId]
  );
  return rows.map(memoryRowToRecord);
}

async function updateMemory(userId, wordId, fields) {
  await ensureTables();
  const pool = getPool();
  const payload = {
    memoryLevel: fields.memoryLevel,
    nextReviewDate: fields.nextReviewDate || null,
    lastStudyDate: fields.lastStudyDate || null,
    isMastered: fields.isMastered === undefined ? 0 : fields.isMastered ? 1 : 0
  };
  if (!pool) {
    const record = memoryRecords.find(
      (item) => item.userId === userId && String(item.wordId) === String(wordId)
    );
    if (record) {
      Object.assign(record, {
        memoryLevel: payload.memoryLevel,
        nextReviewDate: payload.nextReviewDate,
        lastStudyDate: payload.lastStudyDate,
        isMastered: !!payload.isMastered
      });
    } else {
      memoryRecords.push({
        userId,
        wordId: Number(wordId),
        memoryLevel: payload.memoryLevel,
        nextReviewDate: payload.nextReviewDate,
        lastStudyDate: payload.lastStudyDate,
        assignedDate: payload.lastStudyDate,
        isMastered: !!payload.isMastered
      });
    }
    return;
  }
  await pool.execute(
    `UPDATE user_word_memory
     SET memory_level = ?, next_review_date = ?, last_study_date = ?, is_mastered = ?
     WHERE user_id = ? AND word_id = ?`,
    [
      payload.memoryLevel,
      payload.nextReviewDate,
      payload.lastStudyDate,
      payload.isMastered,
      userId,
      Number(wordId)
    ]
  );
}

async function assignNewWords(userId, wordIds, assignedDate) {
  await ensureTables();
  const pool = getPool();
  if (!pool || !wordIds.length) {
    if (!wordIds.length) return;
    wordIds.forEach((wordId) => {
      const record = memoryRecords.find(
        (item) => item.userId === userId && String(item.wordId) === String(wordId)
      );
      if (record && !record.assignedDate) {
        record.assignedDate = assignedDate;
      }
    });
    return;
  }
  const placeholders = wordIds.map(() => "?").join(", ");
  await pool.execute(
    `UPDATE user_word_memory SET assigned_date = ?
     WHERE user_id = ? AND word_id IN (${placeholders}) AND assigned_date IS NULL`,
    [assignedDate, userId, ...wordIds.map(Number)]
  );
}

module.exports = {
  ensureTables,
  getPlan,
  savePlan,
  deletePlan,
  deleteMemories,
  initMemories,
  getMemories,
  updateMemory,
  assignNewWords
};
