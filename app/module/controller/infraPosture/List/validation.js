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

exports.hostIPValidation = async (req, res, next) => {
    let { hostip } = req.query
    let errors = [];
    if (_.isEmpty(hostip)) {
        errors.push({ key: 'hostip', message: 'Host Ip is mandatory.' });
    }

    if (hostip != undefined) {
        const hostIPProvided = hostip.split(",")
        hostIPProvided.forEach((value, index, array) => {
            if (_.isEmpty(value)) {
                errors.push({ key: 'Host IP Address', message: 'Host IP Address is mandatory.' });
                return;
            }
            else if (value.split(".").length != 4) {
                errors.push({ key: 'Host IP Address', message: `Incorrect Host IP Address Provided.` });
                return;
            }
        })
    }
    if (errors.length > 0) {
        res.status(400).json({
            success: "False",
            message: 'Validation error.',
            errors: errors,
        });
    }
    else {
        next();
    }
}

