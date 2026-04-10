const constant = require('../../../config/constant');

const jwtAuthMiddleware = require('../../../helper/jwtFile')
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const scannerDataController = require('./scannerDataController');
const validation = require('./validation');

router.get('/',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    scannerDataController.getScanNumbers
);

module.exports = {
    router: router
};