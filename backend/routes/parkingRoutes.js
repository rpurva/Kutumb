const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  addParkingSlots,
  getAllSlots,
  toggleSlotStatus,
  getAvailableSlots,
  getUserBookings,
  bookParkingSlot,
  finalizeParkingPayment,
} = require("../controllers/parkingController");

// Admin
router.post("/", protect, authorize("admin"), addParkingSlots);
router.get("/", protect, authorize("admin"), getAllSlots);
router.patch("/:id", protect, authorize("admin"), toggleSlotStatus);

// User
router.get("/available", protect, getAvailableSlots);
router.get("/user/:userId", protect, getUserBookings);
router.post("/book", protect, bookParkingSlot);
router.post("/finalize", protect, finalizeParkingPayment);

module.exports = router;