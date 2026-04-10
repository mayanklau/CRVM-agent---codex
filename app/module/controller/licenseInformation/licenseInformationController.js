const constant = require("../../../config/constant");
const licenseInfo = require("../../models/licenseInformation.js");
const loggerObj = require("../../../core/logger.js");
const sequelize = require("../../../core/mysql-db.js");

exports.getAllLicenseInfoDetails = async (req, res, next) => {
    try {
        //Finding all the lisences in lisence table
        const obj = await licenseInfo.findAll(
            {
                where: { 'IsActive': 1 },
                attributes: ['Id', 'ProductId', 'LicenseInformation', 'LicenseVersion', 'LicenseStatus', 'LicenseNumber', 'LicenseExpiryDate', 'UpdatedDate'],
            });
        if (obj) {
            return res.status(200).json({ result: obj });
        } else {
            return res.status(200).json({ result: {} });
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        //write error in log file
        loggerObj.writeLogError('getAllLicenseInfoDetails', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
