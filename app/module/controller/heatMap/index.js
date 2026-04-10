const constant = require('../../../config/constant');
const jwtAuthMiddleware = require("../../../helper/jwtFile");

const router = require("express").Router({
    caseSensitive: true,
    strict: true,
});

const heatMapController = require('./heatMapController');
const validation = require('./validation')

router.get('/threats-controls',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    heatMapController.getData
);

router.post('/',
    jwtAuthMiddleware.checkValidUser,
    validation.addHeatMapDetailsValidation,
    validation.checkValidation,
    heatMapController.addHeatMapDetails
);

router.post('/get-heat-map-data',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.getHeatMapDetailsValidation,
    heatMapController.getHeatMapDetails
);

router.post('/get-existing-heat-map',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.getHeatMapDetailsValidation,
    heatMapController.getExistingHeatMap
);

router.post('/add-control-or-threat',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.validateControlOrThreatValidation,
    heatMapController.addControlOrThreatData
)

router.post('/Delete-control-threat',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    heatMapController.deactivateControlThreat
);

router.put('/clear-selection',
    jwtAuthMiddleware.checkRole(["Admin"]),
    validation.checkValidation,
    heatMapController.clearProbabilityImpact
)

router.put('/get-control-threat-count',
    validation.checkValidation,
    heatMapController.getcontrolthreatCount
)
module.exports = {
    router: router,
};