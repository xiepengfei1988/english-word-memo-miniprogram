const express = require("express");
const multer = require("multer");
const { importExcel } = require("../controller/import");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/excel", upload.single("file"), importExcel);
router.post("/csv", upload.single("file"), importExcel);

module.exports = router;
