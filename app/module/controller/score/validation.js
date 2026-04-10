const _ = require('lodash');

exports.checkZoneValidation = (req, res, next) => {
    const errors = [];
    const { zoneId } = req.query;

    if (_.isEmpty(zoneId)) {
        errors.push({ key: 'zoneId', message: 'Zone id is mandatory.' });
    }
    if (errors.length > 0) {
        res.status(422).json({
            message: 'Validation error.',
            errors: errors,
        });
    } else {
        next();
    }

}

exports.checkValidation = (req, res, next) => {
    const errors = [];
    const { zoneId, scannerId } = req.query;

    if (_.isEmpty(zoneId)) {
        errors.push({ key: 'zoneId', message: 'Zone id is mandatory.' });
    }

    if (_.isEmpty(scannerId)) {
        errors.push({ key: 'scannerId', message: 'Scanner id is mandatory.' });
    }

    if (errors.length > 0) {
        res.status(422).json({
            message: 'Validation error.',
            errors: errors,
        });
    } else {
        next();
    }
};

exports.checkScannerScoreValidation = (req, res, next) => {
    const errors = [];
    const { zoneId, scannerId, scanRefNumber } = req.query;

    if (_.isEmpty(zoneId)) {
        errors.push({ key: 'zoneId', message: 'Zone id is mandatory.' });
    }

    if (_.isEmpty(scannerId)) {
        errors.push({ key: 'scannerId', message: 'Scanner id is mandatory.' });
    }
    if (_.isEmpty(scanRefNumber)) {
        errors.push({ key: 'scanRefNumber', message: 'Scan Reference Number is mandatory.' });
    }

    zoneId = parseInt(zoneId);
    scannerId = parseInt(scannerId);
    scanRefNumber = parseInt(scanRefNumber);
    let regex = /^[0-9]+$/;
    if (!regex.test(zoneId) || !regex.test(scannerId) || !regex.test(scanRefNumber)) {
        errors.push({
            key: 'zoneId || scannerId || scanRefNumber',
            message: 'ZoneId or ScannerId or Scan Reference Number is invalid.'
        });
    }


    if (errors.length > 0) {
        res.status(422).json({
            message: 'Validation error.',
            errors: errors,
        });
    } else {
        next();
    }
};

