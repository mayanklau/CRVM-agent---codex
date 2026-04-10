const { query, validationResult,body } = require("express-validator");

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


exports.validateRbacMenuItem = [
    body("menuName")
      .isArray({ min: 1 })
      .withMessage("menuName must be a non-empty array")
      .custom((value) => value.every((name) => typeof name === "string" && name.trim() !== ""))
      .withMessage("Each menuName must be a non-empty string"),
  
    body("menuUrl")
      .isArray({ min: 1 })
      .withMessage("menuUrl must be a non-empty array")
      .custom((value) => value.every((url) => typeof url === "string" && url.trim() !== ""))
      .withMessage("Each menuUrl must be a valid non-empty string"),
  
    body("parentId")
      .optional()
      .isArray()
      .withMessage("parentId must be an array")
      .custom((value) => value.every((id) => id === null || Number.isInteger(id)))
      .withMessage("Each parentId must be an integer or null"),
  
    // Handle validation errors
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      next();
    },
  ]; 

exports.roleIdValidation = [
    query("roleId")
    .optional()
    .isInt().withMessage("Role ID must be a valid integer."),
  
  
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

exports.updateRbacMenuItemValidation = [
  body("ids").isArray().withMessage("Ids must be an array"),
  body("ids.*").isInt().withMessage("Each ID must be an integer"),
  body("menuNames").isArray().withMessage("menuNames must be an array"),
  body("menuNames.*").isString().trim().escape().isLength({ min: 1, max: 100 }).withMessage("Menu name must be 1-100 characters long"),
  body("menuUrls").isArray().withMessage("menuUrls must be an array"),
  body("menuUrls.*").isString().trim().isLength({ min: 1, max: 255 }).withMessage("Menu URL must be 1-255 characters long"),
  body("parentIds").isArray().withMessage("parentIds must be an array"),
  body("parentIds.*").optional().custom(value => value === null || Number.isInteger(value)).withMessage("Parent ID must be an integer or null"),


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

exports.deleteRbacMenuItemValidation = [
  body("ids").isArray().withMessage("Ids must be an array"),
  body("ids.*").isInt().withMessage("Each ID must be an integer"),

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
    query("id")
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

