const { json } = require("body-parser");
const constant = require("../../../../config/constant.js");
const loggerObj = require("../../../../core/logger.js");
const rbacModelItem = require("../../../models/rbacMenuItems.js");
const rbacPermissionsModel = require("../../../models/rbacPermissions.js");
const rbacMenuItemModel = require("../../../models/rbacMenuItems.js");
const tableAlias = require("../../../../config/tableAlias.js");
const rbacMenuItem = tableAlias.rbacMenuItems;
const rbacPermissions = tableAlias.rbacPermissions;
const rbacRoles = tableAlias.rbacRoles;
const sequelize = require("../../../../core/mysql-db.js");
const { isArray, where } = require("underscore");
const { key } = require("nconf");
const { Op } = require("sequelize");

exports.addRbacMenuItem = async (req, res, next) => {
  let { menuName, menuUrl, parentId } = req.body;
  try {
    const roleRequest = menuName.map((menuName, index) => {
      return {
        MenuName: menuName,
        ParentId: parentId[index],
        MenuUrl: menuUrl[index],
        CreatedDate: new Date(),
        UpdatedDate: new Date(),
      };
    });

    const obj = await rbacModelItem.bulkCreate(roleRequest);

    if (obj) {
      return res
        .status(200)
        .json({ message: "Menu Items have been added successfully" });
    } else {
      return res.status(200).json({ message: "No Menu Items added" });
    }
  } catch (error) {
    //console.log("Error is: " + error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    loggerObj.writeLogError(
      "addRbacMenuItem",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.listParentMenuItems = async (req, res, next) => {
  try {
    let whereCondition = `WHERE rm.IsActive = 1 AND rm.ParentId IS NULL`;
    const obj = await sequelize.query(
      `SELECT rm.Id, rm.MenuName, rm.MenuUrl, rm.CreatedDate, rm.UpdatedDate, rm.OnSidebar 
                   FROM ${rbacMenuItem} rm
                   ${whereCondition}`,
      {
        type: sequelize.QueryTypes.SELECT,
      }
    );

    return res.status(200).json({
      success: obj.length > 0,
      message:
        obj.length > 0
          ? "Data fetched successfully"
          : "Data fetched unsuccessfully",
      payload: obj,
      payloadCount: obj.length,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      error: error.message || "Unknown error",
    });
  }
};

exports.listMenuItems = async (req, res, next) => {
  try {
    let { roleId } = req.query;
    let whereCondition = `WHERE rm.IsActive = 1 and rp.IsActive = 1 and rr.IsActive = 1`;
    let replacements = {};

    if (roleId) {
      if (!/^\d+$/.test(roleId)) {
        return res
          .status(400)
          .json({ success: "False", message: "Invalid roleId format" });
      }
      whereCondition += ` AND rr.Id = :roleId`;
      replacements.roleId = parseInt(roleId, 10);
    }

    const roles = await sequelize.query(
      `SELECT rm.Id, rm.MenuName, rm.ParentId, rm.MenuUrl, rm.CreatedDate, rm.UpdatedDate, rm.OnSidebar 
           FROM ${rbacMenuItem} rm 
           LEFT JOIN ${rbacPermissions} rp ON rm.Id = rp.MenuId
           LEFT JOIN ${rbacRoles} rr ON rr.Id = rp.RoleId 
           ${whereCondition}`,
      {
        replacements,
        type: sequelize.QueryTypes.SELECT,
      }
    );

    return res.status(200).json(
      roles.length > 0
        ? {
            success: "True",
            result: roles,
            payloadCount: roles.length,
            totalCount: roles.length,
          }
        : { success: "False", message: "No record found" }
    );
  } catch (error) {
    loggerObj.writeLogError(
      "listMenuItems",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.listMenuTree = async (req, res, next) => {
  try {
    const query = `
      SELECT rm.Id, rm.MenuName, rm.ParentId, rm.MenuUrl, rm.OnSidebar  
      FROM ${rbacMenuItem} rm  
      WHERE rm.IsActive = :isActive 
    `;

    const obj = await sequelize.query(query, {
      replacements: { isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const buildMenuTree = (menuItems) => {
      const menuMap = {};
      const tree = [];

      menuItems.forEach((item) => {
        menuMap[item.Id] = {
          Id: item.Id,
          ParentId: item.ParentId,
          MenuName: item.MenuName,
          MenuUrl: item.MenuUrl,
          OnSidebar: item.OnSidebar,
          children: [],
        };
      });

      menuItems.forEach((item) => {
        if (item.ParentId) {
          menuMap[item.ParentId]?.children.push(menuMap[item.Id]);
        } else {
          tree.push(menuMap[item.Id]);
        }
      });

      return tree;
    };

    const tree = buildMenuTree(obj);

    if (tree && tree.length > 0) {
      return res.status(200).json({
        success: true,
        message: "All menu items fetched",
        permissions: tree,
        payloadCount: tree.length,
      });
    } else {
      return res.status(200).json({
        success: false,
        message: "No data found",
        permissions: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    console.log("Error is: " + error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    loggerObj.writeLogError(
      "listAllMenuItems",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.listAllMenuItems = async (req, res, next) => {
  try {
    const query = `
      SELECT rm.Id, rm.MenuName, rm.ParentId, rm.MenuUrl, rm.OnSidebar  
      FROM ${rbacMenuItem} rm  
      WHERE rm.IsActive = :isActive 
    `;

    const obj = await sequelize.query(query, {
      replacements: { isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const buildMenuTree = (menuItems) => {
      const menuMap = {};
      const tree = [];

      menuItems.forEach((item) => {
        menuMap[item.Id] = {
          Id: item.Id,
          ParentId: item.ParentId,
          MenuName: item.MenuName,
          MenuUrl: item.MenuUrl,
          OnSidebar: item.OnSidebar,
          children: [],
        };
      });

      menuItems.forEach((item) => {
        if (item.ParentId) {
          menuMap[item.ParentId]?.children.push(menuMap[item.Id]);
        } else {
          tree.push(menuMap[item.Id]);
        }
      });

      return tree;
    };

    const tree = buildMenuTree(obj);

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: true,
        message: "All menu items fetched",
        menus: obj,
        payloadCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: false,
        message: "No data found",
        menus: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    console.log("Error is: " + error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    loggerObj.writeLogError(
      "listAllMenuItems",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.updateRbacMenuItem = async (req, res, next) => {
  try {
    const { ids, menuNames, menuUrls, parentIds, onSidebar } = req.body;

    if (
      !Array.isArray(ids) ||
      !Array.isArray(menuNames) ||
      !Array.isArray(menuUrls) ||
      !Array.isArray(parentIds)
    ) {
      return res.status(400).json({ message: "Invalid input format" });
    }

    if (
      !(
        ids.length === menuNames.length &&
        ids.length === menuUrls.length &&
        ids.length === parentIds.length
      )
    ) {
      return res.status(400).json({ message: "Array lengths must be equal" });
    }

    for (let i = 0; i < ids.length; i++) {
      if (
        !/^\d+$/.test(ids[i]) ||
        typeof menuNames[i] !== "string" ||
        typeof menuUrls[i] !== "string"
      ) {
        return res.status(400).json({ message: "Invalid data format" });
      }
    }

    const updatePromises = ids.map((id, index) =>
      rbacModelItem.update(
        {
          MenuName: menuNames[index].trim(),
          ParentId: parentIds[index] ? parseInt(parentIds[index], 10) : null,
          MenuUrl: menuUrls[index].trim(),
          UpdatedDate: new Date(),
          OnSidebar: onSidebar,
        },
        {
          where: { Id: parseInt(id, 10) },
        }
      )
    );

    const result = await Promise.all(updatePromises);
    const isUpdated = result.some(([affectedRows]) => affectedRows > 0);

    return res.status(isUpdated ? 200 : 404).json({
      message: isUpdated
        ? "Menu Item(s) updated successfully"
        : "Menu Item not found or no changes made",
    });
  } catch (error) {
    console.log(error);
    loggerObj.writeLogError(
      "updateRbacMenuItem",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.deleteRbacMenuItems = async (req, res, next) => {
  try {
    let success = 0;
    let failure = 0;
    let failureDetails = [];
    const { ids } = req.body;
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];

      const existingId = await rbacModelItem.findOne({
        where: {
          Id: { [Op.eq]: id },
          IsActive: 1,
        },
      });
      if (!existingId) {
        failure++;
        failureDetails.push(`Id ${id} does not exist`);
      } else {
        try {
          await existingId.update({ IsActive: 0 });
          success++;
          failureDetails.push({
            id,
            status: "success",
            message: `Menu Item ${id} deactivated successfully`,
          });
          await rbacMenuItemModel.update(
            { IsActive: 0 },
            {
              where: {
                ParentId: { [Op.eq]: id },
              },
            }
          );
          await rbacPermissionsModel.destroy({
            where: {
              MenuId: { [Op.eq]: id },
            },
          });
        } catch (error) {
          failure++;
          failureDetails.push(
            `Error deleting items for Id ${id}: ${error.message}`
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
    console.error("Error in deleteRbacMenuItems:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.getMenuItemsTree = async (req, res, next) => {
  try {
    const obj = await sequelize.query(
      `SELECT Id as 'key', MenuName as label, MenuName as data, ParentId
       FROM ${rbacMenuItem}
       WHERE IsActive = 1;`
    );

    if (
      !obj ||
      !Array.isArray(obj) ||
      obj.length === 0 ||
      obj[0].length === 0
    ) {
      return res.status(200).json({ message: "No record found" });
    }

    const menus = obj[0];

    const menuMap = new Map();

    menus.forEach((menu) => {
      menuMap.set(menu.key, { ...menu, children: [] });
    });

    const tree = [];

    menus.forEach((menu) => {
      if (menu.ParentId) {
        const parent = menuMap.get(menu.ParentId);
        if (parent) {
          parent.children.push(menuMap.get(menu.key));
        }
      } else {
        tree.push(menuMap.get(menu.key));
      }
    });

    const cleanTree = (nodes) =>
      nodes.map((n) => {
        const { children, ...rest } = n;
        return children && children.length > 0
          ? { ...rest, children: cleanTree(children) }
          : rest;
      });

    return res.status(200).json({ result: cleanTree(tree) });
  } catch (error) {
    console.error("Error is:", error);
    loggerObj.writeLogError(
      "getMenuItemsTree",
      error.message,
      error.statusCode,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};
