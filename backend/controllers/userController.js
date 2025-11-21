const User = require("../models/User");
const bcrypt = require("bcrypt");

// @desc    Register new user
// @route   POST /api/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    console.log("🚀 Received data:", req.body);

    const { username, email, password, image } = req.body;

    if (!username || !email || !password || !image) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // تشفير الباسورد
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({ username, email, password: hashedPassword, image });
    await newUser.save();

    console.log("Saved user:", newUser);

    res.status(201).json({
      message: "User registered successfully",
      username: newUser.username,
      email: newUser.email,
      image: newUser.image,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { registerUser };
