const constant = require('../../../../config/constant.js');
const jwtAuthMiddleware = require('../../../../helper/jwtFile.js');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

//const validation = require('./validation.js');
const vulListController = require('./vulnerabilityListController.js');



router.get("/getvultitledetails",
    jwtAuthMiddleware.checkValidUser,
    vulListController.getVulTitleDetails
);

// Name/CVE Details API
//router.get('/vuldetails', jwtAuthMiddleware.checkRBVMAccess, vulListController.getVulDetails);

// CVE Details By CVEID API
router.get('/cvedetails',
    jwtAuthMiddleware.checkValidUser,
    vulListController.getCVEDetails
);

//Total Vulnerability List API  - In terms of SEVERITY , CVEID , IP ADDRESS 
router.get('/hostsvultotallist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getHostsTotalVulList
);

//Total KEV Vulnerability List API  - In terms of SEVERITY , CVEID , IP ADDRESS 
router.get('/hostskevvullist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getHostsKEVVulList
);

//Total Unique Vulnerability List API  - In terms of SEVERITY , CVEID , IP ADDRESS 
router.get('/hostsuniquevullist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getHostsUniqueVulList
);

// Known CWE List - Total , Ip
router.get('/hostscwelist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getHostsCWEList
);
/*
//Total CVSS3 Vulnerability List API  - In terms of SEVERITY , CVEID , IP ADDRESS 
router.get('/cvss3list',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulListController.getHostsVulCVSS3List
);
*/
//Total EPSS Vulnerability List API  - In terms of SEVERITY , CVEID , IP ADDRESS 
router.get('/epsslist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getHostsVulEPSSList
);

//Total Available Vulnerability Patches List APIs
router.get('/vulnpatchlist', 
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getVulPatchList
);

//Total ExploitDB Mapped vulnerability list
router.get('/hostsexploitdbvullist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getExploitDBVulList
);

//OWASP TOP TEN Detected CWE List APIs
router.get('/owaspttcwelist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getOWASPTTCWEList
);

//Net Ransomware Listing APIs
router.get('/hostsransomwarelist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getHostsRansomwareList
);

//Top Vulnerable Hosts Count Related APIs
router.get('/topvulnerablehostslist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getTopVulnerableHostsList
);

//Top Unique Vulnerability by Count APIs
router.get('/topuniquevullist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.gettopUniqueVulList
);

//Vulnerability List By HOSTOS Type Related APIs
router.get('/hostsvullistbyostype',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getVulListByOSType
);
/*
router.get("/aeslist",
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulListController.getAesList
);


router.get("/ransomeware-vul-details",
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulListController.getRansomewareVulTitleDetails
);

router.get("/data-validation",
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulListController.getDataValidation
);

router.get('/total-scanned-list',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulListController.getTotalScannedList
);

router.get('/hostIP-cveID-list',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulListController.getHostIPCveidList
);

//Total Auto Discovered Vulnerability List API  - In terms of SEVERITY , CVEID , IP ADDRESS 
router.get('/autodiscoveryhostsvultotallist',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getAutoDiscoveryHostsTotalVulList
);
*/

router.get('/hostname-list',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getAutoDiscoveryHostsUniqueHostNameList
);

router.get('/hostname-mac-list',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulListController.getADUniqueHostNameMacList
);
module.exports = {
    router: router
};
