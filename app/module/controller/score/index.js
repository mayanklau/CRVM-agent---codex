const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile')
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const scoreController = require('./scoreController');
const validation = require('./validation');

router.get('/all-organizational-scores',
    jwtAuthMiddleware.checkValidUser,
    validation.checkZoneValidation,
    scoreController.allOrganizationalScores
);




module.exports = {
    router: router
};