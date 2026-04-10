const constant = require("../../../config/constant");

const jwtAuthMiddleware = require("../../../helper/jwtFile");
const router = require("express").Router({
  caseSensitive: true,
  strict: true,
});

const userController = require("./userController");
const userValidation = require("./validation");

router.post(
  "/",
  jwtAuthMiddleware.checkValidUser,
  jwtAuthMiddleware.checkRole(["Admin"]),
  userValidation.addUserValidation,
  userController.addUser
);

router.put(
  "/approve-user",
  jwtAuthMiddleware.checkValidUser,
  userController.approveUser
);

router.put(
  "/reject-user",
  jwtAuthMiddleware.checkValidUser,
  userController.rejectUser
);

router.get(
  "/",
  jwtAuthMiddleware.checkValidUser,
  userController.getAllUserDetails
);

router.get(
  "/:id",
  jwtAuthMiddleware.checkValidUser,
  userController.getUserById
);
router.put(
  "/",
  jwtAuthMiddleware.checkValidUser,
  userValidation.updateUserValidation,
  userController.updateUserDetails
);

router.put(
  "/unassign-user/:roleId",
  jwtAuthMiddleware.checkValidUser,
  userValidation.unassignUserValidation,
  userController.unassignUser
);

router.get(
  "/users/unassociated-users",
  jwtAuthMiddleware.checkValidUser,
  userController.getUnassociatedUsers
);

router.put(
  "/assign-users",
  jwtAuthMiddleware.checkValidUser,
  userValidation.assignUserValidation,
  userController.assignUser
);

router.delete(
  "/:id",
  jwtAuthMiddleware.checkValidUser,
  userController.deleteUser
);

router.post(
  "/change-pswd",
  jwtAuthMiddleware.checkValidUser,
  userValidation.changePasswordValidation,
  userController.changePassword
);

module.exports = {
  router: router,
};
