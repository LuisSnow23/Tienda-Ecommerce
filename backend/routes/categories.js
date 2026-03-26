const express = require("express");
const router = express.Router();
const { getAllCategories, createCategory } = require("../controllers/categoriesController");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");

router.get("/", getAllCategories);
router.post("/", authMiddleware, adminMiddleware, createCategory);

module.exports = router;
