const { query, param, validationResult, body } = require("express-validator");

exports.checkValidation = [
  query("zoneId")
    .isInt().withMessage("Zone ID must be a valid integer.")
    .notEmpty().withMessage("Zone ID is mandatory."),

  query("scannerId")
    .isInt().withMessage("Scanner ID must be a valid integer.")
    .notEmpty().withMessage("Scanner ID is mandatory."),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        message: "Validation error.",
        errors: errors.array(),
      });
    }
    next();
  }
];

exports.idValidation = [
  param("id")
    .isInt().withMessage("ID must be a valid integer.")
    .notEmpty().withMessage("ID is mandatory."),


  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        message: "Validation error.",
        errors: errors.array(),
      });
    }
    next();
  }
];

exports.addRbacRoleValidation = [
  body("roleName")
  .isString().withMessage("Role name must be a string")
  .trim()
  .matches(/^[a-zA-Z0-9-_ ]+$/).withMessage("Role name contains invalid characters"),

  // Handle validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

exports.updateRbacRoleValidation = [
  param("roleId")
    .isInt().withMessage("Role ID must be a valid integer.")
    .notEmpty().withMessage("Role ID is mandatory."),

  body("roleDescription")
  .optional({ checkFalsy: true }) // allows empty or undefined
  .isString().withMessage("Role description must be a string")
  .matches(/^[a-zA-Z0-9_.\- ]*$/).withMessage("Role description contains invalid characters"),

  // Handle validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

