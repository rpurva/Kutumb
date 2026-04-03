const express = require("express");
const router = express.Router();

const {
  generateBills,
  getAllBills,
  getMyBills,
  markOfflinePayment,
  createOrder,
  verifyPayment   // ✅ ADD THIS in maintenanceController
} = require("../controllers/maintenanceController");

const { protect, authorize } = require("../middleware/auth");

// Admin
router.post("/generate", protect, authorize("admin"), generateBills);
router.get("/", protect, authorize("admin"), getAllBills);

// User
router.get("/my", protect, getMyBills);
router.patch("/:id/offline", protect, markOfflinePayment);

// Payment
router.post("/create-order", protect, createOrder);
router.post("/verify", protect, verifyPayment); // ✅ IMPORTANT

module.exports = router;