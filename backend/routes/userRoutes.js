const express = require('express');
const router = express.Router();
const User = require("../models/User");
const { protect, authorize } = require('../middleware/auth');
const {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getMyProfile,
  updateMyProfile,
} = require('../controllers/userController');

router.get('/me', protect, getMyProfile);                  //  Resident profile route
router.put('/me', protect, updateMyProfile);



router.get('/', protect, authorize('admin'), getAllUsers); // Admin routes 
router.put('/:id', protect, authorize('admin'), updateUser);
router.delete('/:id', protect, authorize('admin'), deleteUser);
router.post('/', protect, authorize('admin'), createUser);
router.get("/by-flat/:flatNumber", protect, authorize("admin", "security"), async (req, res) => {
  try {
    const user = await User.findOne({ flatNumber: req.params.flatNumber });

    if (!user) {
      return res.status(404).json({ message: "Resident not found" });
    }

    res.json(user);

  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
