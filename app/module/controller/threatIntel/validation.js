const _ = require('lodash');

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
