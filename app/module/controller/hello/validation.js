var _ = require('lodash');

exports.getDetailsValidation = async(req, res, next) => {
    let errors = [];
    let { fname, lname, email, mobile, password, companyName } = req.body;
    if (_.isEmpty(fname)) {
        errors.push({ key: "fname", message: "First name is mandatory." });
    }
    if (_.isEmpty(lname)) {
        errors.push({ key: "lname", message: "Last name is mandatory." });
    }
    
    if (errors && errors.length) {
        res.status(400).json({
            message: 'Validation error.',
            error: errors
        });
    } else {
        next();
    }
}
