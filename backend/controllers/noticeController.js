const Notice = require("../models/Notice");

// Admin: Create notice
exports.createNotice = async (req, res) => {
  try {
    const { title, description } = req.body;
    const notice = await Notice.create({ title, description, postedBy: req.user.id });
    res.status(201).json(notice);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create notice" });
  }
};

// Get all notices (for users)
exports.getNotices = async (req, res) => {
  try {
    const notices = await Notice.find().sort({ createdAt: -1 });
    res.json(notices);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch notices" });
  }
};

// Admin: Delete notice
exports.deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return res.status(404).json({ message: "Notice not found" });
    res.json({ message: "Notice deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete notice" });
  }
};
