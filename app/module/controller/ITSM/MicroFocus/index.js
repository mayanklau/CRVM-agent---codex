const constant = require('../../../../config/constant');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const microfocusController = require('./microfocusController');

router.get('/getincidentsdata', microfocusController.getIncidentsData);


router.get('/getincidentprioritydata', microfocusController.getIncidentsPriorityData);

module.exports = {
    router: router
};
