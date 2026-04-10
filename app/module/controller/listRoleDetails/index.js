const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const listRoleDetailsController = require('./listRoleDetailsController');

router.get('/',
    jwtAuthMiddleware.checkValidUser,
    listRoleDetailsController.listRoleDetails
);

router.get('/:id',
    jwtAuthMiddleware.checkValidUser,
    listRoleDetailsController.getUserDetailsById
)

module.exports = {
    router: router
};