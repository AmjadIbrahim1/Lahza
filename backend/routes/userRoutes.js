const express = require("express");
const router = express.Router();

const { registerUser, loginUser } = require("../controllers/userController");
const registerValidator = require("../validators/registerValidator");
const validate = require("../middleware/validationMiddleware");

// Register route
router.post("/register", registerValidator, validate, registerUser);

// Login route
router.post("/login", loginUser);

module.exports = router;
