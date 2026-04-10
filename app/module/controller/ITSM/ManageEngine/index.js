const constant = require('../../../../config/constant');
const jwtAuthMiddleware = require('../../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const manageEngineController = require('./manageEngineController');

router.post('/sendRequest',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.sendRequest
);

router.get('/getassets',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.getAssets
);

router.get('/getsites',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.getSites
);

router.get('/getgroups/:siteID',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.getGroups
);

router.get('/gettechnicians',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.getTechnicians
);

router.get('/getrequestsdata/:requestsCount',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.getRequestsData
);

router.get('/getrequestsstatusdata',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.getRequestsStatusData
);

router.get('/getRequestsDueDateData',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.getRequestsDueDateData
);

router.get('/getDataDepartmentWise',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.getDataDepartmentWise
);

router.get('/getrequestsmodecategorylevelprioritydata',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.getRequestsModeCategoryLevelPriorityData
);

router.post('/sendBulkRequest',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.sendBulkRequest
);

router.post('/sendBulkRequestByIP',
    manageEngineController.sendBulkRequestbyIP
);

router.post('/escalate-data',
    jwtAuthMiddleware.checkValidUser,
    manageEngineController.escalateOpenTickets
)

module.exports = {
    router: router
};
