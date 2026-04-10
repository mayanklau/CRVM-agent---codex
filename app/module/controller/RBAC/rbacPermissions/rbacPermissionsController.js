const { json } = require("body-parser");
const constant = require("../../../../config/constant.js");
const loggerObj = require("../../../../core/logger.js");
const rbacPermissionsModel = require("../../../models/rbacPermissions.js");
const rbacRolesModel = require("../../../models/rbacRoles.js");
const rbacMenuItemsModel = require("../../../models/rbacMenuItems.js");
const tableAlias = require("../../../../config/tableAlias.js");
const sequelize = require("../../../../core/mysql-db.js");
const rbacRoles = tableAlias.rbacRoles;
const rbacMenuItem = tableAlias.rbacMenuItems;
const rbacPermissions = tableAlias.rbacPermissions;
const rbacPermissionUpdate = require("../../../models/rbacPermissions.js");
const data = require("../../../../config/tableAlias.js");
const { Op } = require("sequelize");
const { QueryTypes } = require("sequelize");

exports.addRbacPermissions = async (req, res, next) => {
  const { roleId, permissions } = req.body;
  let success = 0;
  let failure = 0;
  let failureDetails = [];
  try {
    if (!roleId) {
      return res.status(400).json({ message: "RoleId is required" });
    }

    const checkRole = await rbacRolesModel.findOne({
      where: {
        Id: roleId,
        IsActive: 1,
      },
    });

    if (!checkRole) {
      return res.status(422).json({ message: `RoleId is inactive` });
    }

    for (let i = 0; i < permissions.length; i++) {
      const { menuId, read, write, del } = permissions[i];

      if (!menuId) {
        failure++;
        failureDetails.push(`MenuId is required for RoleId: ${roleId}`);
        continue;
      }

      const existingPermission = await rbacPermissionsModel.findOne({
        where: {
          RoleId: roleId,
          MenuId: menuId,
        },
      });
      if (existingPermission) {
        failure++;
        failureDetails.push(
          `Permissions already exists for RoleId: ${roleId} and MenuId: ${menuId}`
        );
        continue;
      }

      const permission = {
        RoleId: roleId,
        MenuId: menuId,
        Read: read || 0,
        Write: write || 0,
        Delete: del || 0,
        CreatedDate: new Date(),
        UpdatedDate: new Date(),
      };

      if (permission.Write == 1 && permission.Read == 0) {
        failure++;
        failureDetails.push(
          `Write permission must have read permission for RoleId: ${roleId} and MenuId: ${menuId}`
        );
        continue;
      }

      const obj = await rbacPermissionsModel.create(permission);
      if (obj) {
        success++;
      } else {
        failure++;
        failureDetails.push(
          `Failed to add permission to RoleId: ${roleId} and MenuId: ${menuId}`
        );
      }
    }
    return res.status(200).json({
      message: `${success} permissions added successfully`,
      failure: failureDetails.length > 0 ? failureDetails : null,
    });
  } catch (error) {
    console.log("Error is: " + error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    loggerObj.writeLogError(
      "addRbacPermissions",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.getAllRbacPermissions = async (req, res, next) => {
  let whereCondition = "WHERE rr.IsActive = 1 and rm.IsActive = 1";

  try {
    const result = await sequelize.query(
      `SELECT rp.Id, rp.RoleId, rm.ParentId, rr.RoleName, rp.MenuId, rm.MenuName, rm.MenuUrl, 
                    rp.Read, rp.Write, rp.Delete
             FROM ${rbacPermissions} rp 
             INNER JOIN ${rbacMenuItem} rm ON rm.Id = rp.MenuId
             INNER JOIN ${rbacRoles} rr ON rp.RoleId = rr.Id
             ${whereCondition}
             and (rp.Read != 0 or rp.Write != 0 or rp.Delete != 0)`
    );

    const roles = result[0];

    if (roles.length > 0) {
      const groupedRoles = {};
      roles.forEach((role) => {
        if (!groupedRoles[role.RoleName]) {
          groupedRoles[role.RoleName] = [];
        }
        const { RoleId, RoleName, ...roleWithoutRoleInfo } = role;
        groupedRoles[role.RoleName].push(roleWithoutRoleInfo);
      });

      return res.status(200).json({
        roles: groupedRoles,
        payloadCount: Object.keys(groupedRoles).length,
      });
    } else {
      return res.status(200).json({ message: "No record found" });
    }
  } catch (error) {
    console.error("Error is:", error);
    loggerObj.writeLogError(
      "getAllRbacPermissions",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.listRbacPermissions = async (req, res, next) => {
  let { roleId } = req.query;
  let whereCondition = "WHERE rr.IsActive = 1 and rm.IsActive = 1";
  let replacements = {};

  if (roleId) {
    whereCondition += " AND rr.Id = :roleId and rp.IsActive = 1";
    replacements.roleId = roleId;
  }

  try {
    const roles = await sequelize.query(
      `SELECT rp.Id, rp.RoleId, rm.ParentId, rr.RoleName, rp.MenuId, rm.MenuName, rm.MenuUrl, rm.OnSidebar, 
                    rp.Read, rp.Write, rp.Delete 
             FROM ${rbacPermissions} rp 
             INNER JOIN ${rbacMenuItem} rm ON rm.Id = rp.MenuId
             INNER JOIN ${rbacRoles} rr ON rp.RoleId = rr.Id
             ${whereCondition}
             and (rp.Read != 0 or rp.Write != 0 or rp.Delete != 0)`,
      { replacements, type: sequelize.QueryTypes.SELECT }
    );

    if (roles.length > 0) {
      return res.status(200).json({ roles, payloadCount: roles.length });
    } else {
      return res.status(200).json({ message: "No record found" });
    }
  } catch (error) {
    console.error("Error is:", error);
    loggerObj.writeLogError(
      "listRbacPermissions",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.listRbacPermissionsByKeys = async (req, res, next) => {
  let { roleId } = req.query;
  let whereCondition = `WHERE rr.IsActive = 1 and rm.IsActive = 1`;
  let replacements = {};

  if (roleId) {
    whereCondition += ` AND rr.Id = :roleId`;
    replacements.roleId = roleId;
  }

  try {
    const roles = await sequelize.query(
      `SELECT rm.Id, rp.RoleId, rr.RoleName, rp.MenuId, rm.MenuName, rm.MenuUrl, 
                    rp.Read, rp.Write, rp.Delete, rm.ParentId
             FROM ${rbacPermissions} rp
             INNER JOIN ${rbacMenuItem} rm ON rm.Id = rp.MenuId
             INNER JOIN ${rbacRoles} rr ON rp.RoleId = rr.Id
             ${whereCondition}
             and (rp.Read != 0 or rp.Write != 0 or rp.Delete != 0)`,
      {
        type: QueryTypes.SELECT,
        replacements,
      }
    );

    if (roles && roles.length > 0) {
      const groupedByRole = roles.reduce((acc, permission) => {
        if (!acc[permission.RoleId]) {
          acc[permission.RoleId] = {
            RoleId: permission.RoleId,
            RoleName: permission.RoleName,
            permissions: [],
          };
        }

        const keys = [];
        if (permission.Read == 1) keys.push({ key: `${permission.Id}-0` });
        if (permission.Write == 1) keys.push({ key: `${permission.Id}-1` });
        if (permission.Delete == 1) keys.push({ key: `${permission.Id}-2` });

        const permissionObj = {
          key: permission.Id,
          MenuId: permission.MenuId,
          label: permission.MenuName,
          MenuUrl: permission.MenuUrl,
          ParentId: permission.ParentId,
          keys,
        };

        acc[permission.RoleId].permissions.push(permissionObj);
        return acc;
      }, {});

      Object.values(groupedByRole).forEach((role) => {
        role.permissions = buildMenuTree(role.permissions);
      });

      const result = Object.values(groupedByRole);

      return res
        .status(200)
        .json({ roles: result, payloadCount: result.length });
    } else {
      return res.status(200).json({ message: "No record found" });
    }
  } catch (error) {
    console.log("Error is: " + error);
    const errorMessage = error.message || "";
    loggerObj.writeLogError("listRbacPermissionsByKeys", errorMessage);

    return res.status(500).json({ error: errorMessage });
  }
};

function buildMenuTree(permissions) {
  let menuMap = {};
  let tree = [];
  let childMenu = [];

  permissions.forEach((permission) => {
    menuMap[permission.MenuId] = { ...permission, children: [] };

    if (permission.ParentId) {
      menuMap[permission.MenuId].children = permission.keys;
      childMenu = [...childMenu, ...permission.keys];

      delete menuMap[permission.MenuId].keys;
    } else {
      if (!permissions.some((p) => p.ParentId === permission.MenuId)) {
        menuMap[permission.MenuId].children = permission.keys;
        childMenu = [...childMenu, ...permission.keys];
        delete menuMap[permission.MenuId].keys;
      } else {
        delete menuMap[permission.MenuId].keys;
      }
    }
  });

  permissions.forEach((permission) => {
    if (permission.ParentId) {
      if (menuMap[permission.ParentId]) {
        menuMap[permission.ParentId].children.push(menuMap[permission.MenuId]);
        console.log(menuMap[permission.MenuId]);
        childMenu.push(menuMap[permission.MenuId]);
      }
    } else {
      tree.push(menuMap[permission.MenuId]);
    }
  });

  //if they dont have children then remove them
  tree.forEach((item) => {
    if (!item.children || item.children.length === 0) {
      delete item.children;
    } else {
      item.children.forEach((child) => {
        if (!child.children || child.children.length === 0) {
          delete child.children;
        }
      });
    }
  });
  // tree.push(...childMenu);
  return tree;
}

exports.updateRbacPermission = async (req, res, next) => {
  const permissions = req.body;

  try {
    const roleUpdatePromises = permissions.map((roleData) => {
      const { roleId, permissions: rolePermissions } = roleData;

      const permissionUpdatePromises = rolePermissions.map((permission) => {
        const updateFields = {};

        if (permission.read !== undefined) updateFields.Read = permission.read;
        if (permission.write !== undefined)
          updateFields.Write = permission.write;
        if (permission.del !== undefined) updateFields.Delete = permission.del;

        if (permission.menuId === undefined) {
          throw new Error("MenuId is required.");
        }

        return rbacPermissionsModel.update(
          {
            ...updateFields,
            UpdatedDate: new Date(),
          },
          {
            where: {
              RoleId: roleId,
              MenuId: permission.menuId,
            },
          }
        );
      });
      return Promise.all(permissionUpdatePromises);
    });

    const result = await Promise.all(roleUpdatePromises);

    const isUpdated = result.some((updateResult) =>
      updateResult.some(([affectedRows]) => affectedRows > 0)
    );

    if (isUpdated) {
      return res.status(200).json({
        message: "Roles have been updated successfully",
        data: permissions,
      });
    } else {
      return res.status(404).json({ message: "Roles not found" });
    }
  } catch (error) {
    console.log("Error is: " + error);
    loggerObj.writeLogError(
      "updateRbacRole",
      error.message,
      error.statusCode,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.addUpdatePermissions = async (req, res, next) => {
  const { roleId, permissions } = req.body;

  const existingRole = await rbacRolesModel.findOne({
    where: {
      Id: { [Op.eq]: roleId },
      IsActive: 1,
    },
  });

  if (!existingRole) {
    return res.status(422).json({
      message:
        "The specified RoleId does not exist in the system. Please ensure that the RoleId is valid and active.",
    });
  }

  if (!Array.isArray(permissions)) {
    return res.status(422).json({ message: "Permissions must be an array." });
  }

  try {
    let responseMessage = [];
    let errorMessage = [];

    for (let i = 0; i < permissions.length; i++) {
      const { menuId, read, write, del } = permissions[i];

      if (!menuId) {
        return res
          .status(422)
          .json({ message: "MenuId is required for role " + roleId });
      }

      const menuIdInt = parseInt(menuId, 10);
      if (!Number.isInteger(menuIdInt)) {
        return res.status(422).json({
          message: "MenuId must be a valid integer for role " + roleId,
        });
      }

      const existingMenu = await rbacMenuItemsModel.findOne({
        where: {
          Id: { [Op.eq]: menuId },
          IsActive: 1,
        },
      });

      if (!existingMenu) {
        return res.status(422).json({
          message: `The specified MenuId ${menuId} does not exist in the system. Please ensure that the MenuId is valid and active.`,
        });
      }

      const existingPermission = await rbacPermissionsModel.findOne({
        where: {
          RoleId: { [Op.eq]: roleId },
          MenuId: { [Op.eq]: menuId },
        },
      });

      if (!existingPermission) {
        try {
          const permission = {
            RoleId: roleId,
            MenuId: menuId,
            Read: read || 0,
            Write: write || 0,
            Delete: del || 0,
            CreatedDate: new Date(),
            UpdatedDate: new Date(),
          };

          if (
            (permission.Write === 1 && permission.Read === 0) ||
            (permission.Delete === 1 &&
              (permission.Write === 0 || permission.Read === 0))
          ) {
            errorMessage.push(
              `MenuId ${menuId} has invalid permission combination:  Write requires Read, and Delete requires both Write and Read`
            );
            continue;
          }

          const obj = await rbacPermissionsModel.create(permission);
          if (obj) {
            responseMessage.push(
              `Permission added successfully for menuId ${menuId}`
            );
          } else {
            errorMessage.push(`Permission not added for menuId ${menuId}`);
          }
        } catch (error) {
          console.log("Error is: " + error);
          const errorMessageText = error.message || "";
          const errorStatusCode = error.statusCode || "";
          const errorStack = error.stack || "";

          loggerObj.writeLogError(
            "addUpdatePermissions",
            errorMessageText,
            errorStatusCode,
            errorStack
          );

          return res.status(500).json({ error: errorMessageText });
        }
      } else {
        try {
          const updatedData = {};
          if (read !== undefined) updatedData.Read = read;
          if (write !== undefined) updatedData.Write = write;
          if (del !== undefined) updatedData.Delete = del;

          if (
            (updatedData.Write == 1 && updatedData.Read == 0) ||
            (updatedData.Delete === 1 &&
              (updatedData.Write === 0 || updatedData.Read === 0))
          ) {
            errorMessage.push(
              `MenuId ${menuId} was not updated because Write requires Read, and Delete requires both Write and Read`
            );
            continue;
          }

          if (Object.keys(updatedData).length === 0) {
            errorMessage.push(
              `No changes provided to update for menuId ${menuId}`
            );
            continue;
          }

          const updatedPermission = await rbacPermissionsModel.update(
            updatedData,
            {
              where: {
                MenuId: { [Op.eq]: menuId },
                RoleId: { [Op.eq]: roleId },
              },
            }
          );

          if (updatedPermission[0] === 0) {
            errorMessage.push(`No changes made for menuId ${menuId}`);
          } else {
            responseMessage.push(
              `Permission updated successfully for menuId ${menuId}`
            );
          }
        } catch (error) {
          console.log("Error is: " + error);
          const errorMessageText = error.message || "";
          const errorStatusCode = error.statusCode || "";
          const errorStack = error.stack || "";

          loggerObj.writeLogError(
            "addUpdatePermissions",
            errorMessageText,
            errorStatusCode,
            errorStack
          );

          return res.status(500).json({ error: errorMessageText });
        }
      }
    }
    // Get all menuIds that exist for this role and to reset unselected menu items
    const existingRoleMenuIds = (
      await rbacPermissionsModel.findAll({
        where: {
          RoleId: roleId,
        },
        attributes: ["MenuId"],
        raw: true,
      })
    ).map((item) => item.MenuId);

    const passedMenuIds = permissions.map((p) => parseInt(p.menuId));
    const missingMenuIds = existingRoleMenuIds.filter(
      (menuId) => !passedMenuIds.includes(menuId)
    );

    console.log("MenuIds not in request but exist for role:", missingMenuIds);

    for (let i = 0; i < missingMenuIds.length; i++) {
      await rbacPermissionsModel.update(
        {
          Read: 0,
          Write: 0,
          Delete: 0,
          updatedData: new Date(),
        },
        {
          where: {
            RoleId: roleId,
            menuId: missingMenuIds[i],
          },
        }
      );
      responseMessage.push(
        `Permissions reset to 0 for menuId ${missingMenuIds[i]}`
      );
    }
    if (responseMessage.length > 0 && errorMessage.length > 0) {
      return res.status(200).json({
        success: responseMessage,
        warnings: errorMessage,
      });
    } else if (responseMessage.length > 0) {
      return res.status(200).json({
        success: responseMessage,
      });
    } else {
      return res.status(400).json({
        warnings: errorMessage,
      });
    }
  } catch (error) {
    console.log("Error is: " + error);
    const errorMessageText = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    loggerObj.writeLogError(
      "addUpdatePermissions",
      errorMessageText,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({ error: errorMessageText });
  }
};

exports.deleteRbacPermission = async (req, res, next) => {
  const { roleId, menuIds } = req.body;
  let success = 0;
  let failure = 0;
  let failureDetails = [];
  try {
    for (let i = 0; i < menuIds.length; i++) {
      const menuId = menuIds[i];

      const existingPermission = await rbacPermissionsModel.findOne({
        where: {
          RoleId: { [Op.eq]: roleId },
          MenuId: { [Op.eq]: menuId },
        },
      });
      if (!existingPermission) {
        failure++;
        failureDetails.push(
          `RoleId ${roleId} and MenuId ${menuId} does not exist`
        );
      } else {
        try {
          await rbacPermissionsModel.destroy({
            where: {
              RoleId: { [Op.eq]: roleId },
              MenuId: { [Op.eq]: menuId },
            },
          });
          success++;
        } catch (error) {
          failure++;
          failureDetails.push(
            `Error while deleting permission for RoleId ${roleId} and MenuId ${menuId}`
          );
        }
      }
    }
    return res.status(200).json({
      message: "Deletion completed",
      success,
      failure,
      failureDetails,
    });
  } catch (error) {
    console.error("Error in deleteRbacPermission:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
