const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile')
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const metricsController = require('./metricsController');
const metricsValidation = require('./validation');


router.get('/risk-classification-details',
    jwtAuthMiddleware.checkValidUser,
    metricsValidation.checkValidation,
    metricsController.getAssetRiskClassificationDetails
);
router.get('/hardware-type/:type',
    jwtAuthMiddleware.checkValidUser,
    metricsValidation.checkValidation,
    metricsController.getHardwareType
);
// router.get('/system-type/:type',
//     jwtAuthMiddleware.checkValidUser,
//     metricsValidation.checkValidation,
//     metricsController.getSystemType
// );
// router.get('/severity-classification-details',
//     jwtAuthMiddleware.checkValidUser,
//     metricsValidation.checkValidation,
//     metricsController.getSeverityDetails
// );
router.get('/hardware-location',
    jwtAuthMiddleware.checkValidUser,
    metricsValidation.checkValidation,
    metricsController.getAssetLocationCount
);
router.get('/hardware-complexity',
    jwtAuthMiddleware.checkValidUser,
    metricsValidation.checkValidation,
    metricsController.getAssetComplexityCounts
);
router.get('/hardware-privileges-required',
    jwtAuthMiddleware.checkValidUser,
    metricsValidation.checkValidation,
    metricsController.getPrivilegesRequiredCounts
);
router.get('/hardware-user-interaction-details',
    jwtAuthMiddleware.checkValidUser,
    metricsValidation.checkValidation,
    metricsController.getUserInteractionCounts
);

// router.get('/asset-weight',
//     jwtAuthMiddleware.checkValidUser,
//     metricsValidation.checkValidation,
//     metricsController.getAssetWeight
// );

// router.get('/classification-level/:type',
//     jwtAuthMiddleware.checkValidUser,
//     metricsValidation.checkValidation,
//     metricsController.getClassificationByType
// );

router.get('/department-count',
    jwtAuthMiddleware.checkValidUser,
    metricsValidation.checkValidation,
    metricsController.getDepartmentByType
);

router.get('/software-operating-system-details',
    jwtAuthMiddleware.checkValidUser,
    metricsValidation.checkValidation,
    metricsController.getOSCategoryCounts
);

router.get('/env-score',
    jwtAuthMiddleware.checkValidUser,
    metricsValidation.checkValidation,
    metricsController.globalEnvScore
);


router.get('/risk-impact',
    jwtAuthMiddleware.checkValidUser,
    //metricsValidation.checkValidation,
    metricsController.riskImpact
);
router.get('/getCIAMetrics',
    jwtAuthMiddleware.checkValidUser,
    //metricsValidation.checkValidation,
    metricsController.getCIAMetrics
);
router.get('/global-CIA-Score',
    jwtAuthMiddleware.checkValidUser,
    //metricsValidation.checkValidation,
    metricsController.globalCIAScore
);

router.get('/prioritised-asset-count',
    jwtAuthMiddleware.checkValidUser,
    //metricsValidation.checkValidation,
    metricsController.getPrioritisedAssetCount
);

module.exports = {
    router: router
};