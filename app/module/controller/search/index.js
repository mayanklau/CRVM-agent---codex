const constant = require('../../../config/constant.js');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const searchFunctionalityController = require('./searchFunctionalityController.js');
const validation = require('.///validation.js');

//Provide CVE TO HostIP MAPPING, HostIP To CVE Mapping and Patches to CVE Data Mapping  With Pagination

router.get('/searchCVEID',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneId//validation,
    //validation.scannerId//validation,
    searchFunctionalityController.executeSearchOnCVEID
);

router.get('/searchHostIP',
    jwtAuthMiddleware.checkValidUser,
    //validation.zoneId//validation,
    //validation.scannerId//validation,
    searchFunctionalityController.executeSearchOnHostIP
);

//router.get('/searchPatch', jwtAuthMiddleware.checkRBVMAccess ,  searchFunctionalityController.executeSearchOnPatches);

router.get('/attack-technique-name',
    jwtAuthMiddleware.checkValidUser,
    searchFunctionalityController.getAllAttackTechniqueNames);

router.get('/cve-id',
    jwtAuthMiddleware.checkValidUser,
    searchFunctionalityController.getCveId
);

router.get('/defense-technique-name',
    jwtAuthMiddleware.checkValidUser,
    searchFunctionalityController.getAllDefenseTechniqueNames
);


module.exports = {
    router: router
};