const constant = require('../../../config/constant');
const router = require('express').Router({
  caseSensitive: true,
  strict: true,
});

const aiSourcesController = require('./aiPostureController');
const jwtAuthMiddleware = require("../../../helper/jwtFile");
const validation = require('./validation');


router.get(
  '/getModelData',
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getSourcesAndModels
);

router.get(
  '/getDashboardSources',
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getDashboardSources
);

router.post(
  '/getSourceDetails',
  jwtAuthMiddleware.checkValidUser,
  validation.validateSourceId,
  aiSourcesController.getSourceDetails
);

router.get(
  '/getDataExposure',
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getExposureData
)

router.get(
  '/getDataSbom',
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getSbomData
)

router.get(
  '/getDeploymentScanData',
  // jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getDeploymentScanData
)

router.get(
  '/getDataRisk',
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getDataRisk
)

router.get(
  '/getSbomReport',
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getSbomReport
)

router.get(
  '/getSbomAggregated',
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getSbomAggregated
)

router.get(
  "/getTotalSbomCounts",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getTotalCountsSbom
);

router.post(
  "/getPlatformDistribution",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getExploitPlatformDistribution
);

router.post(
  "/getLicenseDistribution",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getLicenseDistribution
);

router.post(
  "/getComponentSummaryByType",
  //  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getComponentSummary
);

router.post(
  "/getVulnerabilitySummaryByType",
  // jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getVulnerabilitySummary
);


router.post(
  "/getDetailedComponents",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getDetailedComponents
);

router.post(
  "/getComponentVulnerability",  
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getComponentVulnerabilities
)

router.post(
  "/getComponentExploits",  
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getComponentExploits
)

router.get(  
  "/getSources",  
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getSources
)

router.get(  
  "/getAllSources",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getAllSources
)  

router.get(
  "/getSustainbility",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getSustainability
)

router.get(
  "/getSourceBias",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getSourceBias
)

router.post(
  "/getSourceAccountability",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getAccountabilityResults
)

router.get(
  "/getDbSources",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getAllDbSources
)

router.post(
  "/getPrivacySecurityResults",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getPrivacySecurityResults
)

router.post(
  "/getShadowData",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getApiCallsByScanId
)


router.post(
  "/getIacFindingsCount",  
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getIacFindingsSummary
)

router.post(
  "/getModelsData",  
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getModelsData
)

router.post(
  "/getExposurePii",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getPiiData
)

router.post(
  "/getExposureSecrets",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getScData
)

router.post(
  "/getExposureRE",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getReData
)

router.post(
  "/getExposureFindings",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getFindingsData
)

router.get(
  "/getAllDbSources",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getAllDbSources
);

router.get(
  "/getAllDbScanResults",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getAllDbScanResults
);

router.get(
  "/getDbStats",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getDbStats
);

router.get(
  "/getDbSourceDetails",
  jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getDbSourceDetails
);

router.get(
  "/getAdHocBySourceId",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getAdHocResults
);

router.get(
  "/getMitigations",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getMitigationsData
);


router.put('/softDeleteSource',  
   jwtAuthMiddleware.checkValidUser,
   aiSourcesController.softDeleteSource);

//Deployment Scan APIs

router.get(
  "/getDeploymentScanCounts",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getFindingsTotalCount
);

router.get(
  "/getStatScanData",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getSastFindings
);

router.get(
  "/getPythonScanData",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getPythonVulnerabilities
);

router.get(
  "/getIacFindingsData",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getIacFindings
)

router.get(
  "/getExplainability",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getAiExplainabilityReport
)


router.get(
  "/getFairnessData",
   jwtAuthMiddleware.checkValidUser,
  aiSourcesController.getFairness
)

module.exports = {
  router: router,
};