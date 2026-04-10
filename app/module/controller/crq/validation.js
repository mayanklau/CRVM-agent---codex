const { body,query, validationResult } = require("express-validator");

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

  exports.validateIpAddress = [
    query("hostIp")
      .optional()
      .isIP()
      .withMessage("Invalid IP address format"),
  
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: "Validation error.",
          errors: errors.array(),
        });
      }
      next();
    },
  ];



exports.validateCrqDetails = [

  body("Id").isInt({ gt: 0 }).withMessage("Valid Id is required."),
  body("AssetValue").optional().isFloat({ min: 0 }).withMessage("AssetValue must be a positive number."),
  body("CompensatoryControl").optional().isString().withMessage("CompensatoryControl must be a string."),
  body("CompensatoryControlAmount").optional().isFloat({ min: 0 }).withMessage("CompensatoryControlAmount must be a positive number."),
  body("TotalCompensatoryControlNumbers").optional().isInt({ min: 0 }).withMessage("TotalCompensatoryControlNumbers must be a positive integer."),
  body("ALE_b").optional().isFloat({ min: 0 }).withMessage("ALE_b must be a positive number."),
  body("ALE_a").optional().isFloat({ min: 0 }).withMessage("ALE_a must be a positive number."),
  body("CapitalSecurity").optional().isFloat({ min: 0 }).withMessage("CapitalSecurity must be a positive number."),
  body("ActualLossMagnitude").optional().isFloat({ min: 0 }).withMessage("ActualLossMagnitude must be a positive number."),
  body("ExpectedLossMagnitude").optional().isFloat({ min: 0 }).withMessage("ExpectedLossMagnitude must be a positive number."),
  body("TotalYear").optional().isInt({ min: 0 }).withMessage("TotalYear must be a positive integer."),
  body("Depreciation").optional().isFloat({ min: 0 }).withMessage("Depreciation must be a positive number."),
  body("EconomicCapital").optional().isFloat({ min: 0 }).withMessage("EconomicCapital must be a positive number."),
  body("NumberOfPastIncidents").optional().isInt({ min: 0 }).withMessage("NumberOfPastIncidents must be a positive integer."),
  body("TotalObservedPeriod").optional().isInt({ min: 0 }).withMessage("TotalObservedPeriod must be a positive integer."),
  body("ThreatExposure").optional().isFloat({ min: 0 }).withMessage("ThreatExposure must be a positive number."),
  body("AssetReachability").optional().isFloat({ min: 0 }).withMessage("AssetReachability must be a positive number."),
  body("AssetWeight").optional().isFloat({ min: 0 }).withMessage("AssetWeight must be a positive number."),
  body("AssetCriticality").optional().isFloat({ min: 0 }).withMessage("AssetCriticality must be a positive number."),
  body("SecurityCost").optional().isFloat({ min: 0 }).withMessage("SecurityCost must be a positive number."),
  body("EstimatedLossPerEvent").optional().isFloat({ min: 0 }).withMessage("EstimatedLossPerEvent must be a positive number."),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ message: "Validation error.", errors: errors.array() });
    }
    next();
  }
];
