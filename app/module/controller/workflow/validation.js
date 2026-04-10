const { query, validationResult ,body} = require("express-validator");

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



exports.updateTicketValidation = [
    body("ticketId")
      .isInt({ min: 1 }).withMessage("Ticket ID must be a valid positive integer.")
      .notEmpty().withMessage("Ticket ID is required."),
  
    body("technicianEmailId")
      .isEmail().withMessage("Technician Email ID must be a valid email address.")
      .notEmpty().withMessage("Technician Email ID is required.")
      .normalizeEmail(),
  
    body("statusId")
      .isInt({ min: 1 }).withMessage("Status ID must be a valid positive integer.")
      .notEmpty().withMessage("Status ID is required."),
  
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


  exports.ticketApproveRejectValidation = [
    body("data").isObject().withMessage("Data object is required."),
  
    body("data.rejected")
      .isArray().withMessage("Rejected must be an array.")
      .notEmpty().withMessage("Rejected array cannot be empty.")
      .custom((rejected) => {
        rejected.forEach((item, index) => {
          if (!item.Id || typeof item.Id !== "number") {
            throw new Error(`Invalid or missing Ticket ID at rejected[${index}]`);
          }
        });
        return true;
      }),
  
    body("data.approved")
      .isArray().withMessage("Approved must be an array.")
      .notEmpty().withMessage("Approved array cannot be empty.")
      .custom((approved) => {
        approved.forEach((item, index) => {
          if (!item.Id || typeof item.Id !== "number") {
            throw new Error(`Invalid or missing Ticket ID at approved[${index}]`);
          }
          if (!item.subject || typeof item.subject !== "string") {
            throw new Error(`Invalid or missing subject at approved[${index}]`);
          }
          if (!item.description || typeof item.description !== "string") {
            throw new Error(`Invalid or missing description at approved[${index}]`);
          }
          if (!item.departmentId || typeof item.departmentId !== "number") {
            throw new Error(`Invalid or missing departmentId at approved[${index}]`);
          }
          if (!item.priority || typeof item.priority !== "string") {
            throw new Error(`Invalid or missing priority at approved[${index}]`);
          }
          if (!item.requesterEmailId || !/^\S+@\S+\.\S+$/.test(item.requesterEmailId)) {
            throw new Error(`Invalid or missing requesterEmailId at approved[${index}]`);
          }
          if (!item.technicianEmailId || !/^\S+@\S+\.\S+$/.test(item.technicianEmailId)) {
            throw new Error(`Invalid or missing technicianEmailId at approved[${index}]`);
          }
          if (item.comment && typeof item.comment !== "string") {
            throw new Error(`Invalid comment at approved[${index}]`);
          }
          if (item.resolution && typeof item.resolution !== "string") {
            throw new Error(`Invalid resolution at approved[${index}]`);
          }
        });
        return true;
      }),
  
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


    exports.updateRequestDetailsValidation = [
        body("id").isInt().withMessage("A valid numeric ID is required."),
        body("Priority").isIn(["Critical", "High", "Medium", "Low"]).withMessage("Priority is required and must be one of: Critical, High, Medium, Low."),
        body("RequesterEmailId").isEmail().withMessage("RequesterEmailId is required and must be a valid email."),
        body("TechnicianEmailId").isEmail().withMessage("TechnicianEmailId is required and must be a valid email."),
        body("DepartmentId").isInt().withMessage("Department ID is required and must be a number."),
        body("StatusId").isInt().withMessage("Status ID is required and must be a number."),
        body("dueDate").optional().isISO8601().withMessage("Invalid date format for dueDate."),
        body("createdDate").optional().isISO8601().withMessage("Invalid date format for createdDate."),
    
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
    
    exports.createTicketValidation = [
        body("request.subject").isString().trim().notEmpty().withMessage("Subject is required."),
        body("request.description").isString().trim().notEmpty().withMessage("Description is required."),
        body("request.priority.name").isIn(["Critical", "High", "Medium", "Low", "Normal"])
            .withMessage("Priority must be one of: Critical, High, Medium, Low, Normal."),
        body("request.requester.email_id").isEmail().withMessage("Valid requester email is required."),
        body("request.group.id").isInt().withMessage("Department ID must be a valid number."),
        body("request.technician.email_id").isEmail().withMessage("Valid technician email is required."),
        body("request.asset.name").isString().trim().notEmpty().withMessage("Asset name is required."),
        body("request.vulnerability.name").isString().trim().notEmpty().withMessage("Vulnerability name is required."),
    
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


    exports.getVulnerabilityListValidation = [
        query("IpAddress").optional().isIP().withMessage("Invalid IP address format."),
        (req, res, next) => {
          const errors = validationResult(req);
          if (!errors.isEmpty()) {
            return res.status(422).json({ message: "Validation error.", errors: errors.array() });
          }
          next();
        },
      ];
      

      exports.deleteRequestDetailsValidation = [
        query("id").isInt().withMessage("A valid numeric ID is required."),
        (req, res, next) => {
          const errors = validationResult(req);
          if (!errors.isEmpty()) {
            return res.status(422).json({
              message: "Validation error.",
              errors: errors.array(),
            });
          }
          next();
        },
      ];

exports.getMTTRValidation = [
  query("hostIp").optional().isIP().withMessage("Invalid IP address format."),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        message: "Validation error.",
        errors: errors.array(),
      });
    }
    next();
  },
];

exports.createTechnicianValidation = [
body("name")
  .trim()
  .notEmpty()
  .withMessage("Name is required.")
  .isLength({ min: 2, max: 100 })
  .withMessage("Name must be between 2 and 100 characters.")
  .matches(/^[A-Za-z\s]+$/)
  .withMessage("Name must contain only letters and spaces."),
  body("email")
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Email must be a valid email address.")
    .normalizeEmail(),

  body("deptId")
    .notEmpty()
    .withMessage("DeptId is required.")
    .isInt({ min: 1 })
    .withMessage("DeptId must be a valid positive integer."),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: "False",
        message: "Validation error.",
        errors: errors.array(),
      });
    }
    next();
  },
];

exports.createDepartmentValidation = [
body("departmentName")
  .trim()
  .notEmpty()
  .withMessage("Name is required.")
  .isLength({ min: 2, max: 100 })
  .withMessage("Department name must be between 2 and 100 characters.")
  .matches(/^[A-Za-z\s]+$/)
  .withMessage("Department name must contain only letters and spaces.")
    .escape(),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: "False",
        message: "Validation error.",
        errors: errors.array(),
      });
    }
    next();
  },
];
