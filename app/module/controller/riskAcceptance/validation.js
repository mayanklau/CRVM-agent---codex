
const {query,body, validationResult } = require("express-validator");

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
  
  exports.addValidation = [
    query('userid')
        .notEmpty().withMessage('UserId is required')
        .isInt().withMessage('UserId must be an integer'),
    
    (req, res, next) => {
        const errors = validationResult(req);
        const customErrors = [];

        if (!errors.isEmpty()) {
            errors.array().forEach(error => {
                customErrors.push({ key: error.param, message: error.msg });
            });
        }

        if (!req.file) {
            customErrors.push({ key: 'file', message: 'Please upload file' });
        }

        if (customErrors.length > 0) {
            return res.status(422).json({
                message: 'Validation error.',
                errors: customErrors,
            });
        }

        next();
    }
];

exports.validateIpAddress = [
    query("IpAddress")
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

  exports.validateRiskAcceptance = [
    query("userid").notEmpty().withMessage("User ID is required"),
    body("VulnerabilityTitle").notEmpty().withMessage("VulnerabilityTitle is required"),
    body("IpAddress").notEmpty().isIP().withMessage("IpAddress is required"),
    body("StartDate").notEmpty().withMessage("StartDate is required"),
    body("ExpiryDate").notEmpty().withMessage("ExpiryDate is required"),
    body("Reason").notEmpty().withMessage("Reason is required"),
  ];



exports.validateRiskAcceptanceQuery = [
  query("filename").optional().trim().isString().withMessage("Filename must be a string."),
  query("zoneId").optional().isInt().withMessage("zoneId must be a valid integer."),
  query("scannerId").optional().isInt().withMessage("scannerId must be a valid integer."),
  query("pageNumber").optional().isInt({ min: 1 }).withMessage("pageNumber must be a positive integer."),
  query("pageSize").optional().isInt({ min: 1 }).withMessage("pageSize must be a positive integer."),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ message: "Validation error.", errors: errors.array() });
    }
    next();
  }
];



exports.validateRiskAcceptanceDetailsQuery = [
  query("pageNumber").optional().isInt({ min: 1 }).withMessage("pageNumber must be a positive integer."),
  query("pageSize").optional().isInt({ min: 1 }).withMessage("pageSize must be a positive integer."),
  query("IpAddress").optional().trim().isIP().withMessage("IpAddress must be a valid IP address."),
  query("title").optional().trim().isString().withMessage("title must be a string."),
  query("userId").optional().isInt().withMessage("userId must be a valid integer."),
  query("zoneId").optional().isInt().withMessage("zoneId must be a valid integer."),
  query("scannerId").optional().isInt().withMessage("scannerId must be a valid integer."),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ message: "Validation error.", errors: errors.array() });
    }
    next();
  }
];



exports.validateAddRiskAcceptanceRecordsVulnerability = [
  query("zoneId").notEmpty().isInt().withMessage("zoneId must be a valid integer."),
  query("scannerId").notEmpty().isInt().withMessage("scannerId must be a valid integer."),

  body("records").isArray({ min: 1 }).withMessage("Records must be a non-empty array."),
  body("records.*.userId").notEmpty().isInt().withMessage("userId must be a valid integer."),
  body("records.*.vulnerabilityTitle").notEmpty().isString().withMessage("Vulnerability Title is required."),
  body("records.*.ipAddress").notEmpty().isString().withMessage("IP Address is required."),
  body("records.*.startDate").notEmpty().isISO8601().withMessage("Start Date must be a valid date."),
  body("records.*.endDate").notEmpty().isISO8601().withMessage("Expiry Date must be a valid date."),
  body("records.*.reason").notEmpty().isString().withMessage("Reason is required."),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ message: "Validation error.", errors: errors.array() });
    }
    next();
  }
];

