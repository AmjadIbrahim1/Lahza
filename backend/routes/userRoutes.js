const express = require("express");
const router = express.Router();
const { registerUser } = require("../controllers/userController");
const registerValidator = require("../validators/registerValidator");
const validate = require("../middleware/validationMiddleware");

router.post("/register", registerValidator, validate, registerUser);

module.exports = router;
