const mongoose = require("mongoose");

const facilityBookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  facility: { type: mongoose.Schema.Types.ObjectId, ref: "Facility", required: true },
  startDateTime: { type: Date, required: true },
  endDateTime: { type: Date, required: true },
  amountPaid: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected", "confirmed"],
    default: "pending"
  },
}, { timestamps: true });

module.exports = mongoose.model("FacilityBooking", facilityBookingSchema);