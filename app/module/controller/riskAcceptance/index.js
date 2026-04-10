const constant = require('../../../config/constant.js');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const riskAcceptanceController = require('./riskAcceptanceController.js');
const { upload } = require('../../../helper/file.js');
const jwtAuthMiddleware = require("../../../helper/jwtFile");
const validation = require('.///validation.js')


router.post('/upload-vulnerability-title',
    upload,
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    //validation.add//validation,
    //validation.validateRiskAcceptance,
    riskAcceptanceController.addRiskAcceptanceVulnerability
);

router.post('/upload-ip',
    upload,
    jwtAuthMiddleware.checkValidUser,
    // ////validation.check//validation,
    // //validation.add//validation,
    riskAcceptanceController.addRiskAcceptanceIP
);

// router.get('/vulnerabilityTitle-count',
//     jwtAuthMiddleware.checkRBVMAccess,
//     riskAcceptanceController.getRiskAcceptanceCount
// );

router.get('/approved-ip-list',
    jwtAuthMiddleware.checkValidUser,
    // ////validation.check//validation,
    riskAcceptanceController.getApprovedIpList
);
router.get('/approved-vulnerability-title-list',
    jwtAuthMiddleware.checkValidUser,
    // ////validation.check//validation,
    // //validation.validateApproveVulnerabilityRiskAcceptance,
    riskAcceptanceController.getApprovedVulnerabilityList
);

router.get('/ip-list',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    riskAcceptanceController.getIpList
);

router.get('/ip-list-id',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    //validation.validateGetVulnerabilityListById,
    riskAcceptanceController.getIpListById
);
router.get('/vulnerability-list',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    riskAcceptanceController.getVulnerabilityList
)

router.get('/vulnerability-list-id',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    //validation.validateGetVulnerabilityListById,
    riskAcceptanceController.getVulnerabilityListById
)

router.post('/ip-risk-approval',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    riskAcceptanceController.approveIpRiskAcceptance
);
router.post('/vulnerability-title-risk-approval',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    riskAcceptanceController.approveVulnerabilityRiskAcceptance
);

router.post('/risk-acceptance-ip',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    //validation.validateAddRiskAcceptanceRecordsIp,
    riskAcceptanceController.addListRiskAcceptanceIP
);

router.post('/risk-acceptance-title',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    //validation.validateAddListRiskAcceptanceByTitle,
    riskAcceptanceController.addListRiskAcceptanceByTitle
);

router.get('/risk-acceptance-details',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    //validation.validateAddRiskAcceptanceRecordsVulnerability,
    riskAcceptanceController.getRiskAcceptanceDetailsVulneravilityTitle
);

router.get('/risk-acceptance-uploaded-records-vulnerability-title/:type?',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    //validation.validateRiskAcceptanceQuery,
    riskAcceptanceController.getRiskAcceptanceUploadedRecordsVulnerabilityTitle
);

router.get('/risk-acceptance-uploaded-records-ip/:type?',
    jwtAuthMiddleware.checkValidUser,
    ////validation.check//validation,
    //validation.validateRiskAcceptanceQuery,
    riskAcceptanceController.getRiskAcceptanceUploadedRecordsIP
);


module.exports = {
    router: router
};

