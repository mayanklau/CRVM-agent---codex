const constant = require('../../../config/constant');
const loggerObj = require('../../../core/logger');


exports.sayHello = async (req, res, next) => {
    try {
        return res.status(200).json({ "message": "hello there!" });
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = (error.message != undefined) ? error.message : '';
        var errorStatusCode = (error.statusCode != undefined) ? error.statusCode : '';
        var errorStack = (error.stack != undefined) ? error.stack : '';
        loggerObj.writeLogError('sayHello', errorMessage, errorStatusCode, errorStack);
        res.status(422).json({
            error: (error.message) ? error.message : error.message
        });
    }
}