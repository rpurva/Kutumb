require("dotenv").config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const maintenanceRoutes = require('./routes/maintenanceRoutes');
const facilityRoutes = require("./routes/facilityRoutes");
const facilityBookingRoutes = require("./routes/facilityBooking");
const paymentRoutes = require("./routes/paymentRoutes");
const visitorRoutes = require("./routes/visitorRoutes");
// const parkingRoutes=require("./routes/parkingRoutes");


app.use(cors());
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
 // parse JSON bodies

// ------------------- ROUTES -------------------
// Auth & User
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// Complaints, Notices, Maintenance
app.use("/api/complaints", complaintRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/maintenance", maintenanceRoutes);


app.use("/api/facilities", facilityRoutes);
app.use("/api/facility-bookings", facilityBookingRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/visitors", visitorRoutes);
// app.use("/api/parking", parkingRoutes);


// ------------------- TEST ROUTE -------------------
app.get("/", (req, res) => res.send("Backend is alive"));

// ------------------- MONGODB CONNECTION -------------------
const MONGO_URI = "mongodb://127.0.0.1:27017/kutumb";
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// ------------------- GLOBAL ERROR HANDLER -------------------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong!" });
});

// ------------------- START SERVER -------------------
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
