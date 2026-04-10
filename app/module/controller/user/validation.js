const _ = require('lodash');
const rbacRoles = require("../../models/rbacRoles")
const { Op } = require("sequelize");
const CryptoJS = require("crypto-js");
const {check, query, body, param, validationResult } = require('express-validator');


exports.addUserValidation = [
    body('first_name')
        .notEmpty()
        .withMessage('First Name is mandatory.'),

    body('last_name')
        .optional()
        .trim(),

    body('email_id')
        .notEmpty()
        .withMessage('Email Id is mandatory.')
        .isEmail()
        .withMessage('Invalid email format.'),

    body('roleId')
    .optional()
    .isInt()
    .withMessage("ID must be a valid integer.")
    .custom((value) => value === null || value > 0),

        (req, res, next) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(422).json({
                    message: 'Validation error.',
                    errors: errors.array(),
                });
            }
            next();
    },
];    

exports.updateUserValidation = [

    check('id')
        .isInt()
        .withMessage("ID must be a valid integer."),

    check('first_name')
        .notEmpty()
        .withMessage('First name is mandatory.'),
    
    check('last_name')
    .optional().trim(),

    check('email_id')
        .notEmpty()
        .withMessage('Email is required.')
        .isEmail()
        .withMessage('Invalid email format.'),

    check('roleId')
        .optional()
        .isInt()
        .withMessage("ID must be a valid integer.")
        .custom((value) => value === null || value > 0),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(422).json({
                message: 'Validation error.',
                errors: errors.array(),
            });
        }
        next();
    },
];

exports.unassignUserValidation = [
   
    param('roleId')
        .notEmpty()
        .withMessage('roleId is mandatory.')
        .isInt()
        .withMessage("RoleId must be a valid integer."),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(422).json({ errors: errors.array() });
        }
        next();
    }
];

exports.assignUserValidation = [
   
    body('roleId')
        .notEmpty()
        .withMessage('RoleId is mandatory.')
        .isInt()
        .withMessage("RoleId must be a valid integer."),
    
    body('userIds')
        .isArray().withMessage('UserIds must be an array')
        .notEmpty().withMessage('UserIds cannot be empty'),
    
    body('userIds.*')
        .isInt({ min: 1 }).withMessage('Each UserId must be a valid integer'),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(422).json({ errors: errors.array() });
        }
        next();
    }
];

exports.changePasswordValidation = [
    body('old_password')
        .notEmpty()
        .withMessage('Old Password is mandatory.'),

    body('roleName')
        .notEmpty()
        .withMessage('RoleName is required.')
        .custom(async (value) => {
            const roleExists = await rbacRoles.findOne({ 
                where: { RoleName: { [Op.eq]: value } } 
            });
            if (!roleExists) {
                throw new Error('Invalid RoleName. Role does not exist.');
            }
            return true;
        }),

    body('new_password')
        .notEmpty()
        .withMessage('New Password is mandatory.')
        .custom(async (value, { req }) => {
            if (!value) return true;

            let decryptedPassword = '';
            try {
                const bytes = CryptoJS.AES.decrypt(value, process.env.PASS_KEY);
                decryptedPassword = bytes.toString(CryptoJS.enc.Utf8);
            } catch (err) {
                throw new Error('Error decrypting new password.');
            }

            const { roleName } = req.body;
            const minPasswordLength = ['Admin', 'System-Admin', 'SuperAdmin'].includes(roleName) ? 15 : 10;

            const errors = [];

            if (!/[A-Z]/.test(decryptedPassword)) {
                errors.push('at least one uppercase letter');
            }

            if (!/[a-z]/.test(decryptedPassword)) {
                errors.push('at least one lowercase letter');
            }

            if (!/[0-9]/.test(decryptedPassword)) {
                errors.push('at least one digit');
            }

            if (!/[!@#$%^&*]/.test(decryptedPassword)) {
                errors.push('at least one special character (!@#$%^&*)');
            }

            if (decryptedPassword.length < minPasswordLength) {
                errors.push(`minimum length of ${minPasswordLength} characters`);
            }

            if (/(123|234|345|456|567|678|789|890|012|111|222|333|444|555|666|777|888|999)/.test(decryptedPassword)) {
                errors.push('no sequential or repeated numbers like 123 or 111');
            }

            if (errors.length > 0) {
                throw new Error(`Password must include: ${errors.join(', ')}.`);
            }

            return true;
            
        }),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(422).json({ 
                message: 'Validation error.', 
                errors: errors.array() 
            });
        }
        next();
    }
];

