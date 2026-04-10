const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const threatGraphController = require('./threatGraphController');

router.post("/report-count",
    threatGraphController.reportCount,
    jwtAuthMiddleware.checkValidUser
);

router.post("/malware-count",
    threatGraphController.malwareCount,
    jwtAuthMiddleware.checkValidUser
);

router.post("/indicator-count",
    threatGraphController.indicatorCount,
    jwtAuthMiddleware.checkValidUser
);
router.post("/intrution-set-count",
    threatGraphController.intrutionSetCount,
    jwtAuthMiddleware.checkValidUser
);

router.post("/active-threat",
    threatGraphController.TopActiveThreat,
    jwtAuthMiddleware.checkValidUser
);

router.post("/active-malware",
    threatGraphController.activeMalware,
    jwtAuthMiddleware.checkValidUser
);

router.post("/active-vulnerabilities",
    threatGraphController.activeVulnerabilities,
    jwtAuthMiddleware.checkValidUser
);

router.post("/targeted-countries",
    threatGraphController.targetedCountries,
    jwtAuthMiddleware.checkValidUser
);

router.post("/targeted-victim",
    threatGraphController.topTargetedVictim,
    jwtAuthMiddleware.checkValidUser
);

router.post("/report-list",
    threatGraphController.reportList,
    jwtAuthMiddleware.checkValidUser
);

router.post("/malware-list",
    threatGraphController.malwareList,
    jwtAuthMiddleware.checkValidUser
);

router.post("/indicator-list",
    threatGraphController.indicatorList,
    jwtAuthMiddleware.checkValidUser
);

router.post("/intrution-set-list",
    threatGraphController.intrutionSetList,
    jwtAuthMiddleware.checkValidUser
);


module.exports = {
    router: router,
};
