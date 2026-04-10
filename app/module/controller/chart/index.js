const constant = require('../../../config/constant');
const jwtAuthMiddleware = require("../../../helper/jwtFile");
// const averageScore = require('../../../helper/averageCiaScript')
const router = require("express").Router({
    caseSensitive: true,
    strict: true,
});

const chartController = require('./chartController');
const validation = require('./validation')

router.get(
    "/scanner-severity-count",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    chartController.getScannerDataGrpBySeverity
);
router.get(
    "/scanner-severity-details",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    chartController.getScannerDataDetails
);


module.exports = {
    router: router,
};
