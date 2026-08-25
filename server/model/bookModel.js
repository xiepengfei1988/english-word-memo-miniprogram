const fs = require("fs");
const path = require("path");
const { envConfig } = require("../config/env");

const DATA_FILE = path.join(__dirname, "..", "data", "books.json");

function readBooks() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    const content = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(content || "[]");
  } catch (error) {
    console.error("read books.json error:", error.message);
    return [];
  }
}

function writeBooks(books) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(books, null, 2), "utf8");
}

function toHierarchy(books) {
  const map = new Map();
  books.forEach((book) => {
    const key = `${book.version}|${book.stage}|${book.grade}|${book.term}`;
    if (!map.has(key)) {
      map.set(key, {
        version: book.version,
        stage: book.stage,
        grade: book.grade,
        term: book.term,
        units: []
      });
    }
    const item = map.get(key);
    (book.units || []).forEach((unitName) => {
      if (!item.units.some((u) => u.unitName === unitName)) {
        item.units.push({
          id: `${book.id}-${unitName}`,
          unitName,
          wordCount: 0,
          isDemo: false
        });
      }
    });
  });
  return Array.from(map.values()).sort((a, b) => {
    if (a.version !== b.version) return a.version.localeCompare(b.version);
    if (a.stage !== b.stage) return a.stage.localeCompare(b.stage);
    return a.grade - b.grade;
  });
}

async function getBookHierarchy() {
  if (envConfig.dbEnabled) {
    // TODO: query from MySQL book_version / book_stage / book_unit tables
    return toHierarchy(readBooks());
  }
  return toHierarchy(readBooks());
}

async function getAllBooks() {
  return readBooks();
}

async function findBookUnits(version, stage, grade, term) {
  const books = readBooks();
  const target = books.find(
    (item) =>
      item.version === version &&
      item.stage === stage &&
      String(item.grade) === String(grade) &&
      item.term === term
  );
  if (!target || !Array.isArray(target.units)) {
    return [];
  }
  return target.units.map((unitName, index) => ({
    id: `${target.id}-${unitName}`,
    unitName,
    wordCount: 0,
    learnedWords: 0,
    completed: false,
    sort: index + 1
  }));
}

async function createBook(book) {
  const books = readBooks();
  const exists = books.some(
    (item) =>
      item.version === book.version &&
      item.stage === book.stage &&
      String(item.grade) === String(book.grade) &&
      item.term === book.term
  );
  if (exists) {
    throw new Error("该教材单元已存在");
  }
  const newBook = {
    id: Date.now(),
    version: book.version,
    stage: book.stage,
    grade: Number(book.grade),
    term: book.term,
    units: Array.isArray(book.units) ? book.units : [],
    cover: book.cover || ""
  };
  books.push(newBook);
  writeBooks(books);
  return newBook;
}

async function updateBook(id, book) {
  const books = readBooks();
  const index = books.findIndex((item) => String(item.id) === String(id));
  if (index < 0) return null;
  const exists = books.some(
    (item, idx) =>
      idx !== index &&
      item.version === book.version &&
      item.stage === book.stage &&
      String(item.grade) === String(book.grade) &&
      item.term === book.term
  );
  if (exists) {
    throw new Error("该教材单元已存在");
  }
  books[index] = {
    ...books[index],
    version: book.version,
    stage: book.stage,
    grade: Number(book.grade),
    term: book.term,
    units: Array.isArray(book.units) ? book.units : [],
    cover: book.cover !== undefined ? book.cover : books[index].cover
  };
  writeBooks(books);
  return books[index];
}

async function deleteBook(id) {
  const books = readBooks();
  const next = books.filter((item) => String(item.id) !== String(id));
  if (next.length === books.length) return false;
  writeBooks(next);
  return true;
}

async function sortBooks(ids) {
  const books = readBooks();
  const idSet = new Set((ids || []).map(String));
  const map = new Map(books.map((item) => [String(item.id), item]));
  const sorted = ids.map((id) => map.get(String(id))).filter(Boolean);
  const rest = books.filter((item) => !idSet.has(String(item.id)));
  writeBooks([...sorted, ...rest]);
  return true;
}

module.exports = {
  getBookHierarchy,
  getAllBooks,
  findBookUnits,
  createBook,
  updateBook,
  deleteBook,
  sortBooks
};
