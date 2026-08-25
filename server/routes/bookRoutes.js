const express = require("express");
const { getBooks, getDemo, getUnits, getAdminBookList, createAdminBook, updateAdminBookById, deleteAdminBookById, sortAdminBookList } = require("../controller/book");

const router = express.Router();

router.get("/tree", getBooks);
router.get("/demo", getDemo);
router.get("/units", getUnits);
router.get("/admin/list", getAdminBookList);
router.post("/admin/create", createAdminBook);
router.post("/admin/update/:bookId", updateAdminBookById);
router.post("/admin/delete/:bookId", deleteAdminBookById);
router.post("/admin/sort", sortAdminBookList);

module.exports = router;
