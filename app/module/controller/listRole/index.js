const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const listRoleController = require('./listRoleController');

router.get('/',
    jwtAuthMiddleware.checkValidUser,
    listRoleController.getUserRoles
);

module.exports = {
    router: router
};