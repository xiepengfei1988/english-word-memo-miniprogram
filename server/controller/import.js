const { success } = require("../utils/response");
const { importWords } = require("../service/importService");

async function importExcel(req, res, next) {
  try {
    const file = req.file;
    const data = file
      ? await importWords(file.buffer, file.originalname)
      : { total: 0, successCount: 0, errorCount: 0, errorRows: [] };
    res.json(success(data, "导入完成"));
  } catch (error) {
    next(error);
  }
}

module.exports = { importExcel };
