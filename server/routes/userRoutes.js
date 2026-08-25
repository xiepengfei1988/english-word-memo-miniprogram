const express = require("express");
const { login, profile } = require("../controller/user");

const router = express.Router();

router.post("/login", login);
router.get("/profile", profile);

module.exports = router;
