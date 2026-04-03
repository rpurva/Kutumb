const ParkingSlot = require("../models/Parking");
const ParkingBooking = require("../models/ParkingBookings");
const Razorpay = require("razorpay");
const crypto = require("crypto");

// Razorpay setup
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ---------------- Admin: Add slots ----------------
exports.addParkingSlots = async (req, res) => {
  try {
    const { count, feeMonthly, feeQuarterly } = req.body;
    if (!count || count <= 0) return res.status(400).json({ message: "Invalid count" });

    const slots = [];
    for (let i = 1; i <= count; i++) {
      slots.push({ slotNumber: i.toString(), feeMonthly, feeQuarterly, status: "available", isActive: true });
    }

    const created = await ParkingSlot.insertMany(slots);
    res.json({ message: `${created.length} slots added successfully`, slots: created });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add slots" });
  }
};

// ---------------- Admin: Get all slots ----------------
exports.getAllSlots = async (req, res) => {
  const slots = await ParkingSlot.find();
  res.json(slots);
};

// ---------------- Admin: Toggle slot active/inactive ----------------
exports.toggleSlotStatus = async (req, res) => {
  const slot = await ParkingSlot.findById(req.params.id);
  if (!slot) return res.status(404).json({ message: "Slot not found" });

  slot.isActive = !slot.isActive;
  await slot.save();
  res.json(slot);
};

// ---------------- User: Available slots ----------------
exports.getAvailableSlots = async (req, res) => {
  const slots = await ParkingSlot.find({ status: "available", isActive: true });
  res.json(slots);
};

// ---------------- User: My bookings ----------------
exports.getUserBookings = async (req, res) => {
  const bookings = await ParkingBooking.find({ userId: req.params.userId }).populate("slot");
  res.json(bookings);
};

// ---------------- User: Book a slot ----------------
exports.bookParkingSlot = async (req, res) => {
  try {
    const { userId, slotId, vehicleNumber } = req.body;

    const slot = await ParkingSlot.findById(slotId);
    if (!slot || slot.status !== "available" || !slot.isActive)
      return res.status(400).json({ message: "Slot not available" });

    const amount = slot.feeMonthly * 100; // in paise
    const order = await razorpay.orders.create({ amount, currency: "INR", receipt: `parking_${slot._id}_${Date.now()}` });

    const booking = await ParkingBooking.create({
      userId,
      slot: slotId,
      vehicleNumber,
      status: "pending",
      razorpayOrderId: order.id,
    });

    res.json({ orderId: order.id, amount, currency: "INR", bookingId: booking._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Booking failed" });
  }
};

// ---------------- User: Finalize payment ----------------
exports.finalizeParkingPayment = async (req, res) => {
  try {
    const { bookingId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;
    const booking = await ParkingBooking.findById(bookingId).populate("slot");
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const generated_signature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpayOrderId + "|" + razorpayPaymentId)
      .digest("hex");

    if (generated_signature !== razorpaySignature)
      return res.status(400).json({ message: "Invalid payment signature" });

    booking.status = "booked";
    booking.razorpayPaymentId = razorpayPaymentId;
    booking.razorpaySignature = razorpaySignature;
    await booking.save();

    const slot = booking.slot;
    slot.status = "booked";
    await slot.save();

    res.json({ message: "Payment successful & parking booked!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Payment finalization failed" });
  }
};