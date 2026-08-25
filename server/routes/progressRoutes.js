const express = require("express");
const { markLearned, unitProgress, bookUnitProgress } = require("../controller/progress");

const router = express.Router();

router.post("/mark", markLearned);
router.get("/unit", unitProgress);
router.get("/units", bookUnitProgress);

module.exports = router;
