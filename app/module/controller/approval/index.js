const constant = require('../../../config/constant.js');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const approvalController = require('../approval/approvalFunctionalityController.js');
const validation = require('./validation.js');

router.get('/scannerResultlist',
    jwtAuthMiddleware.checkValidUser,
    approvalController.listUploadedScannedResult
);

router.get('/approveRejectUploadScannerResult',
    jwtAuthMiddleware.checkValidUser,
    
    approvalController.approveRejectUploadScannerResult
);
router.get('/previewcsvrecords',
    jwtAuthMiddleware.checkValidUser,
    approvalController.previewUploadedRecords);
module.exports = {
    router: router
};
