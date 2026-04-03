const mongoose = require("mongoose");

const maintenanceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    month: { type: String, required: true },
    amount: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ["unpaid", "pending_verification", "paid"], default: "unpaid" },
    paymentReference: { type: String, default: "" },  // <--- Add this
    paidAt: { type: Date },                             // <--- Add this
  },
  { timestamps: true }
);

module.exports = mongoose.model("Maintenance", maintenanceSchema);
