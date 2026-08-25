const express = require("express");
const {
  toggleFavorite,
  getFavorites,
  getFavoriteWords,
  checkFavorite
} = require("../controller/favorite");

const router = express.Router();

router.post("/toggle", toggleFavorite);
router.get("/words", getFavoriteWords);
router.get("/check", checkFavorite);
router.get("/", getFavorites);

module.exports = router;
