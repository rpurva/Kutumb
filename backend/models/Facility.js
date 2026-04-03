const mongoose = require("mongoose");
const facilitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  openingTime: String,
  closingTime: String,
  maxBookingsPerSlot: { type: Number, default: 1 },
  fee: { type: Number, default: 0 },

  isActive: { type: Boolean, default: true },

  // ✅ NEW: block facility for specific period
  inactiveFrom: { type: Date },
  inactiveTo: { type: Date },

}, { timestamps: true });
module.exports = mongoose.model("Facility", facilitySchema);