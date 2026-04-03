const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Maintenance",
      },
    ],
    amount: {
      type: Number,
      required: true,
    },
    paymentId: {
      type: String, // Razorpay payment id
    },
    orderId: {
      type: String,
    },
    method: {
      type: String,
      default: "online",
    },
    status: {
      type: String,
      default: "success",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
