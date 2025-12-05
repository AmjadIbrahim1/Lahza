// backend/routes/userRoutes.js
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  logoutUser,
  getAllUsers,
  getCurrentUser,
} = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

// Register route
router.post("/register", registerUser);

// Login route
router.post("/login", loginUser);

// Logout route
router.post("/logout", logoutUser);

// Get all users route
router.get("/users", getAllUsers);

// Get current logged-in user
router.get("/me", authMiddleware, getCurrentUser);

module.exports = router;
