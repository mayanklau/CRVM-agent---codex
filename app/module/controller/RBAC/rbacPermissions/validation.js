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

exports.roleIdValidation = [
    query("roleId")
      .isInt().withMessage("Role ID must be a valid integer.")
      .notEmpty().withMessage("Role ID is mandatory."),
  
  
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

exports.addRbacPermissionsValidation = [
    body("roleId").isInt({ min: 1 }).withMessage("RoleId must be a valid integer"),
    body("permissions").isArray().withMessage("Permissions must be an array"),
    body("permissions.*.menuId").isInt({ min: 1 }).withMessage("MenuId must be a valid integer"),
    body("permissions.*.read").optional().isBoolean().withMessage("Read must be boolean"),
    body("permissions.*.write").optional().isBoolean().withMessage("Write must be boolean"),
    body("permissions.*.del").optional().isBoolean().withMessage("Delete must be boolean"),

    // Handle validation errors
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(422).json({ errors: errors.array() });
      }
      next();
    },
];   

exports.updateRbacPermissionValidation = [
  body("*.roleId").isInt({ min: 1 }).withMessage("RoleId must be a valid integer"),
  body("*.permissions").isArray().withMessage("Permissions must be an array"),
  body("*.permissions.*.menuId").isInt({ min: 1 }).withMessage("MenuId must be a valid integer"),
  body("*.permissions.*.read").optional().isBoolean().withMessage("Read must be boolean"),
  body("*.permissions.*.write").optional().isBoolean().withMessage("Write must be boolean"),
  body("*.permissions.*.del").optional().isBoolean().withMessage("Delete must be boolean"),

    // Handle validation errors
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(422).json({ errors: errors.array() });
      }
      next();
    },
]; 

exports.addUpdateRbacPermissionsValidation = [
  body("roleId").isInt({ min: 1 }).withMessage("RoleId must be a valid integer"),
  body("permissions").isArray().withMessage("Permissions must be an array"),
  body("permissions.*.menuId").isInt({ min: 1 }).withMessage("MenuId must be a valid integer"),
  body("permissions.*.read").optional().isBoolean().withMessage("Read must be boolean"),
  body("permissions.*.write").optional().isBoolean().withMessage("Write must be boolean"),
  body("permissions.*.del").optional().isBoolean().withMessage("Delete must be boolean"),

  // Handle validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }
    next();
  },
]; 

exports.deleteRbacPermissionValidation = [
  body('roleId')
    .isInt({ min: 1 }).withMessage('RoleId must be a valid integer')
    .notEmpty().withMessage('RoleId is mandatory'),

  body('menuIds')
    .isArray().withMessage('MenuIds must be an array')
    .notEmpty().withMessage('MenuIds cannot be empty'),

  body('menuIds.*')
    .isInt({ min: 1 }).withMessage('Each MenuId must be a valid integer'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }
    next();
  },
];
