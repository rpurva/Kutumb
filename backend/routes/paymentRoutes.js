// routes/paymentRoutes.js
const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");

router.post("/create-order", paymentController.createOrder);

// Maintenance
router.post("/verify-maintenance", paymentController.verifyMaintenancePayment);

// Facility
router.post("/verify-facility", paymentController.verifyFacilityPayment);

module.exports = router;