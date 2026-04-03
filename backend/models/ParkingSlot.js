
const mongoose = require("mongoose");

const ParkingSlotSchema = new mongoose.Schema({
  slotNumber: { type: String, required: true },
  place: { type: String, default: "General" },
  vehicleType: { type: String, enum: ["2-wheeler", "4-wheeler", "both"], default: "both" },
  feeMonthly: { type: Number, required: true },
  feeQuarterly: { type: Number, default: 0 },
  status: { type: String, enum: ["available", "booked"], default: "available" },
  isActive: { type: Boolean, default: true },
});

module.exports = mongoose.model("ParkingSlot", ParkingSlotSchema);