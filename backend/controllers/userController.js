const User = require("../models/User");
const bcrypt = require("bcrypt");

const registerUser = async (req, res) => {
  try {
    const { username, email, password, image } = req.body;

    // تحقق من وجود نفس الايميل
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        errors: [
          {
            msg: "Email already exists", // رسالة واضحة للمستخدم
            path: "email",
          },
        ],
      });
    }

    // تشفير الباسورد وحفظ المستخدم
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      image,
    });

    await newUser.save();

    return res.status(201).json({
      message: "User registered successfully",
      username: newUser.username,
      email: newUser.email,
      image: newUser.image,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Server error",
      errors: [{ msg: err.message }],
    });
  }
};

module.exports = { registerUser };
