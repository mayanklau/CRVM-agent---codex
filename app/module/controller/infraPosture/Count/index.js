const constant = require('../../../../config/constant');
const jwtAuthMiddleware = require('../../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const infraPostureController = require('./infraPostureCountController');
const validation = require('./validation');

//Scanned Host Net Count API
router.get('/scannedhostsnetcount',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    infraPostureController.getScannedHostsNetCount
);
//Scanned Hosts Count By OS Type
router.get('/scannedhostscountbyostype',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    infraPostureController.getScannedHostsCountByOSType
);

router.get('/sshhostscount',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    infraPostureController.getSshHostCount
);

module.exports = {
    router: router
};