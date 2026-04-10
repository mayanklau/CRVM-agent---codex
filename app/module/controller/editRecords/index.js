const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const editRecordsController = require('./editRecordsController');
const validation = require('./validation.js')

router.get('/getSchema/:dataType',
    jwtAuthMiddleware.checkValidUser,
    editRecordsController.getSchema);
router.get('/getRecords/:dataType',
    jwtAuthMiddleware.checkValidUser,
    editRecordsController.getRecords);
router.put('/updateRecords/:dataType',
    jwtAuthMiddleware.checkValidUser,
    editRecordsController.updateRecords);


module.exports = {
    router: router
};