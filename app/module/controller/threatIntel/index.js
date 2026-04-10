const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const validation = require('./validation')

// const validation = require('./validation');
const threatIntelController = require('./threatIntelController');


router.get('/active-vulnerability',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    threatIntelController.getEpssActiveVulnerabilities
);


router.get('/threat-demography',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    threatIntelController.getThreatDemography
);

//attack path
router.get('/attack-path',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    threatIntelController.getAttackPath
);

router.get('/globalMttc',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    threatIntelController.getAverageMTTCForZone
)

router.get('/active-cve',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    threatIntelController.getDistinctCveCount
)


module.exports = {
    router: router
};
