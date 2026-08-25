const { parseImportBuffer, validateImportRows } = require("../utils/csvParse");
const { saveImportResult } = require("../model/importModel");
const { batchCreateAdminWords } = require("../model/wordModel");

async function importWords(fileBuffer, fileName = "") {
  const rows = await parseImportBuffer(fileBuffer, fileName);
  const validatedRows = validateImportRows(rows);
  const successRows = validatedRows.filter((item) => item.isValid);
  const errorRows = validatedRows.filter((item) => !item.isValid);

  let inserted = 0;
  let duplicated = 0;
  if (successRows.length) {
    const result = await batchCreateAdminWords(successRows.map((item) => item.row));
    inserted = result.inserted;
    duplicated = result.duplicated;
  }

  return saveImportResult({
    total: validatedRows.length,
    successCount: inserted,
    errorCount: errorRows.length + duplicated,
    duplicated,
    errorRows: errorRows.concat(
      duplicated > 0 ? [{ rowNumber: 0, message: `${duplicated} 条重复数据已跳过` }] : []
    )
  });
}

module.exports = { importWords };
