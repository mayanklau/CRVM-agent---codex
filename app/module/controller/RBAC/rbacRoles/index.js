const constant = require('../../../../config/constant');
const router = require("express").Router({
  caseSensitive: true,
  strict: true,
});

const rbacRoleController = require('./rbacRolesController');
const jwtAuthMiddleware = require("../../../../helper/jwtFile");
const validation = require("./validation");

router.post(
  "/add-role",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  validation.addRbacRoleValidation,
  rbacRoleController.addRbacRole
);

router.get(
  "/list-role",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  rbacRoleController.getAllRbacRoles
);

router.get(
  "/user-details-role/:id",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  rbacRoleController.getUserDetailsForRole
);

router.put(
  "/update-role/:roleId",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  validation.updateRbacRoleValidation,
  rbacRoleController.updateRbacRole
);

router.delete(
  "/delete-role/:id",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  validation.idValidation,
  rbacRoleController.deleteRbacRole
);

module.exports = {
  router: router,
};
