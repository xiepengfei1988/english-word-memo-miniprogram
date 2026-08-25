const { getBookHierarchy, getAllBooks, findBookUnits, createBook, updateBook, deleteBook, sortBooks } = require("../model/bookModel");
const { countWordsByUnit } = require("./wordService");

async function getBookTree() {
  return getBookHierarchy();
}

async function getDemoUnits() {
  const books = await getBookHierarchy();
  return books[0] ? books[0].units : [];
}

async function getBookUnits(version, stage, grade, term) {
  const units = await findBookUnits(version, stage, grade, term);
  const populated = await Promise.all(
    units.map(async (unit) => {
      const wordCount = await countWordsByUnit(version, stage, grade, term, unit.unitName);
      return { ...unit, wordCount };
    })
  );
  return populated;
}

async function getAdminBooks() {
  return getAllBooks();
}

async function addAdminBook(book) {
  return createBook(book);
}

async function editAdminBook(id, book) {
  return updateBook(id, book);
}

async function removeAdminBook(id) {
  return deleteBook(id);
}

async function sortAdminBooks(ids) {
  return sortBooks(ids);
}

module.exports = {
  getBookTree,
  getDemoUnits,
  getBookUnits,
  getAdminBooks,
  addAdminBook,
  editAdminBook,
  removeAdminBook,
  sortAdminBooks
};
