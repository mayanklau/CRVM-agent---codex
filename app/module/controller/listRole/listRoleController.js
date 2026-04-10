const UserRolesMaster = require("../../models/userRolesMaster.js");
const loggerObj = require("../../../core/logger.js");

exports.getUserRoles = async (req, res, next) => {
    try {
        // Fetch Id and RoleName from user_roles_master table
        const roles = await UserRolesMaster.findAll({
            attributes: ['Id', 'RoleName']
        });

        if (roles) {
            return res.status(200).json({ roles });
        } else {
            return res.status(200).json({ roles: [] });
        }
    } catch (error) {
        console.error("Error:", error);
        const errorMessage = error.message || "Internal server error";
        const statusCode = error.statusCode || 500;

        // Log the error
        loggerObj.writeLogError('getUserRoles', errorMessage, statusCode, error.stack || "");

        // Return error response
        return res.status(statusCode).json({ error: errorMessage });
    }
};
