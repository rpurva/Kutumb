const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: ['admin', 'resident','security'],
      default: 'resident',
    },

    phone: {
      type: String,
      default: '',
    },

    flatNumber: {
      type: String,
      default: '',
    },

    wing: {
      type: String,
      default: '',
    },

    familyMembers: {
      type: Number,
      default: 1,
    },

    isProfileComplete: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
