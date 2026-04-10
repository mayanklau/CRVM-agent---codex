const constant = require('../../../config/constant.js');
const jwtAuthMiddleware = require('../../../helper/jwtFile.js');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const recommendationController = require('./recommendationController.js');
const validation = require('./validation');

//Recommendation By HostIP
router.get('/recommendation',
    jwtAuthMiddleware.checkValidUser,
    validation.zoneIdValidation,
    validation.scannerIdValidation,
    recommendationController.getRecommendation
);


//Recommendation API by HostIP
//router.get('/recommbyhostip', recommendationValidation.hostIPValidation , jwtAuthMiddleware.jwtAuthMiddleware , recommendationController.getRecommendationByHostIP );

router.get('/assetdetailsbyhostip',
    recommendationController.getassetdetailsbyIP
);

module.exports = {
    router: router
};
