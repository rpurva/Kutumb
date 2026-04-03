const express = require("express");
const router = express.Router();

const {
  getAllVisitors,
  addVisitor,
  updateVisitorStatus,
} = require("../controllers/visitorController");

const { protect } = require("../middleware/auth");

// ✅ Admin + Security can view
router.get("/", protect, getAllVisitors);

// ✅ Only security adds
router.post("/", protect, addVisitor);

// ✅ Only security updates
router.put("/:id", protect, updateVisitorStatus);

module.exports = router;