const constant = require('../../../../config/constant');
const jwtAuthMiddleware = require("../../../../helper/jwtFile");
const router = require("express").Router({
  caseSensitive: true,
  strict: true,
});

const validation = require('./validation');
const assetExposureListController = require('./assetExposureListController');

router.get('/getPasswordLeakList',
  jwtAuthMiddleware.checkValidUser,
  validation.domainNameValidation,
  assetExposureListController.getPasswordLeaksList
);

router.get('/getOwaspVulnList',
  jwtAuthMiddleware.checkValidUser,
  validation.domainNameValidation,
  assetExposureListController.getOwaspVulnList
);

router.get('/getTypoSquatList',
  jwtAuthMiddleware.checkValidUser,
  validation.domainNameValidation,
  assetExposureListController.getTypoSquatList
);

router.get('/getDomainEnum',
  jwtAuthMiddleware.checkValidUser,
  validation.domainNameValidation,
  assetExposureListController.getDomainEnumeration
);

router.get('/getPortInfoList',
  jwtAuthMiddleware.checkValidUser,
  validation.domainNameValidation,
  assetExposureListController.getPortInfoList
);


module.exports = {
    router: router
};