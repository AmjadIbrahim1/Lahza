// backend/models/User.js
const mongoose = require("mongoose");
const validator = require("validator");

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, minlength: 5 },
    email: {
      type: String,
      required: true,
      unique: true,
      validate: [validator.isEmail, "Invalid email"],
    },
    password: { type: String, required: true },
    image: { type: String, required: true },
    isOnline: { type: Boolean, default: false }, // ✅ جديد
    lastSeen: { type: Date, default: Date.now }, // ✅ جديد
    socketId: { type: String, default: null }, // ✅ جديد
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
