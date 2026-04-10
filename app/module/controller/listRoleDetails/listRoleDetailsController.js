const User = require("../../models/user.js");
const loggerObj = require("../../../core/logger.js");
const sequelize = require("../../../core/mysql-db.js");
const UserRolesMaster = require('../../models/userRolesMaster.js');
const tableAlias = require("../../../config/tableAlias.js");
const { Op } = require("sequelize");


exports.listRoleDetails = async (req, res, next) => {
    const User = tableAlias.user;
    const roleMaster = tableAlias.userRolesMaster;

    try {
        const query = `
            SELECT u.Id AS id,
                   CONCAT(u.FirstName, ' ', u.LastName) AS Name,
                   u.EmailId,
                   rm.RoleName,
                   u.RoleId,
                   DATE(u.RoleExpirationDate)
            FROM ${User} u
            INNER JOIN ${roleMaster} rm ON u.RoleId = rm.Id
            WHERE u.IsActive = :isActive;
        `;

        const users = await sequelize.query(query, {
            replacements: { isActive: 1 },
            type: sequelize.QueryTypes.SELECT
        });

        return res.status(200).json({ users: users || [] });
    } catch (error) {
        loggerObj.writeLogError('listRoleDetails', error.message || "", error.statusCode || "", error.stack || "");

        return res.status(500).json({ error: "Internal Server Error" });
    }
};


exports.getUserDetailsById = async (req, res, next) => {
    let userId = req.params.id;
    const User = tableAlias.user;
    const roleMaster = tableAlias.rbacRoles;

    try {
        if (!/^\d+$/.test(userId)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }

        const query = `
            SELECT u.Id AS id,
                   CONCAT(u.FirstName, ' ', u.LastName) AS Name,
                   u.EmailId,
                   rm.RoleName,
                   u.RoleId,
                   u.RoleExpirationDate
            FROM ${User} u
            INNER JOIN ${roleMaster} rm ON u.RoleId = rm.Id
            WHERE u.IsActive = :isActive AND u.Id = :userId;
        `;

        const user = await sequelize.query(query, {
            replacements: { userId: parseInt(userId, 10), isActive: 1 },
            type: sequelize.QueryTypes.SELECT
        });

        if (user.length > 0) {
            return res.status(200).json({ user: user[0] });
        } else {
            return res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        loggerObj.writeLogError("getUserDetailsById", error.message || "", error.statusCode || "", error.stack || "");

        return res.status(500).json({ error: "Internal Server Error" });
    }
};
