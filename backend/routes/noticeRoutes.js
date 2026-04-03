const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const { createNotice, getNotices, deleteNotice } = require("../controllers/noticeController");

// User can get notices
router.get("/", protect, getNotices);

// Admin can create & delete notices
router.post("/", protect, authorize("admin"), createNotice);
router.delete("/:id", protect, authorize("admin"), deleteNotice);

module.exports = router;
