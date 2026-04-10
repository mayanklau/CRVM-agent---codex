const constant = require('../../../../config/constant');
const jwtAuthMiddleware = require("../../../../helper/jwtFile");
const router = require("express").Router({
  caseSensitive: true,
  strict: true,
});

const validation = require('./validation');
const assetExposureCountController = require('./assetExposureCountController');

router.get('/getPasswordLeakCount',
  jwtAuthMiddleware.checkValidUser,
  validation.domainNameValidation,
  assetExposureCountController.getPasswordLeaksCountByDomain
);

router.get('/getOwaspVulnCount',
  jwtAuthMiddleware.checkValidUser,
  validation.domainNameValidation,
  assetExposureCountController.getOwaspVulnCount
);

router.get('/getTypoSquatCount',
  jwtAuthMiddleware.checkValidUser,
  validation.domainNameValidation,
  assetExposureCountController.getTypoSquats
);

router.get('/getPortInfo',
  jwtAuthMiddleware.checkValidUser,
  validation.domainNameValidation,
  assetExposureCountController.getPortInfo
);

router.get('/getEmailGatewayDetails',
  jwtAuthMiddleware.checkValidUser,
  validation.domainNameValidation,
  assetExposureCountController.getDomainEmailGatewayDetails
);



module.exports = {
    router: router
};