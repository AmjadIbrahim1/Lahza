// backend/validators/registerValidator.js
const { body } = require("express-validator");

const registerValidator = [
  body("username")
    .notEmpty().withMessage("Username is required")
    .isLength({ min: 5 }).withMessage("Username must be at least 5 characters"),

  body("email")
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format"),

  body("password")
    .notEmpty().withMessage("Password is required")
    .matches(/^(?=.*[A-Za-z])(?=.*\d{2,})(?=.*[^A-Za-z0-9]).{10,}$/)
    .withMessage(
      "Password must be ≥ 10 chars, include letters, at least 2 numbers & 1 symbol"
    ),

  body("confirmPassword")
    .notEmpty().withMessage("Confirm password is required")
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),

  body("image")
    .notEmpty().withMessage("Image is required.")
    .isString().withMessage("Image must be a base64 string."),
];

module.exports = registerValidator;
