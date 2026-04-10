const constant = require('../../../../config/constant');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});
const jwtAuthMiddleware = require('../../../../helper/jwtFile');
const validation = require('./validation')
const rbvmEngineController = require('./rbvmEngineController');

router.post('/',
    jwtAuthMiddleware.checkValidUser,
    validation.validateUpdateAllRequest,
    rbvmEngineController.addAllRequest
);
router.put('/',
    jwtAuthMiddleware.checkValidUser,
    validation.validateUpdateAllRequest,
    rbvmEngineController.updateAllRequest
)

module.exports = {
    router: router
};
