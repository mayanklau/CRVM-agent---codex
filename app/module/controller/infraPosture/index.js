const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const infraPostureController = require('./infraPostureController');
const validation = require('./validation');

//Zone Switch API
//In below route validation file is in helper 
//router.get('/zoneswitch', validation.zoneSwitchDataPreloader);

//Scanned Host Net Count API
router.get('/scannedhostsnetcount',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    infraPostureController.getScannedHostsNetCount
);

router.get('/completescannedhostsnetcount',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    infraPostureController.getCompleteScannedNetCount
);
//Scanned Hosts Count By OS Type
router.get('/scannedhostscountbyostype',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    infraPostureController.getScannedHostsCountByOSType
);

//Scanned Host Details By HostIP
router.get('/scannedhostdetailsbyhostip',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.hostIPValidation,
    infraPostureController.getScannedHostDetailsByHostIP
);

// complete scanner data 
router.get('/completescannedhostslist',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    infraPostureController.getCompleteScannedHostsList
);

// tenable unique scanner data 
router.get('/tenableuniquecannedhostslist',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    infraPostureController.getCompleteUniqueScannedHostsList
);



//Scanned Host List Using Pagination
router.get('/scannedhostslist',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    infraPostureController.getScannedHostsList
);

//Removed Scanned Host List Using Pagination
router.get('/removedscannedhostslist',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    infraPostureController.getRemovedScannedHostsList
);


router.get('/scannedhostslistassetreachabilitybased',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    infraPostureController.getScannedHostsListAssetReachabilityBased
);

//Auto Discovery Scanned Host Net Count API
router.get('/autodiscoveryhostsnetcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.checkValidation,
    infraPostureController.getAutoDiscoveryHostsNetCount
);

//Auto Discovery Host List Using Pagination
router.get('/autodiscoveryhostslist',
    jwtAuthMiddleware.checkValidUser,
    //validation.checkValidation,
    infraPostureController.getAutoDiscoveryHostsList
);


//Auto Discovery Scanned Host Net Count API
router.get('/eyautodiscoveryhostsnetcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.checkValidation,
    infraPostureController.getEyAutoDiscoveryHostsNetCount
);

//Auto Discovery Host List Using Pagination
router.get('/eyautodiscoveryhostslist',
    jwtAuthMiddleware.checkValidUser,
    //validation.checkValidation,
    infraPostureController.getEyAutoDiscoveryHostsList
); 

//CMDB Uploaded Host Net Count API
router.get('/cmdbbhostsnetcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.checkValidation,
    infraPostureController.getCMDBHostNetCount
);

//CMDB Uploaded Host Net Count API
router.get('/scanneruploadedhostsnetcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.checkValidation,
    infraPostureController.getScannerUploadedHostNetCount
);

// auto discovery vul count by severity 
router.get('/autoDiscoveryVulseverityOld',
    jwtAuthMiddleware.checkValidUser,
    //validation.checkValidation,
    infraPostureController.autoDiscoveryVulcountBySeverity
);

router.get('/autodiscoveryhostsnetcountOld',
    jwtAuthMiddleware.checkValidUser,
    //validation.checkValidation,
    infraPostureController.getAutoDiscoveryHostsNetCountOld
);

//Auto Discovery Host List Using Pagination
router.get('/autodiscoveryhostslistOld',
    jwtAuthMiddleware.checkValidUser,
    //validation.checkValidation,
    infraPostureController.getAutoDiscoveryHostsListOld
);

router.get('/switchdiscoverydetails',
    jwtAuthMiddleware.checkValidUser,
    infraPostureController.getSwitchDiscoveryDetails
);

router.get('/switchdiscoverysummary',
    jwtAuthMiddleware.checkValidUser,
    infraPostureController.getSwitchDiscoverySummary
);
 

 

module.exports = {
    router: router
};