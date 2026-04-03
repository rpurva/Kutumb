const Visitor = require("../models/Visitor");
const User = require("../models/User");

// ================= GET ALL =================
exports.getAllVisitors = async (req, res) => {
  try {
    if (!["admin", "security"].includes(req.user.role)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const visitors = await Visitor.find()
      .populate("resident", "name flatNumber wing")
      .sort({ createdAt: -1 });

    res.json(visitors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ================= ADD =================
exports.addVisitor = async (req, res) => {
  try {
    if (req.user.role !== "security") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { name, phone, purpose, flat_no } = req.body;

    if (!name || !flat_no) {
      return res.status(400).json({ message: "Name and Flat No required" });
    }

    const resident = await User.findOne({ flatNumber: flat_no });

    if (!resident) {
      return res.status(404).json({ message: "Resident not found" });
    }

    const visitor = await Visitor.create({
      name,
      phone,
      purpose,
      resident: resident._id,
      status: "Pending",
    });

    // ✅ IMPORTANT FIX (populate before sending)
    const populated = await visitor.populate("resident", "name flatNumber wing");

    res.status(201).json(populated);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ================= UPDATE =================
exports.updateVisitorStatus = async (req, res) => {
  try {
    if (req.user.role !== "security") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { status } = req.body;

    const visitor = await Visitor.findById(req.params.id);

    if (!visitor) {
      return res.status(404).json({ message: "Visitor not found" });
    }

    visitor.status = status;

    if (status === "Checked-in") visitor.checkInTime = new Date();
    if (status === "Checked-out") visitor.checkOutTime = new Date();

    await visitor.save();

    // ✅ IMPORTANT FIX
    const updated = await Visitor.findById(visitor._id)
      .populate("resident", "name flatNumber wing");

    res.json(updated);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};