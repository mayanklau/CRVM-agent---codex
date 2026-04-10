const constant = require('../../../config/constant');
const jwtAuthMiddleware = require("../../../helper/jwtFile");

const router = require("express").Router({
    caseSensitive: true,
    strict: true,
});


const compromisabilityController = require('./compromisabilityController');
const validation = require('./validation')

router.get('/comp-risk-data',
    jwtAuthMiddleware.checkValidUser,
    compromisabilityController.CompRiskScore
);

router.get('/comp-threat-data',
    jwtAuthMiddleware.checkValidUser,
    compromisabilityController.CompThreatDetails
);

router.get('/comp-asset-threat',
    jwtAuthMiddleware.checkValidUser,
    compromisabilityController.CompAssetThreatDetails
);

router.get('/comp-asset-vulnerability',
    jwtAuthMiddleware.checkValidUser,
    compromisabilityController.CompAssetVulnerabilityDetails
);

router.get('/comp-attack-surface',
    jwtAuthMiddleware.checkValidUser,
    compromisabilityController.CompAttackSurfaceDetails
);

router.get('/trending-vulnerabilities',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    compromisabilityController.TrendingVul
);

router.get('/trending-vulnerability-info/:cve',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    compromisabilityController.TrendingVulInfo
)



module.exports = {
    router: router,
};
