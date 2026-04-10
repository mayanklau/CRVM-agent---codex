const constant = require('../../../config/constant');
const jwtAuthMiddleware = require("../../../helper/jwtFile");

const router = require("express").Router({
    caseSensitive: true,
    strict: true,
});


const crqController = require('./crqController');
const validation = require('./validation')


router.get('/crq-asset-criticality',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getcrqAssetCriticality
)

router.get('/crq-asset-reachability',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getcrqAssetReachability
)

router.get('/crq-asset-weight',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getcrqAssetWeight
)

router.get('/crq-control-threat',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getcrqControlThreat
)

router.get('/crq-threat-exposure',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getcrqThreatExposure
)

router.get('/get-crq-details',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getCrqDetails
)

router.put('/update-crq-details',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.validateCrqDetails,
    crqController.updateCrqDetails
)


router.get('/globl-cpre-score',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.globalCpre
)

router.get('/acrs-score',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.acrsScore
)

router.get('/acrs-list',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.acrsList
)

router.get('/list-security-domain',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getSecurityDomain
)

router.get('/globl-ccei-score',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.globalCcei
)

router.get('/resilency-score',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.globalResilencyScore
)

router.get('/wcr-score',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.wcrScore
)

router.get('/wcr-list',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.listWcr
)

router.get('/list-threat-exposure',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getThreatExposureDetails
)


router.get('/list-crq-scores',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.validateIpAddress,
    crqController.listAssetCrqValues
)
router.get('/get-crq-info',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.validateIpAddress,
    crqController.getCrqInfo
)

router.get('/get-crq-all-info',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getCrqAllAssetsInfo
)

router.get('/get-crq-comp-num',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getCompensatoryControlNumbers
)

router.get('/get-business-risk-exposure',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getBusinessUnitData
)

router.get('/get-risk-adjusted-comparison',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getRiskAdjustedComparision
)

router.get('/get-scoi-business-unit',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getBusinessUnitScoi
)

router.get('/dashboard-data',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getDashboardData
)

router.get('/risk-severity',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getAssetRiskAndReducedRiskScoreBySeverity
)

router.get('/threat-risk-data',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getThreatWiseData
)

router.get('/business-top-threats',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getBusinessTopThreatData
)

router.post('/add-assumption',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.addAssumption
)

router.get('/crq-asset-finance',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getCrqAssetUserData
)

router.get('/get-crq-assumption',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getCrqAssumptionData
)

router.get('/get-crq-master-result',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getOrganizationResult
)

router.get('/get-crq-categories',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getOrganizationCategory
)

router.get('/crq-exeq-dashboard',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getCrqExecutiveDashboardData
)

router.post('/add-crq-categories',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.addCategory
)

router.post('/delete-categories',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.deleteCategory
)

router.get('/crq-categories',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getCrqCategory
)

router.post('/add-crq-client',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.saveCrqValuesByCategory
)

router.get('/get-crq-client',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getCrqValuesByCategory
)

router.get('/get-threat-control-count',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    crqController.getThreatAndControlCount
)
module.exports = {
    router: router,
};