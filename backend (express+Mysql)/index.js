const express = require("express");
const authMiddleware = require("../middleware/auth");
const authController = require("../controllers/authController");
const storeController = require("../controllers/storeController");
const ratingController = require("../controllers/ratingController");

const router = express.Router();
router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.post("/stores", authMiddleware(["ADMIN"]), storeController.createStore);
router.get("/stores", authMiddleware(["ADMIN", "USER", "OWNER"]), storeController.listStores);

// Ratings
router.post("/ratings", authMiddleware(["USER"]), ratingController.addOrUpdateRating);

module.exports = router;
