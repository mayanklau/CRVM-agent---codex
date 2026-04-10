const { query, body, validationResult } = require('express-validator');

exports.checkValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      status: "validation_error",
      errors: errors.array().map(e => ({ field: e.param, message: e.msg }))
    });
  }
  next();
};

exports.validateSourceId = [
  body('sourceId')
    .exists().withMessage('sourceId is required')
    .bail()
    .isInt({ gt: 0 }).withMessage('sourceId must be a positive integer'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        status: 'validation_error',
        errors: errors.array().map(e => ({ field: e.param, message: e.msg })),
      });
    }
    next();
  }
];

