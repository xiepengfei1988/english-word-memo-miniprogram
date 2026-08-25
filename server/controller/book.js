const { success } = require("../utils/response");
const { getBookTree, getDemoUnits, getBookUnits, getAdminBooks, addAdminBook, editAdminBook, removeAdminBook, sortAdminBooks } = require("../service/bookService");

async function getBooks(req, res, next) {
  try {
    const data = await getBookTree();
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function getDemo(req, res, next) {
  try {
    const data = await getDemoUnits();
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function getUnits(req, res, next) {
  try {
    const { version, stage, grade, term } = req.query || {};
    if (!version || !stage || !grade || !term) {
      return res.status(400).json({ success: false, message: "参数不完整" });
    }
    const data = await getBookUnits(version, stage, grade, term);
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function getAdminBookList(req, res, next) {
  try {
    const data = await getAdminBooks();
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function createAdminBook(req, res, next) {
  try {
    const { version, stage, grade, term, units, cover } = req.body || {};
    if (!version || !stage || !grade || !term) {
      return res.status(400).json({ success: false, message: "参数不完整" });
    }
    const data = await addAdminBook({ version, stage, grade, term, units, cover });
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function updateAdminBookById(req, res, next) {
  try {
    const { bookId } = req.params;
    const { version, stage, grade, term, units, cover } = req.body || {};
    if (!version || !stage || !grade || !term) {
      return res.status(400).json({ success: false, message: "参数不完整" });
    }
    const data = await editAdminBook(bookId, { version, stage, grade, term, units, cover });
    if (!data) {
      return res.status(404).json({ success: false, message: "记录不存在" });
    }
    res.json(success(data));
  } catch (error) {
    next(error);
  }
}

async function deleteAdminBookById(req, res, next) {
  try {
    const { bookId } = req.params;
    const ok = await removeAdminBook(bookId);
    if (!ok) {
      return res.status(404).json({ success: false, message: "记录不存在" });
    }
    res.json(success(null, "删除成功"));
  } catch (error) {
    next(error);
  }
}

async function sortAdminBookList(req, res, next) {
  try {
    const { ids } = req.body || {};
    if (!Array.isArray(ids) || !ids.length) {
      return res.status(400).json({ success: false, message: "参数不完整" });
    }
    await sortAdminBooks(ids);
    res.json(success(null, "排序已保存"));
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getBooks,
  getDemo,
  getUnits,
  getAdminBookList,
  createAdminBook,
  updateAdminBookById,
  deleteAdminBookById,
  sortAdminBookList
};
