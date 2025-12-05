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

    const token = generateToken(newUser._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: {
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

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login successful",
      user: {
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

// ================= Get all users =================
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("username email image");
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

  res.status(200).json({ user: req.user });
};

module.exports = { registerUser, loginUser, getAllUsers, getCurrentUser };
