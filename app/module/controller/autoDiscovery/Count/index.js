//const constant = require('../../../../config/constant');
const jwtAuthMiddleware = require('../../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

//const validation = require('./validation');
const vulCountController = require('./vulnerabilityCountController');

//Net Vulnerability Count API  - In terms of SEVERITY , CVEID , IP ADDRESS 

router.get('/hostsvulnetcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getHostsVulNetCount);
/*
//Vulnerability Count By Severity API  - In terms of CVEID , IP ADDRESS 

router.get('/hostsvulcountbyseverity',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getHostsVulCountBySeverity);
*/
//Known Exploitable Vulnerability(KEV) Count - In terms of SEVERITY , CVEID , IP ADDRESS 

router.get('/hostsnetkevcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getHostsKEVCount);
/*
//Known Exploitable Vulnerability(KEV) Count By Severity API  - In terms of CVEID , IP ADDRESS 

router.get('/hostsnetkevcountbyseverity',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getHostsKEVCountBySeverity);
*/
// //Unique Vulnerability Count APIs  - - In terms of SEVERITY , CVEID , IP ADDRESS 

router.get('/hostsuniquevulnetcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getHostsUniqueVulCount);

/*
//Unique Vulnerability Count By Severity API - In terms of CVEID , IP ADDRESS 
router.get('/hostsuniquevulcountbyseverity',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getHostsUniqueVulCountBySeverity);
    */
//Vulnerability Count By HOSTOS Type Related APIs

router.get('/hostsvulcountbyostype',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getVulcountByOSType
);
// // Known CWE count - Total , Ip

router.get('/netcwecount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getCweNetCount
);
// //Known patches total count and by ip

router.get('/patchnetcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getPatchesNetCount
);
/*
// //Known patches total count by severity and ip
router.get('/patchnetcountbyseverity',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getPatchesNetCountBySeverity
);
*/
// //Known Ransomware Count by Ip and CVE Id
router.get('/ransomwarenetcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getRansomewareNetCount
);
/*
// known host ransomware net count
router.get('/hostransomwarenetcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getHostRansomewareNetCount
);

// //Known Ransomware Count by severity , by ip
router.get('/ransomwarenetcountbyseverity',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getRansomwareNetCountBySeverity
);
*/
// //Total ExploitDB Mapped vulnerability count

router.get('/hostsexploitdbmapvulcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getExploitDBVulCount
);
// //OWASP TOP TEN Detected CWE Count

router.get('/netowaspttcwecount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getOWASPTTCWECount
);
// //Miscellaneous APIS
/*
router.get('/cvss3netcount',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getCvssNetCount
);
*/
router.get('/epssnetcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getEpssNetCount);

/*
router.get('/global-vul-discovery-score',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getGlobalVulDiscoveryScore
);


router.get('/global-cytwin-risk-score',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getGlobalCytwinRiskScore
);

router.get('/aescount',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getAesCount
);

router.get('/aescountbyseverity',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getAesCountBySeverity
);

router.get('/aescountbyDepartment',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getAesCountByDepartment
);
router.get('/gethostsallscores',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getHostsAllScores
);

router.get('/collectiveVulnerability',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getCollectiveVulnCount
);


router.get('/assetStatus',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    vulCountController.getAssetStatus
);

//Auto Discovery  - Net Vulnerability Count API  - In terms of SEVERITY , CVEID , IP ADDRESS 

router.get('/autodiscoveryhostsvulnetcount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getAutoDiscoveryHostsVulNetCount);
*/

router.get('/vendorCount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getVulcountByVendorType
);


router.get('/deviceCount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getDeviceCount
);

router.get('/deviceVulCount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getDeviceVulCount
);

router.get('/deviceVulPatchCount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getDeviceVulPatchCount
);

router.get('/osCount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getOsCount
);

router.get('/osVulCount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getOsVulCount
);

router.get('/osVulPatchCount',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getOsVulPatchCount
);

router.get('/osVulCountIp',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getOsVulCountWithIp
);

router.get('/osVulPatchCountIp',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getOsVulPatchCountWithIp
);

router.get('/inventorized-asset',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getInventoriedHosts
);

router.get('/hostname-count',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getAutoDiscoveryHostsUniqueHostNameCount
);

router.get('/hostname-mac-count',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneIdValidation,
    //validation.scannerIdValidation,
    vulCountController.getADUniqueHostNameMacCount
);

module.exports = {
    router: router
};
