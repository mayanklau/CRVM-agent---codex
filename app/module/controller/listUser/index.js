const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const listUserController = require('./listUserController');

router.get('/',
    jwtAuthMiddleware.checkValidUser,
    listUserController.listUsers
);

module.exports = {
    router: router
};