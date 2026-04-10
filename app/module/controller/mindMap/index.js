const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const MindMapController = require('./MindMapController');
const validation = require('./validation');
//const MindMapValidation = require('../../../helper/validation');
//Get CVE ,Patch and Ransomeware Count by HOSTIP

router.get('/getcveranspatchcountbyip',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    MindMapController.getCVERansPatchCountByIP
);     //http://localhost:3001/vulscoring/globalvulriskscore?hostip=192.168.2.2

module.exports = {
    router: router
};