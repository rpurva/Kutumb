const express = require("express");
const router = express.Router();
const Facility = require("../models/Facility");

// CREATE
router.post("/", async (req, res) => {
  try {
    const facility = await Facility.create(req.body);
    res.json(facility);
  } catch (err) {
    res.status(500).json({ message: "Error creating facility" });
  }
});

// GET ALL (for admin)
router.get("/all", async (req, res) => {
  const data = await Facility.find();
  res.json(data);
});

// GET ACTIVE (for user)
router.get("/", async (req, res) => {
  const data = await Facility.find({ isActive: true });
  res.json(data);
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const updated = await Facility.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch {
    res.status(500).json({ message: "Error updating facility" });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  await Facility.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

module.exports = router;