const express = require('express');
const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const apacheSolrController = require('../apacheSolr/apacheSolrController');
const validation = require('../apacheSolr/validation');
const clearIndexController = require("./clearIndexedData")
const router = require('express').Router({
  caseSensitive: true,
  strict: true
});

// Define routes for indexing
router.get('/index-attack-technique/:isfirsttime?',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.indexAttackTechnique
);

router.get('/index-ipaddress/:isfirsttime?',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.indexIpAddress
);

router.get('/index-ad-ipaddress/:isfirsttime?',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.indexAutoDisIpAddress
);

router.get('/index-ad-mac/:isfirsttime?',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.indexAutoDisMac
);

router.get('/index-ad-hostname/:isfirsttime?',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.indexAutoDisHostname
);

router.get('/index-vulnerability-title/:isfirsttime?',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.indexVulnerabilityTitle
);

router.get('/index-defence-technique/:isfirsttime?',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.indexdefenceTechnique
);

router.get('/index-cve-data/:isfirsttime?',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.indexCveData
);

// // Define routes for searching
router.get('/search-attack-technique',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.searchAttackTechnique
);


router.get('/search-vulnerability-title',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.searchVulnerabilityTitle
);

router.get('/search-cve-data',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.searchCveData
);

router.get('/search-defence-technique',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.searchdefenceTechnique
);

router.get('/search-ipaddress',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.searchIpAddress
);

router.get('/search-ad-ipaddress',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.searchAdIpAddress
);

router.get('/search-ad-mac',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.searchAdMac
);

router.get('/search-ad-hostname',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.searchAdHostname
);


router.get('/index-ad-ipaddress/:isfirsttime?',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.indexAutoDisIpAddress
);

router.get('/index-ad-mac/:isfirsttime?',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.indexAutoDisMac
);

router.get('/index-ad-hostname/:isfirsttime?',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  apacheSolrController.indexAutoDisHostname
);
router.get('/clear-index',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  clearIndexController.clearIndexes
);
module.exports = {
  router: router
};
