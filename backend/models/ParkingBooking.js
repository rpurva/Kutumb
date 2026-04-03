const mongoose = require("mongoose");

const ParkingBookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  slot: { type: mongoose.Schema.Types.ObjectId, ref: "ParkingSlot", required: true },
  vehicleNumber: { type: String, required: true },
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  status: { type: String, enum: ["pending", "booked"], default: "pending" },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
});

module.exports = mongoose.model("ParkingBooking", ParkingBookingSchema);