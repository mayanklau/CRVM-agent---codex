const constant = require('../../../../config/constant');
const jwtAuthMiddleware = require('../../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const infraPostureController = require('./infraPostureListController');
const validation = require('../../../../helper///validation');

//Scanned Host List Using Pagination
router.get('/mappedscannedhostslist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneId//validation,
    //validation.scannerId//validation,
    //validation.sort//validation,
    infraPostureController.getMappedScannedHostsList
);

router.get('/totalscannedhostslist',
    jwtAuthMiddleware.checkValidUser,
    infraPostureController.getTotalScannedHostsList
);

router.get('/scannedhostslistassetreachabilitybased',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneId//validation,
    //validation.scannerId//validation,
    //validation.sort//validation,
    infraPostureController.getScannedHostsListAssetReachabilityBased
);

//Scanned Host Details By HostIP
router.get('/scannedhostdetailsbyhostip',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneId//validation,
    //validation.scannerId//validation,
    // //validation.hostIP//validation,
    //validation.sort//validation,
    infraPostureController.getScannedHostDetailsByHostIP
);

router.get('/autoscannedhostdetails',
    jwtAuthMiddleware.checkValidUser,
    infraPostureController.getSshScannedHostsListByPatches
);

/*
//CMDB Uploaded Host Net Count API
router.get('/cmdbbhostsnetcount',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    infraPostureController.getCMDBHostNetCount
);
*/
module.exports = {
    router: router
};