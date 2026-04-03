const Razorpay = require("razorpay");
const crypto = require("crypto");
const FacilityBooking = require("../models/FacilityBooking"); 
const MaintenanceBill = require("../models/Maintenance"); 

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create order
exports.createOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    const order = await razorpay.orders.create({
      amount: amount * 100, // paise
      currency: "INR",
      payment_capture: 1,
    });

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create order" });
  }
};

// Verify facility booking payment
exports.verifyFacilityPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature, bookingId } = req.body;

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Payment verification failed" });
    }

    if (bookingId) {
      await FacilityBooking.findByIdAndUpdate(bookingId, { status: "approved" });
    }

    res.json({ success: true, message: "Facility payment verified" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Verification failed" });
  }
};

// Verify maintenance payment
exports.verifyMaintenancePayment = async (req, res) => {
  try {
    const { billIds, razorpay_payment_id } = req.body;

    await MaintenanceBill.updateMany(
      { _id: { $in: billIds } },
      { $set: { paidAt: new Date(), paymentId: razorpay_payment_id } }
    );

    res.json({ success: true, message: "Maintenance bills marked as paid" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Payment verification failed" });
  }
};