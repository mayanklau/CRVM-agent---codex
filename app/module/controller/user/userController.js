const constant = require("../../../config/constant");
const User = require("../../models/user.js");
const loggerObj = require("../../../core/logger.js");
const bcrypt = require("bcryptjs");
const sequelize = require("../../../core/mysql-db.js");
const { QueryTypes } = require("sequelize");
const rbacRoles = require("../../models/rbacRoles.js");
const tableAlias = require("../../../config/tableAlias.js");
const userTable = tableAlias.user;
const rbacRolesTable = tableAlias.rbacRoles;
const { Op } = require("sequelize");
const userPasswordsModel = require("../../models/userPasswords.js");
const CryptoJS = require("crypto-js");
const { sendUserApproveEmail } = require("../../../helper/mailService.js");

/* add user details rin user table*/
exports.addUser = async (req, res, next) => {
  let {
    first_name,
    last_name,
    infoContact,
    email_id,
    roleId,
    roleExpirationDate,
    userExpirationDate
  } = req.body;
  if (!roleId) {
    roleId = null;
  }
  try {
    await User.sync();

    let obj = await User.findOne({
      where: {
        EmailId: { [Op.eq]: email_id },
        IsActive: 1,
      },
    });
    if (obj) {
      return res.status(422).json({ message: "Email id already exists" });
    }
    let obj1 = await User.findOne({
      where: {
        EmailId: { [Op.eq]: email_id },
        IsActive: 0,
        IsPending: 1,
      },
    });
    if (obj1) {
      return res
        .status(422)
        .json({
          message:
            "User is already created for this EmailId, approval is pending",
        });
    }
    let obj2 = await User.findOne({
      where: {
        EmailId: { [Op.eq]: email_id },
        IsRejected: 1,
      },
    });
    if (obj2) {
      return res
        .status(422)
        .json({
          message:
            "Email id with this user is already rejeced, please create a new user",
        });
    }

    if (roleId !== null) {
      let roleObj = await rbacRoles.findOne({
        where: {
          Id: { [Op.eq]: roleId },
          IsActive: 1,
        },
      });
      if (!roleObj) {
        return res.status(422).json({ message: "This Role Id doesn't exist" });
      }
    }

    let userRequest = {
      FirstName: first_name,
      LastName: last_name,
      MobileNumber: infoContact,
      EmailId: email_id,
      RoleId: roleId,
      IsPending: 1,
      IsApproved: 0,
      IsRejected: 0,
      CreatedDate: new Date(),
      UpdatedDate: new Date(),
      IsActive: 0,
      RoleExpirationDate: roleExpirationDate
        ? new Date(roleExpirationDate)
        : null,
      UserExpirationDate: userExpirationDate
        ? new Date(userExpirationDate)
        : new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    };

    const userObj = await User.create(userRequest);

    await userPasswordsModel.create({
      UserId: userObj.Id,
      IsActive: 0,
      CreatedDate: new Date(),
      UpdatedDate: new Date(),
    });

    loggerObj.writeLogInfo("addUser", "User added successfully", userRequest);
    return res.status(201).json({
      message: "User added successfully",
      result: {
        Id: userObj.Id,
        IsActive: userObj.IsActive,
        IsPending: userObj.IsPending,
        IsApproved: userObj.IsApproved,
        IsRejected: userObj.IsRejected,
      },
    });
  } catch (error) {
    loggerObj.writeLogError(
      "addUser",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.approveUser = async (req, res) => {
  const { userIds } = req.body;

  try {
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(422).json({ message: "Invalid input" });
    }

    if (!userIds.every(Number.isInteger)) {
      return res
        .status(422)
        .json({ message: "One or more User Ids are not valid integers" });
    }

    const users = await User.findAll({
      where: { Id: userIds },
      attributes: ["Id", "EmailId"]
    });

    if (users.length !== userIds.length) {
      return res
        .status(422)
        .json({ message: "One or more User Ids not found" });
    }

    await sequelize.transaction(async (t) => {
      await User.update(
        {
          IsActive: 1,
          IsPending: 0,
          IsApproved: 1,
          IsRejected: 0
        },
        { where: { Id: userIds }, transaction: t }
      );

      await userPasswordsModel.update(
        { IsActive: 1 },
        { where: { UserId: userIds }, transaction: t }
      );
    });

    res.status(200).json({ message: "Users approved successfully" });

    setImmediate(() => {
      users.forEach(u => {
        sendUserApproveEmail(u.EmailId).catch(() => {});
      });
    });

  } catch (error) {
    loggerObj.writeLogError(
      "approveUser",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({
      error: "Internal Server Error"
    });
  }
};


exports.rejectUser = async (req, res, next) => {
  let { userIds } = req.body;
  try {
    if (!Array.isArray(userIds) || userIds.length == 0) {
      return res.status(422).json({ message: "Invalid input" });
    }

    for (let userId of userIds) {
      if (!Number.isInteger(userId)) {
        return res
          .status(422)
          .json({ message: `User Id: ${userId} is not a valid Integer` });
      }

      const userExist = await User.findOne({
        where: { Id: { [Op.eq]: userId } },
      });

      if (!userExist) {
        return res
          .status(422)
          .json({ message: `User Id: ${userId} not found` });
      }

      await userExist.update({
        IsActive: 0,
        IsPending: 0,
        IsApproved: 0,
        IsRejected: 1,
      });
      await userPasswordsModel.update(
        { IsActive: 0 },
        { where: { UserId: userId } }
      );
    }

    return res.status(200).json({ message: "Users rejected successfully" });
  } catch (error) {
    loggerObj.writeLogError(
      "rejectUser",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
};

/* get all user details in user table*/
exports.getAllUserDetails = async (req, res, next) => {
  try {
    let query = ` Select u.Id , u.FirstName , u.LastName , u.EmailId, u.RoleId , rr.RoleName , u.CreatedDate , u.UpdatedDate,
                       u.IsActive, u.IsPending, u.IsApproved, u.IsRejected
                       From ${userTable} u 
                       LEFT JOIN ${rbacRolesTable} rr ON rr.Id = u.RoleId
                       order by u.IsActive desc`;
    let userObj = await sequelize.query(`${query}`, {
      type: QueryTypes.SELECT,
    });
    if (userObj) {
      return res.status(200).json({ result: userObj, payload: userObj.length });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "getAllUserDetails",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};

/* get user details by id in user table*/
exports.getUserById = async (req, res, next) => {
  let { id } = req.params;
  try {
    let query = `SELECT u.Id, u.FirstName, u.LastName, u.EmailId,  u.RoleId, 
                     rr.RoleName, u.CreatedDate, u.UpdatedDate,
                     u.IsActive, u.IsPending, u.IsApproved, u.IsRejected
                     FROM ${userTable} u 
                     LEFT JOIN ${rbacRolesTable} rr ON rr.Id = u.RoleId
                     WHERE u.Id = :id`;

    let userObj = await sequelize.query(query, {
      replacements: { id },
      type: QueryTypes.SELECT,
    });

    if (userObj.length > 0) {
      return res.status(200).json({ result: userObj });
    } else {
      return res.status(404).json({ message: "User ID not found" });
    }
  } catch (error) {
    loggerObj.writeLogError(
      "getUserById",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

/* update user details in user table*/
exports.updateUserDetails = async (req, res, next) => {
  let { id, first_name, last_name, email_id, roleId } = req.body;

  try {
    const userDetails = await User.findOne({
      where: { Id: { [Op.eq]: id } },
    });

    if (!userDetails) {
      return res.status(422).json({ message: "User ID not found" });
    }

    let userRequest = {
      FirstName: first_name,
      LastName: last_name,
      RoleId: roleId || null,
      UpdatedDate: new Date(),
    };

    if (email_id && email_id !== userDetails.EmailId) {
      const existingEmail = await User.findOne({
        where: { EmailId: { [Op.eq]: email_id }, IsActive: 1 },
      });

      if (existingEmail) {
        return res
          .status(422)
          .json({ message: "Email ID belongs to another user" });
      }

      userRequest.EmailId = email_id;
    }

    const updatedUser = await User.update(userRequest, {
      where: { Id: { [Op.eq]: id } },
    });

    if (updatedUser) {
      return res
        .status(200)
        .json({ message: `User ${id} updated successfully` });
    } else {
      return res
        .status(422)
        .json({ message: `User ${id} not found or no changes made` });
    }
  } catch (error) {
    loggerObj.writeLogError(
      "updateUserDetails",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
};

exports.unassignUser = async (req, res, next) => {
  let { roleId } = req.params;
  try {
    const checkRole = await rbacRoles.findOne({
      where: { Id: { [Op.eq]: roleId }, IsActive: 1 },
    });
    if (!checkRole) {
      return res
        .status(422)
        .json({ message: `RoleId ${roleId} not found or is inactive` });
    }
    const userCount = await User.count({
      where: { RoleId: { [Op.eq]: roleId }, IsActive: 1 },
    });
    if (userCount === 0) {
      return res
        .status(422)
        .json({ message: `No active users found for this RoleId ${roleId}` });
    }
    await User.update(
      { RoleId: null },
      {
        where: { RoleId: { [Op.eq]: roleId }, IsActive: 1 },
      }
    );

    return res.status(200).json({
      success: true,
      message: `Successfully unassigned all users from RoleId ${roleId}`,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "unassignUser",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.getUnassociatedUsers = async (req, res, next) => {
  try {
    let query = `select u.Id, u.FirstName, u.LastName, u.EmailId, u.RoleId from ${userTable} u where u.RoleId is NULL;`;
    const obj = await sequelize.query(query, {
      type: QueryTypes.SELECT,
    });
    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: true,
        message: "Data fetched successfully",
        payload: obj,
        payloadCount: obj.length,
        totalCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: false,
        message: "No data found",
        payload: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "getUnassociatedUsers",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};

exports.assignUser = async (req, res, next) => {
  let { userIds, roleId } = req.body;
  try {
    const checkRole = await rbacRoles.findOne({
      where: {
        Id: { [Op.eq]: roleId },
        IsActive: 1,
      },
    });
    if (!checkRole) {
      return res.status(422).json({
        message: `RoleId ${roleId} not found`,
      });
    }

    let successCount = 0;
    let success = [];
    let failureCount = 0;
    let failure = [];

    for (let i = 0; i < userIds.length; i++) {
      const userId = userIds[i];
      const userCheck = await User.findOne({
        where: {
          Id: { [Op.eq]: userId },
        },
      });
      if (!userCheck) {
        failureCount++;
        failure.push(`UserId ${userId} not found`);
        continue;
      }

      const [updatedRowCount] = await User.update(
        {
          RoleId: roleId,
        },
        {
          where: {
            Id: { [Op.eq]: userId },
            RoleId: null,
          },
        }
      );

      if (updatedRowCount > 0) {
        successCount++;
        success.push(`UserId ${userId} role was updated successfully`);
      } else {
        failureCount++;
        failure.push(
          `Role updation unsuccessful for UserId ${userId} since roleId is already assigned to this user`
        );
      }
    }
    return res.status(200).json({
      successCount,
      success,
      failureCount,
      failure,
    });
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "assignUser",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};

/* delete user details in user table*/
exports.deleteUser = async (req, res, next) => {
  let { id } = req.params;
  try {
    const userDetails = await User.findOne({
      where: { Id: { [Op.eq]: id }, IsActive: 1 },
    });
    if (!userDetails) {
      return res.status(404).json({ message: "User ID not found" });
    }

    let userRequest = {
      IsActive: 0,
      IsPending: 0,
      IsApproved: 1,
      IsRejected: 0,
      UpdatedDate: new Date(),
    };

    await User.update(userRequest, { where: { Id: { [Op.eq]: id } } });

    loggerObj.writeLogInfo("deleteUser", "User deleted successfully", { id });
    return res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    loggerObj.writeLogError(
      "deleteUser",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.changePassword = async (req, res, next) => {
  let { id, old_password, new_password, roleName } = req.body;

  try {
    const oldBytes = CryptoJS.AES.decrypt(old_password, process.env.PASS_KEY);
    decryptedOldPassword = oldBytes.toString(CryptoJS.enc.Utf8);

    const newBytes = CryptoJS.AES.decrypt(new_password, process.env.PASS_KEY);
    decryptedNewPassword = newBytes.toString(CryptoJS.enc.Utf8);

    if (!decryptedOldPassword || !decryptedNewPassword) {
      return res.status(422).json({ message: "Error Decrypting Passwords" });
    }
    const roleExists = await rbacRoles.findOne({
      where: { RoleName: { [Op.eq]: roleName } },
    });

    if (!roleExists) {
      return res
        .status(422)
        .json({ message: "Invalid RoleName. Role does not exist." });
    }

    const minPasswordLength = ["Admin", "System-Admin", "SuperAdmin"].includes(
      roleName
    )
      ? 15
      : 10;
    if (decryptedNewPassword.length < minPasswordLength) {
      return res
        .status(422)
        .json({
          message: `New password must be at least ${minPasswordLength} characters long.`,
        });
    }

    const object1 = await userPasswordsModel.findOne({
      where: { UserId: { [Op.eq]: id }, IsActive: 1 },
      order: [["CreatedDate", "DESC"]],
    });

    if (!object1) {
      return res
        .status(404)
        .json({ message: "User not found or no active password found" });
    }

    const isPasswordValid = await bcrypt.compare(
      decryptedOldPassword,
      object1.Password
    );
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Old password is incorrect" });
    }
    const previousPasswords = await userPasswordsModel.findAll({
      where: { UserId: { [Op.eq]: id } },
      order: [["CreatedDate", "DESC"]],
      limit: 24, //To check for last 24 passwords
    });

    for (const record of previousPasswords) {
      if (await bcrypt.compare(decryptedNewPassword, record.Password)) {
        return res
          .status(422)
          .json({
            message: "New password should not be similar to previous passwords",
          });
      }
    }

    const hashedNewPassword = await bcrypt.hash(decryptedNewPassword, 15);

    await User.update(
      { Password: hashedNewPassword, UpdatedDate: new Date(), IsFirstPwdChange: 0 },
      { where: { Id: { [Op.eq]: id } } }
    );

    await userPasswordsModel.update(
      { UpdatedDate: new Date() },
      { where: { UserId: { [Op.eq]: id } } }
    );

    if (previousPasswords.length >= 24) {
      const oldestPassword = previousPasswords[previousPasswords.length - 1];
      await userPasswordsModel.update(
        {
          Password: hashedNewPassword,
          CreatedDate: new Date(),
          UpdatedDate: new Date(),
          IsActive: 1,
        },
        { where: { Id: { [Op.eq]: oldestPassword.Id } } }
      );
    } else {
      await userPasswordsModel.create({
        UserId: id,
        Password: hashedNewPassword,
        IsActive: 1,
        CreatedDate: new Date(),
        UpdatedDate: new Date(),
      });
    }

    loggerObj.writeLogInfo("changePassword", "Password changed successfully", {
      id,
    });
    return res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    loggerObj.writeLogError(
      "changePassword",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
