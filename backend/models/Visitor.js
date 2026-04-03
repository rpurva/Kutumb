const mongoose = require('mongoose');
const visitorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String },
    wing:{type:String},
   flatNumber: {
      type: String,
      default: '',
    },

    purpose: { type: String },
    status: {
      type: String,
      enum: ["Pending", "Checked-in", "Checked-out"],
      default: "Pending",
    },
    resident: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, 
    checkInTime: { type: Date },
    checkOutTime: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Visitor", visitorSchema);