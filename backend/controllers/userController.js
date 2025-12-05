// backend/controllers/userController.js
const User = require("../models/User");
const bcrypt = require("bcrypt");
const generateToken = require("../utils/generateToken");

// ================= Register =================
const registerUser = async (req, res) => {
  try {
    const { username, email, password, image } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        errors: [{ msg: "Email already exists", path: "email" }],
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      image,
    });

    await newUser.save();

    // إنشاء توكن
    const token = generateToken(newUser._id);

    // إرسال التوكن في HttpOnly cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000, // 1 يوم
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        _id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        image: newUser.image,
      },
    });
  } catch (err) {
    return res.status(500).json({
      message: "Server error",
      errors: [{ msg: err.message }],
    });
  }
};

// ================= Login =================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ errors: [{ msg: "Invalid email", path: "email" }] });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res
        .status(400)
        .json({ errors: [{ msg: "Incorrect password", path: "password" }] });
    }

    const token = generateToken(user._id);

    // إرسال التوكن في HttpOnly cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000, // 1 يوم
    });

    return res.status(200).json({
      message: "Login successful",
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        image: user.image,
      },
    });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Server error", errors: [{ msg: err.message }] });
  }
};

// ================= Logout =================
const logoutUser = (req, res) => {
  try {
    // مسح الـ token cookie
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: "Logout failed",
      errors: [{ msg: err.message }],
    });
  }
};

// ================= Get all users =================
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("_id username email image");
    res.status(200).json({ users });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Server error", errors: [{ msg: err.message }] });
  }
};

// ================= Get current user =================
const getCurrentUser = (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Not authorized" });

  res.status(200).json({
    user: {
      _id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      image: req.user.image,
    },
  });
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getAllUsers,
  getCurrentUser,
};
