const { body, validationResult } = require('express-validator');

exports.validateUpdateAllRequest = [
    body('count')
        .optional()
        .isInt({ min: 1 }).withMessage('Count must be a positive integer'),
    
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

