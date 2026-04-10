const constant = require("../../../config/constant");
const jwtAuthMiddleware = require("../../../helper/jwtFile");
// const averageScore = require('../../../helper/averageCiaScript')
const router = require("express").Router({
  caseSensitive: true,
  strict: true,
});

const detailMetricsController = require("./detailMetricsController");
const validation = require("../../../helper/validation");

router.get(
  "/getAssetInfoParams",
  jwtAuthMiddleware.checkValidUser,
  detailMetricsController.getAssetInfoParams
);
router.get(
  "/getAssetInfoByType/:infoParameter",
  jwtAuthMiddleware.checkValidUser,
  validation.scannerIdValidation,
  validation.zoneIdValidation,
  validation.hostIPValidation,
  validation.sortValidation,
  detailMetricsController.getAssetInfoByType
);
router.get(
  "/previous-quater",
  jwtAuthMiddleware.checkValidUser,
  validation.scannerIdValidation,
  validation.zoneIdValidation,
  detailMetricsController.getPreviousQuarterDetails
);

router.get(
  "/last-quater",
  jwtAuthMiddleware.checkValidUser,
  validation.scannerIdValidation,
  validation.zoneIdValidation,
  detailMetricsController.getLastQuarterDetails
);

router.get(
  "/score-calculation-options",
  jwtAuthMiddleware.checkValidUser,
  validation.scannerIdValidation,
  validation.zoneIdValidation,
  detailMetricsController.getscoreOptions
);

router.get(
  "/present-quater",
  jwtAuthMiddleware.checkValidUser,
  validation.scannerIdValidation,
  validation.zoneIdValidation,
  detailMetricsController.presentQuater
);

// These routes are from tenable controller
router.get(
  "/quarterly-trend",
  jwtAuthMiddleware.checkValidUser,
  validation.scannerIdValidation,
  validation.zoneIdValidation,
  detailMetricsController.quarteryTrendData
);
router.get(
  "/prioritized-ip",
  jwtAuthMiddleware.checkValidUser,
  validation.scannerIdValidation,
  validation.zoneIdValidation,
  detailMetricsController.prioritisedIp
);

router.get(
    "/hardware-complexity/:type?",
    jwtAuthMiddleware.checkValidUser,
    validation.sortValidation,
    detailMetricsController.getAssetComplexityByType
);

router.get(
  "/prioritized-asset",
  jwtAuthMiddleware.checkValidUser,
  validation.scannerIdValidation,
  validation.zoneIdValidation,
  validation.sortValidation,
  detailMetricsController.prioritisedAsset
);

router.get(
  "/hardware-type/:type?",
  jwtAuthMiddleware.checkValidUser,
  detailMetricsController.getAssetHardwareType
);

router.get(
    "/hardware-user-interaction-details/:type?",
    jwtAuthMiddleware.checkValidUser,
    validation.sortValidation,
    detailMetricsController.getAssetHardwareUserInteractionDetails
);

router.get(
    "/risk-classification-details/:type?",
    jwtAuthMiddleware.checkValidUser,
    validation.sortValidation,
    detailMetricsController.getRiskClassificationDetails
);

router.get(
  "/software-operating-system-details/:type?",
  jwtAuthMiddleware.checkValidUser,
  validation.sortValidation,
  detailMetricsController.getOperatingSystemInfoByType
);

router.get(
  "/risk-classification-details/:type?",
  jwtAuthMiddleware.checkValidUser,
  detailMetricsController.getRiskClassificationDetails
);

router.get(
  "/asset-details/:type?",
  jwtAuthMiddleware.checkValidUser,
  detailMetricsController.getAssetDetails
);


router.get(
  "/department-details/:type",
  jwtAuthMiddleware.checkValidUser,
  detailMetricsController.getDepartmentDetails
);

router.get(
  "/asset-details/:type?",
  jwtAuthMiddleware.checkValidUser,
  detailMetricsController.getAssetDetails
);


module.exports = {
    router: router,
};
