const constant = require('../../../config/constant');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const licenseInformationController = require('./licenseInformationController');

router.get('/',
    licenseInformationController.getAllLicenseInfoDetails
);

module.exports = {
    router: router
};
