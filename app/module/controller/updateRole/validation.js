const _ = require('lodash');
const moment = require('moment');
const { body, validationResult } = require('express-validator');

exports.validateRequest = [
    body('id')
        .notEmpty().withMessage('ID is required')
        .isInt().withMessage('ID must be an integer'),
    
    body('role_id')
        .notEmpty().withMessage('Role ID is required')
        .isInt().withMessage('Role ID must be an integer'),
    
    body('role_expiration_date')
        .notEmpty().withMessage('Role expiration date is required')
        .isISO8601().withMessage('Role expiration date must be a valid date (YYYY-MM-DD)'),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];
