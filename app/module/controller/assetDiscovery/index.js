const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const assetDiscoveryController = require('./assetDiscoveryController');

// router.get('/adlist',
//     jwtAuthMiddleware.checkValidUser,
//     assetDiscoveryController.getADdata
// );

router.get('/asset-discovery-list',
    jwtAuthMiddleware.checkValidUser,
    assetDiscoveryController.getAssetDiscoveryList
);

router.get(
  '/asset-discovery-card-counts',
  jwtAuthMiddleware.checkValidUser,
  assetDiscoveryController.getAssetDiscoveryCardCounts
);
 

module.exports = {
    router: router
};