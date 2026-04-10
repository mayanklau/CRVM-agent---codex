const _ = require('lodash');
const {check , body,query, validationResult } = require("express-validator");
const User = require("../../../module/models/user")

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

  exports.getHeatMapDetailsValidation = [
    body("userId")
        .notEmpty().withMessage("User ID is required")
        .isInt().withMessage("User ID must be an integer"),
    body("controlId")
        .isInt().withMessage("Control ID must be an integer")
        .optional(),
        
    
    body("threatId")
        .isInt().withMessage("Threat ID must be an integer")
        .optional(),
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

exports.addHeatMapDetailsValidation = [
    body("controlId")
        .notEmpty().withMessage("Control ID is required")
        .isInt().withMessage("Control ID must be an integer"),
    
    body("threatId")
        .notEmpty().withMessage("Threat ID is required")
        .isInt().withMessage("Threat ID must be an integer"),
    
    body("probability")
        .notEmpty().withMessage("Probability is required")
        .isString().withMessage("Probability must be a string"),
    
    body("impact")
        .notEmpty().withMessage("Impact is required")
        .isString().withMessage("Impact must be a string"),
];



exports.validateControlOrThreatValidation = [
    body("type")
        .notEmpty().withMessage("Type is required")
        .isIn(["control", "threat"]).withMessage("Type must be either 'control' or 'threat'"),

    body("value")
        .notEmpty().withMessage("Value is required")
        .isString().withMessage("Value must be a string")
        .isLength({ min: 3, max: 100 }).withMessage("Value must be between 3 and 100 characters"),
];


