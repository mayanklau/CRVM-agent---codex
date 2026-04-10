const User = require("../../models/user.js");
const loggerObj = require("../../../core/logger.js");
const sequelize = require("../../../core/mysql-db.js");

exports.listUsers = async (req, res, next) => {
    try {
        // Finding all the users in the user table
        const users = await User.findAll({
            where: { 'IsActive': 1 },
            attributes: [
                'Id',
                [sequelize.literal('CONCAT(FirstName, " ", LastName)'), 'Name'],
                'EmailId'
            ]
        });

        if (users) {
            return res.status(200).json({ users });
        } else {
            return res.status(200).json({ users: [] });
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message !== undefined ? error.message : "";
        var errorStatusCode = error.statusCode !== undefined ? error.statusCode : "";
        var errorStack = error.stack !== undefined ? error.stack : "";

        // Write error in log file
        loggerObj.writeLogError('listUsers', errorMessage, errorStatusCode, errorStack);

        return res.status(500).json({
            error: error.message ? error.message : ""
        });
    }
};
