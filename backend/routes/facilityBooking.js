const express = require("express");
const router = express.Router();
const FacilityBooking = require("../models/FacilityBooking");
const controller = require("../controllers/facilityController");

// USER
router.post("/user", controller.bookFacility);
router.post("/user/finalize", controller.finalizeBooking);
router.get("/user/:userId", controller.getUserBookings);

// 🔥 SHOW BOOKED SLOTS
router.get("/:id/availability", controller.getBookedSlots);

// ADMIN
router.get("/admin", async (req, res) => {
  const bookings = await FacilityBooking.find()
    .populate("user")
    .populate("facility");
  res.json(bookings);
});

// ADMIN UPDATE STATUS
router.put("/admin/:id/status", async (req, res) => {
  const booking = await FacilityBooking.findById(req.params.id);
  booking.status = req.body.status;
  await booking.save();
  res.json(booking);
});

module.exports = router;