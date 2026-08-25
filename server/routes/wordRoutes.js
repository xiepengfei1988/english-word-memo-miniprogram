const express = require("express");
const {
  getWords,
  getWord,
  getWordBook,
  getAdminWords,
  createAdminWord,
  updateAdminWord,
  deleteAdminWord,
  batchDeleteAdminWords,
  sortAdminWordList
} = require("../controller/word");

const router = express.Router();

router.get("/list", getWords);
router.get("/collect", getWordBook);
router.get("/admin/list", getAdminWords);
router.post("/admin/create", createAdminWord);
router.post("/admin/update/:wordId", updateAdminWord);
router.post("/admin/delete/:wordId", deleteAdminWord);
router.post("/admin/batch-delete", batchDeleteAdminWords);
router.post("/admin/sort", sortAdminWordList);
router.get("/:wordId", getWord);

module.exports = router;
