const { success } = require("../utils/response");
const progressService = require("../service/progressService");

async function markLearned(req, res, next) {
  try {
    const data = await progressService.markWordLearned(req, req.body);
    res.json(success(data, "记录成功"));
  } catch (error) {
    next(error);
  }
}

async function unitProgress(req, res, next) {
  try {
    const data = await progressService.getUnitProgress(req, req.query);
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function bookUnitProgress(req, res, next) {
  try {
    const query = req.query;
    const rawUnits = query.units || query["units[]"] || "";
    let units = [];
    if (Array.isArray(rawUnits)) {
      units = rawUnits;
    } else if (typeof rawUnits === "string" && rawUnits.includes(",")) {
      units = rawUnits.split(",").map((item) => item.trim()).filter(Boolean);
    } else if (rawUnits) {
      units = [rawUnits];
    }
    const book = {
      version: query.version,
      stage: query.stage,
      grade: query.grade,
      term: query.term
    };
    const data = await progressService.getBookUnitProgress(req, {
      ...book,
      units
    });
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

module.exports = { markLearned, unitProgress, bookUnitProgress };
