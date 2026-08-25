const express = require("express");
const path = require("path");
const fs = require("fs-extra");
const multer = require("multer");
const { uploadResources, getResources, removeResource } = require("../controller/resource");

const router = express.Router();
const uploadDir = path.join(__dirname, "..", "upload");
fs.ensureDirSync(uploadDir);

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadDir);
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage });

router.get("/list", getResources);
router.post("/upload", upload.array("files", 1000), uploadResources);
router.delete("/:id", removeResource);

module.exports = router;
