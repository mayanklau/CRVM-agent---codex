const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const updateRoleController = require('./updateRoleController');
const updateRoleValidation = require('./validation');

router.put('/',
    jwtAuthMiddleware.checkValidUser,
    updateRoleValidation.validateRequest,
    updateRoleController.updateUserRole
    );

module.exports = {
    router: router
};