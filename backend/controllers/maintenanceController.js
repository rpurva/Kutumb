const Maintenance = require("../models/Maintenance");
const Payment = require("../models/Payment");
const User = require("../models/User");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");


//generate bills
exports.generateBills = async (req, res) => {
  try {
    const { month, amount, dueDate } = req.body;
    if (!month || !amount || !dueDate) {
      return res.status(400).json({ message: "All fields required" });
    }

    const residents = await User.find({ role: "resident" });
    if (!residents.length) {
      return res.status(404).json({ message: "No residents found" });
    }

    const bills = [];

    for (let resident of residents) {
      const existing = await Maintenance.findOne({
        user: resident._id,
        month,
      });

      if (!existing) {
        bills.push({
          user: resident._id,
          month,
          amount,
          dueDate: new Date(dueDate),
        });
      }
    }

    await Maintenance.insertMany(bills);
    res.status(201).json({ message: "Bills generated", count: bills.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

//get bills for admin
exports.getAllBills = async (req, res) => {
  try {
    const bills = await Maintenance.find().populate("user", "name wing flatNumber");
    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch bills" });
  }
};

// user gets biils
exports.getMyBills = async (req, res) => {
  try {
    const bills = await Maintenance.find({ user: req.user.id });
    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch bills" });
  }
};

//status by admin
exports.markOfflinePayment = async (req, res) => {
  try {
    const { paymentReference } = req.body;
    const bill = await Maintenance.findById(req.params.id);
    if (!bill) return res.status(404).json({ message: "Bill not found" });

    if (bill.status === "paid")
      return res.status(400).json({ message: "Already paid" });

    const payment = await Payment.create({
      bill: bill._id,
      user: req.user.id,
      amount: bill.amount,
      method: "cash",
      status: "success",
      paymentReference,
    });

    bill.status = "paid";
    bill.paidAt = new Date();
    bill.paymentReference = paymentReference;

    await bill.save();

    // --- SEND EMAIL ---
    const user = await User.findById(bill.user);
    await sendEmail(
      user.email,
      "Maintenance Payment Successful",
      `Hello ${user.name},\n\nYour maintenance payment of ₹${bill.amount} for ${bill.month} has been successfully received via cash.\n\n- Kutumb Housing`
    );

    res.json({ message: "Bill marked as paid successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to mark bill as paid", error: err.message });
  }
};

const markOfflinePaymentMultiple = async (req, res) => {
  try {
    const { monthIds, paymentReference } = req.body;
    if (!Array.isArray(monthIds) || !monthIds.length)
      return res.status(400).json({ message: "No bills provided" });

    const updatedBills = await Maintenance.updateMany(
      { _id: { $in: monthIds }, status: { $ne: "paid" } },
      { status: "paid", paidAt: new Date(), paymentReference }
    );

    res.json({ message: "Bills marked as paid", modifiedCount: updatedBills.modifiedCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to mark bills as paid" });
  }
};
exports.markOfflinePaymentMultiple = markOfflinePaymentMultiple;

// razorpay order
exports.createOrder = async (req, res) => {
  try {
    const { billId } = req.body;
    const bill = await Maintenance.findById(billId);

    if (!bill) return res.status(404).json({ message: "Bill not found" });
    if (bill.status === "paid")
      return res.status(400).json({ message: "Already paid" });

    const order = await razorpay.orders.create({
      amount: bill.amount * 100,   
      currency: "INR",
      receipt: `receipt_${bill._id}`,
      notes: {
        billId: bill._id.toString(),
        userId: req.user.id,
      },
    });

    return res.json({
      orderId: order.id,
      amount: bill.amount,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Order creation failed", error: err.message });
  }
};



exports.verifyPayment = async (req, res) => {
  try {
    const {
      bookingId,
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature
    } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment" });
    }

    const booking = await Booking.findById(bookingId);

    if (booking.status === "confirmed") {
      return res.json({ message: "Already paid" });
    }

    booking.status = "confirmed";
    booking.paymentId = razorpay_payment_id;

    await booking.save();

    res.json({ message: "Payment verified successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};