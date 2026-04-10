const { json } = require("body-parser");
const constant = require("../../../../config/constant.js");
const loggerObj = require("../../../../core/logger.js");
const rbacRolesModel = require("../../../models/rbacRoles.js");
const rbacMenuItemsModel = require("../../../models/rbacMenuItems.js");
const sequelize = require("../../../../core/mysql-db.js");
const { QueryTypes, where } = require("sequelize");
const tableAlias = require("../../../../config/tableAlias.js");
const rbacRoles = tableAlias.rbacRoles;
const user = tableAlias.user;
const { Op } = require("sequelize");
const rbacPermissionsModel = require("../../../models/rbacPermissions.js");

exports.addRbacRole = async (req, res, next) => {
  try {
    let { roleName, roleDescription } = req.body;

    if (!roleName || roleName.trim().length === 0) {
      return res.status(422).json({ message: "Invalid role name" });
    }

    roleName = roleName.trim();

    const existingRole = await rbacRolesModel.findOne({
      where: { RoleName: { [Op.eq]: roleName }}
    });

    if (existingRole) {
      return res.status(422).json({ message: "Role already exists" });
    }

    const roleRequest = {
      RoleName: roleName,
      RoleDescription: roleDescription,
      CreatedDate: new Date(),
      UpdatedDate: new Date(),
    };

    const obj = await rbacRolesModel.create(roleRequest);
    if(obj){
      return res.status(201).json({ message: `Role ${roleName} added successfully` });
    } else
    {
      return res.status(201).json({ message: `Role ${roleName} not added successfully` });
    }
  } catch (error) {
    loggerObj.writeLogError(
      "addRbacRole",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace"
    );

    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.getAllRbacRoles = async (req, res, next) => {
  try {
    let query = `SELECT rr.Id, rr.RoleName, rr.RoleDescription, COUNT(u.Id) AS UserCount
                 FROM rbac_roles rr
                 LEFT JOIN user u ON u.roleId = rr.Id AND u.IsActive = 1
                 WHERE rr.IsActive = 1 GROUP BY rr.Id, rr.RoleName`;
    const obj = await sequelize.query(query, {
      type: QueryTypes.SELECT,
    });

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: true,
        message: "Count fetched for Roles",
        payload: obj,
        payloadCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: false,
        message: "Data unable to fetch",
        payload: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getAllRbacRoles",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};

exports.getUserDetailsForRole = async (req, res, next) => {
  try {
    let { id } = req.params;
    if (!id || isNaN(id)) {
      return res.status(400).json({ message: "Invalid ID parameter" });
    }

    const idFound = await rbacRolesModel.findOne({
      where: { Id: { [Op.eq]: id }, IsActive: 1 },
    });
    if (!idFound) {
      return res.status(404).json({ message: `RoleId: ${id} not found` });
    }
    let whereCondition = `where rr.Id = ${id} and u.IsActive = 1`;
    let query = `select u.RoleId, rr.RoleName, u.FirstName, u.LastName,  u.EmailId,
                 u.RoleExpirationDate, u.CreatedDate, u.UpdatedDate, u.IsActive from ${rbacRoles} rr 
                 inner join ${user} u on
                 rr.Id = u.RoleId
                 ${whereCondition};`;

    const obj = await sequelize.query(query, {
      type: QueryTypes.SELECT,
    });

    if (obj && obj.length > 0) {
      const groupedData = obj.reduce((acc, user) => {
        const { RoleId, RoleName } = user;
        if (!acc[RoleId]) {
          acc[RoleId] = {
            RoleId,
            RoleName,
            users: [],
          };
        }

        acc[RoleId].users.push({
          FirstName: user.FirstName,
          LastName: user.LastName,
          EmailId: user.EmailId,
          RoleExpirationDate: user.RoleExpirationDate,
          CreatedDate: user.CreatedDate,
          UpdatedDate: user.UpdatedDate,
          IsActive: user.IsActive,
        });
        return acc;
      }, {});
      const groupedArray = Object.values(groupedData);
      return res.status(200).json({
        success: true,
        message: `User Detaild fetched for RoleId: ${id}`,
        payload: groupedArray,
        payloadCount: groupedArray.length,
      });
    } else {
      return res.status(200).json({
        success: false,
        message: `No associated users for RoleId: ${id}`,
        payload: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getUserDetailsForRole",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};

exports.updateRbacRole = async (req,res, next) => {
  try {
    const roleId  = parseInt(req.params.roleId);
    let { roleDescription } = req.body;

    if(!roleId){
      return res.status(422).json({message: `Role ID is required`});
    }
    const role = await rbacRolesModel.findOne({
      where: { Id: { [Op.eq]: roleId}, 
      IsActive: 1}
    })
    if(!role){
      return res.status(422).json({
        error: `Role with ID ${roleId} doesn't exist`
      });
    }
    const [updateRole] = await rbacRolesModel.update(
      {
        RoleDescription: roleDescription,
        UpdatedDate: new Date()
      },
      {where: { Id: { [Op.eq]: roleId }, 
               }
    });
    if(updateRole == 0){
      return res.status(409).json({
        error: 'Role update failed - no rows affected'
      });
    } 
    return res.json({
      success: true,
      message: 'Role updated successfully',
      data: {
        roleId,
        roleDescription
      }
    });
  } catch (error) {
    loggerObj.writeLogError(
      "updateRbacRole",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace"
    );

    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.deleteRbacRole = async (req, res, next) => {
  try {
    let { id } = req.params;
    let replacements = {};
    replacements.id = id;
    id = parseInt(id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid RoleId" });
    }

    const role = await rbacRolesModel.findOne({
      where: { Id: { [Op.eq]: id }, IsActive: 1 },
    });
    if (!role) {
      return res.status(400).json({ message: "RoleId not found" });
    }
    let whereCondition = `where u.RoleId = :id and u.IsActive = 1`;
    let query = `select count(*) as userCount from ${user} u ${whereCondition}`;

    const obj = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const userCount = obj[0].userCount;

    if (userCount > 0) {
      return res.status(400).json({
        message: `There are ${userCount} user(s) associated with this role. Please update them before deleting the role.`,
      });
    }

    await role.update({
      IsActive: 0,
    });

    const roleDeactivationMessage = `RoleId ${id} has been deactivated successfully.`;

    await rbacPermissionsModel.destroy({
      where: { RoleId: { [Op.eq]: id }, IsActive: 1 },
    });

    const permissionsDeletionMessage = `Permissions associated with RoleId ${id} have been deleted successfully.`;

    return res.status(200).json({
      success: true,
      message: `${roleDeactivationMessage} ${permissionsDeletionMessage}`,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "deleteRbacRole",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace"
    );

    return res.status(500).json({ error: "Internal server error" });
  }
};
