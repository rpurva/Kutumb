const express = require("express");
const router = express.Router();
const Complaint = require("../models/Complaints"); // complaint model
const User = require("../models/User"); // needed for email
const { protect, authorize } = require("../middleware/auth");
const sendEmail = require("../utils/sendEmail"); // email helper

/**
 * ===================== CREATE COMPLAINT (User) =====================
 */
router.post("/", protect, async (req, res) => {
  try {
    const { category, description } = req.body;

    if (!category || !description) {
      return res.status(400).json({ message: "Category and description are required" });
    }

    const complaint = new Complaint({
      user: req.user.id,
      category,
      description,
    });

    await complaint.save();
    res.status(201).json({ message: "Complaint created successfully", complaint });
  } catch (err) {
    console.error("Error creating complaint:", err.message);
    res.status(500).json({ message: "Server error while creating complaint" });
  }
});

/**
 * ===================== GET USER COMPLAINTS =====================
 */
router.get("/my", protect, async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user.id });
    res.json(complaints);
  } catch (err) {
    console.error("Error fetching user complaints:", err.message);
    res.status(500).json({ message: "Server error while fetching complaints" });
  }
});

/**
 * ===================== ADMIN: GET ALL COMPLAINTS =====================
 */
router.get("/", protect, authorize("admin"), async (req, res) => {
  try {
    const complaints = await Complaint.find().populate("user", "name email flatNumber");
    res.json(complaints);
  } catch (err) {
    console.error("Error fetching all complaints:", err.message);
    res.status(500).json({ message: "Server error while fetching complaints" });
  }
});

/**
 * ===================== ADMIN: UPDATE STATUS (WITH EMAIL NOTIFICATION) =====================
 */
router.put("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });

    const { status } = req.body;
    if (!["Pending", "In Progress", "Resolved"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    complaint.status = status;
    await complaint.save();

    // ✅ SEND EMAIL TO USER
    const user = await User.findById(complaint.user);
    if (user && user.email) {
      await sendEmail(
        user.email,
        "Complaint Status Updated",
        `Hello ${user.name},\n\nYour complaint "${complaint.description}" is now "${complaint.status}".\n\nRegards,\nKutumb`
      );
    }

    res.json({ message: "Complaint status updated and email sent", complaint });
  } catch (err) {
    console.error("Error updating complaint status:", err.message);
    res.status(500).json({ message: "Server error while updating complaint" });
  }
});

module.exports = router;