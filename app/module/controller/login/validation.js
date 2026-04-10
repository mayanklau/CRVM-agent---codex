
const { body, validationResult } = require("express-validator");
const CryptoJS = require("crypto-js");

exports.fieldsValidation = [
  body("email_id")
    .trim()
    .notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Invalid email format.")
    .normalizeEmail(),

  body("password")
    .notEmpty().withMessage("Password is required."),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ message: "Validation error.", errors: errors.array() });
    }

    const { password } = req.body;
    let decryptedPassword = "";

    try {
      const bytes = CryptoJS.AES.decrypt(password, process.env.PASS_KEY);
      decryptedPassword = bytes.toString(CryptoJS.enc.Utf8);
    } catch (err) {
      return res.status(422).json({ message: "Decryption failed. Invalid password format." });
    }

    if (!decryptedPassword) {
      return res.status(422).json({ message: "Decryption failed. Invalid password format." });
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*])(?=.*\d)(?!.*(123|234|345|456|567|678|789|890|012|111|222|333|444|555|666|777|888|999))(.{10,})$/;

    if (!passwordRegex.test(decryptedPassword)) {
      return res.status(422).json({
        message: "Validation error.",
        errors: [
          {
            key: "password",
            message:
              "Password must contain at least one uppercase, one lowercase, one special character, one digit, and be at least 10 characters long. It must not contain sequential numbers (e.g., 123) or repeated digits (e.g., 111).",
          },
        ],
      });
    }

    next();
  }
];




exports.validateAgreement = [
    body("user_id")
      .notEmpty().withMessage("User ID is required.")
      .isInt({ min: 1 }).withMessage("Invalid User ID. Must be a positive integer."),
  
    body("confirmation")
      .notEmpty().withMessage("Confirmation input is required.")
      .isString().withMessage("Confirmation must be a string.")
      .isLength({ min: 2 }).withMessage("Confirmation must be at least 2 characters long.")
      .trim(),
  
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(422).json({ message: "Validation error.", errors: errors.array() });
      }
      next();
    }
  ];


  
exports.validateResendOTP = [
    body("email_id")
      .trim()
      .notEmpty().withMessage("Email is required.")
      .isEmail().withMessage("Invalid email format.")
      .normalizeEmail(),
  
    body("user_id")
      .notEmpty().withMessage("User ID is required.")
      .isInt({ min: 1 }).withMessage("User ID must be a positive integer."),
  
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(422).json({ message: "Validation error.", errors: errors.array() });
      }
      next();
    }
  ];

  
exports.validateConfirmUser = [
    body("email_id")
      .trim()
      .notEmpty().withMessage("Email is required.")
      .isEmail().withMessage("Invalid email format.")
      .normalizeEmail(),
  
    body("confirmation")
      .trim()
      .notEmpty().withMessage("Confirmation is required.")
      .equals("yes").withMessage("Confirmation must be 'yes'."),
  
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(422).json({ message: "Validation error.", errors: errors.array() });
      }
      next();
    }
  ];