exports.validateAddRiskAcceptanceRecordsIp = [
  query("zoneId").notEmpty().isInt().withMessage("zoneId must be a valid integer."),
  query("scannerId").notEmpty().isInt().withMessage("scannerId must be a valid integer."),

  body("records").isArray({ min: 1 }).withMessage("Records must be a non-empty array."),
  body("records.*.userId").notEmpty().isInt().withMessage("userId must be a valid integer."),
  body("records.*.ipAddress").notEmpty().isString().withMessage("IP Address is required."),
  body("records.*.startDate").notEmpty().isISO8601().withMessage("Start Date must be a valid date."),
  body("records.*.endDate").notEmpty().isISO8601().withMessage("Expiry Date must be a valid date."),
  body("records.*.reason").notEmpty().isString().withMessage("Reason is required."),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ message: "Validation error.", errors: errors.array() });
    }
    next();
  }
];


exports.validateGetVulnerabilityListById = [
  query("userid")
    .notEmpty()
    .withMessage("UserId is required")
    .isInt()
    .withMessage("UserId must be a valid integer"),

  query("status")
    .optional()
    .isString()
    .withMessage("Status must be a string"),

  query("zoneId")
    .optional()
    .isInt()
    .withMessage("ZoneId must be a valid integer"),

  query("scannerId")
    .optional()
    .isInt()
    .withMessage("ScannerId must be a valid integer"),

  query("pageNumber")
    .optional()
    .isInt({ min: 1 })
    .withMessage("PageNumber must be a positive integer"),

  query("pageSize")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("PageSize must be between 1 and 100"),
];


exports.validateApproveVulnerabilityRiskAcceptance = [
  body("data")
    .isObject()
    .withMessage("Data must be an object with 'approved' and 'rejected' arrays"),

  body("data.approved")
    .isArray()
    .withMessage("Approved must be an array"),

  body("data.approved.*.Id")
    .isInt()
    .withMessage("Each approved item must have a valid integer Id"),

  body("data.approved.*.UserId")
    .isInt()
    .withMessage("UserId must be a valid integer"),

  body("data.approved.*.VulnerabilityTitle")
    .notEmpty()
    .withMessage("VulnerabilityTitle is required")
    .isString()
    .withMessage("VulnerabilityTitle must be a string"),

  body("data.approved.*.Reason")
    .notEmpty()
    .withMessage("Reason is required")
    .isString()
    .withMessage("Reason must be a string"),

  body("data.approved.*.StartDate")
    .optional()
    .isISO8601()
    .withMessage("StartDate must be a valid date format (YYYY-MM-DD)"),

  body("data.approved.*.EndDate")
    .optional()
    .isISO8601()
    .withMessage("EndDate must be a valid date format (YYYY-MM-DD)"),

  body("data.rejected")
    .isArray()
    .withMessage("Rejected must be an array"),

  body("data.rejected.*.Id")
    .isInt()
    .withMessage("Each rejected item must have a valid integer Id"),

  body("data.rejected.*.Feedback")
    .notEmpty()
    .withMessage("Feedback is required for rejected items")
    .isString()
    .withMessage("Feedback must be a string"),
];

exports.validateAddListRiskAcceptanceByTitle = [
  body("records")
    .isArray({ min: 1 })
    .withMessage("Records should be an array and must not be empty"),

  body("records.*.userId")
    .isInt()
    .withMessage("User ID must be a valid integer"),

  body("records.*.vulnerabilityTitle")
    .notEmpty()
    .withMessage("Vulnerability Title is required")
    .isString()
    .withMessage("Vulnerability Title must be a string"),

  body("records.*.ipAddress")
    .notEmpty()
    .withMessage("IP Address is required")
    .isString()
    .withMessage("IP Address must be a string"),

  body("records.*.startDate")
    .notEmpty()
    .withMessage("Start Date is required")
    .isISO8601()
    .withMessage("Start Date must be a valid date format (YYYY-MM-DD)"),

  body("records.*.endDate")
    .notEmpty()
    .withMessage("Expiry Date is required")
    .isISO8601()
    .withMessage("Expiry Date must be a valid date format (YYYY-MM-DD)"),

  body("records.*.reason")
    .notEmpty()
    .withMessage("Reason is required")
    .isString()
    .withMessage("Reason must be a string"),
];