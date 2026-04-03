const Facility = require("../models/Facility");
const FacilityBooking = require("../models/FacilityBooking");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

// ------------------ RAZORPAY ------------------
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ------------------ EMAIL SETUP ------------------
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// =======================================================
// 🔵 CREATE ORDER (STEP 1)
// =======================================================
exports.bookFacility = async (req, res) => {
  try {
    const { userId, facilityId, startDateTime, endDateTime } = req.body;

    console.log("BOOK REQUEST:", req.body);

    if (!facilityId) {
      return res.status(400).json({ message: "Facility ID missing" });
    }

    const facility = await Facility.findById(facilityId);

    if (!facility) {
      return res.status(404).json({ message: "Facility not found" });
    }

    const now = new Date();

    // ❌ Inactive check
    const isTemporarilyInactive =
      facility.inactiveFrom &&
      facility.inactiveTo &&
      now >= facility.inactiveFrom &&
      now <= facility.inactiveTo;

    if (!facility.isActive || isTemporarilyInactive) {
      return res.status(400).json({
        message: "Facility is currently unavailable",
      });
    }

    // ❌ Block specific dates
    const bookingDate = new Date(startDateTime).toDateString();

    const isBlocked = facility.blockedDates?.some(
      (d) => new Date(d).toDateString() === bookingDate
    );

    if (isBlocked) {
      return res.status(400).json({
        message: "Facility blocked on this date",
      });
    }

    // ❌ Invalid time
    const start = new Date(startDateTime);
    const end = new Date(endDateTime);

    const hours = (end - start) / (1000 * 60 * 60);

    if (hours <= 0) {
      return res.status(400).json({
        message: "Invalid time selection",
      });
    }

    // ❌ Overlap check
    const overlapping = await FacilityBooking.countDocuments({
      facility: facilityId,
      startDateTime: { $lt: end },
      endDateTime: { $gt: start },
      status: { $in: ["pending", "confirmed"] },
    });

    if (overlapping >= (facility.maxBookingsPerSlot || 1)) {
      return res.status(400).json({
        message: "Slot already fully booked",
      });
    }

    // ✅ Calculate amount
    const amount = Math.round(facility.fee * hours * 100);

    // ✅ Create Razorpay order
    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    });

    res.json({
      orderId: order.id,
      amount,
      currency: "INR",
    });

  } catch (err) {
    console.error("BOOK ERROR:", err);
    res.status(500).json({
      message: "Error creating booking order",
    });
  }
};

// =======================================================
// 🔵 FINALIZE BOOKING (STEP 2)
// =======================================================
exports.finalizeBooking = async (req, res) => {
  try {
    const {
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
      userId,
      facilityId,
      startDateTime,
      endDateTime,
    } = req.body;

    // ✅ Verify Razorpay signature
    const body = razorpayOrderId + "|" + razorpayPaymentId;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({
        message: "Payment verification failed",
      });
    }

    const start = new Date(startDateTime);
    const end = new Date(endDateTime);

    // ❌ DOUBLE overlap check (VERY IMPORTANT)
    const facility = await Facility.findById(facilityId);

    const overlapping = await FacilityBooking.countDocuments({
      facility: facilityId,
      startDateTime: { $lt: end },
      endDateTime: { $gt: start },
      status: { $in: ["pending", "confirmed"] },
    });

    if (overlapping >= (facility.maxBookingsPerSlot || 1)) {
      return res.status(400).json({
        message: "Slot already booked by another user",
      });
    }

    // ✅ Create booking
    const booking = await FacilityBooking.create({
      user: userId,
      facility: facilityId,
      startDateTime,
      endDateTime,
      status: "confirmed",
      paymentId: razorpayPaymentId,
    });

    // ✅ Populate for email
    const populatedBooking = await booking.populate("facility user");

    // ------------------ EMAIL ------------------
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: populatedBooking.user.email,
      subject: "Facility Booking Confirmed",
      html: `
        <h2>Booking Confirmed 🎉</h2>
        <p><b>Facility:</b> ${populatedBooking.facility.name}</p>
        <p><b>Date:</b> ${new Date(startDateTime).toLocaleDateString()}</p>
        <p><b>Time:</b> ${new Date(startDateTime).toLocaleTimeString()} - ${new Date(endDateTime).toLocaleTimeString()}</p>
        <p>Status: Confirmed</p>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
    } catch (err) {
      console.error("Email failed:", err);
    }

    res.json(booking);

  } catch (err) {
    console.error("FINALIZE ERROR:", err);
    res.status(500).json({
      message: "Error finalizing booking",
    });
  }
};

// =======================================================
// 🔵 GET BOOKED SLOTS
// =======================================================
exports.getBookedSlots = async (req, res) => {
  try {
    const { date } = req.query;

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const bookings = await FacilityBooking.find({
      facility: req.params.id,
      startDateTime: { $lt: end },
      endDateTime: { $gt: start },
      status: { $in: ["pending", "confirmed"] },
    });

    res.json({ bookedSlots: bookings });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Error fetching slots",
    });
  }
};

// =======================================================
// 🔵 USER BOOKINGS
// =======================================================
exports.getUserBookings = async (req, res) => {
  try {
    const bookings = await FacilityBooking.find({
      user: req.params.userId,
    }).populate("facility");

    res.json(bookings);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Error fetching user bookings",
    });
  }
};