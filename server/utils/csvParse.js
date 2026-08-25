const path = require("path");
const csv = require("csv-parser");
const XLSX = require("xlsx");
const { Readable } = require("stream");

const REQUIRED_FIELDS = [
  "version",
  "stage",
  "grade",
  "term",
  "unit",
  "word",
  "meaning",
  "phonetic",
  "tip",
  "sentence"
];

function parseCsvBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const rows = [];
    Readable.from(buffer)
      .pipe(csv())
      .on("data", (row) => rows.push(row))
      .on("end", () => resolve(rows))
      .on("error", reject);
  });
}

function parseExcelBuffer(buffer) {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    return [];
  }
  return XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
    defval: ""
  });
}

async function parseImportBuffer(buffer, fileName = "") {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === ".xlsx" || ext === ".xls") {
    return parseExcelBuffer(buffer);
  }
  return parseCsvBuffer(buffer);
}

function validateImportRows(rows) {
  return rows.map((row, index) => {
    const missingFields = REQUIRED_FIELDS.filter((field) => !String(row[field] || "").trim());
    return {
      rowNumber: index + 2,
      row,
      isValid: missingFields.length === 0,
      missingFields
    };
  });
}

module.exports = {
  REQUIRED_FIELDS,
  parseCsvBuffer,
  parseImportBuffer,
  validateImportRows
};
