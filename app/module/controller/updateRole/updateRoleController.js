const User = require("../../models/user.js");
const loggerObj = require("../../../core/logger.js");
const tableAlias = require("../../../config/tableAlias.js");
const { Op } = require('sequelize');

exports.updateUserRole = async (req, res, next) => {
    let { id, role_id, role_expiration_date } = req.body;
    try {
        // Check if the user exists
        const user = await User.findOne({ where: { Id: {[Op.eq]:id}, 'IsActive': 1 } });
        if (user === null) {
            return res.status(404).json({ "message": "User not found" });
        }
        let userRequest = {
            'RoleId': role_id,
            'RoleExpirationDate': role_expiration_date
        };

        // Update the user
        await User.update(userRequest, { where: { Id: {[Op.eq]:id} } });

        // Log the update operation
        loggerObj.writeLogInfo('updateUserRole', `User role updated for user ID: ${id}`, userRequest);

        // Return success response
        return res.status(204).end();
    } catch (error) {
        console.error("Error:", error);
        const errorMessage = error.message || "Internal server error";
        const statusCode = error.statusCode || 500;

        // Log the error
        loggerObj.writeLogError('updateUserRole', errorMessage, statusCode, error.stack || "");

        // Return error response
        return res.status(statusCode).json({ error: errorMessage });
    }
}
