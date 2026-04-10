const constant = require('../../../../config/constant');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const rbacPermissionController = require('./rbacPermissionsController');
const jwtAuthMiddleware = require("../../../../helper/jwtFile");
const validation = require("./validation");

router.post('/add-permission',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.addRbacPermissionsValidation,
    rbacPermissionController.addRbacPermissions
);

router.get('/get-all-permissions',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    rbacPermissionController.getAllRbacPermissions
);

router.get('/list-permissions',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.roleIdValidation,
    rbacPermissionController.listRbacPermissions
);

router.get('/list-permissions-by-keys',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.roleIdValidation,
    rbacPermissionController.listRbacPermissionsByKeys
);

router.put('/update-permission',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.updateRbacPermissionValidation,
    rbacPermissionController.updateRbacPermission
);

router.post('/add-update-permission',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.addUpdateRbacPermissionsValidation,
    rbacPermissionController.addUpdatePermissions
);


router.delete('/delete-permission',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.deleteRbacPermissionValidation,
    rbacPermissionController.deleteRbacPermission
)

module.exports = {
    router: router,
};