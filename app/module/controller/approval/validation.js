const { check,query, validationResult } = require("express-validator");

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
        const cleanErrors = errors.array().map(({ value, ...rest }) => rest);
      return res.status(422).json({
        message: "Validation error.",
        errors: cleanErrors,
        });
      }
      next();
    }
  ];
