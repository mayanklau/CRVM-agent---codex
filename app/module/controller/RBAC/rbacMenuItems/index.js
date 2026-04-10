const constant = require('../../../../config/constant');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const rbacMenuItemsController = require('./rbacMenuItemsController');
const jwtAuthMiddleware = require("../../../../helper/jwtFile");
const validation = require("./validation");

router.post('/add-menu-item',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.validateRbacMenuItem,
    rbacMenuItemsController.addRbacMenuItem
);

router.get('/list-menu-items',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.roleIdValidation,
    rbacMenuItemsController.listMenuItems
);

router.get('/list-parent-menu-items',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    rbacMenuItemsController.listParentMenuItems
);

router.get('/list-menu-tree',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    rbacMenuItemsController.listMenuTree
);

router.get('/list-all-menu',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    rbacMenuItemsController.listAllMenuItems
);

router.put('/update-menu-items',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.updateRbacMenuItemValidation,
    rbacMenuItemsController.updateRbacMenuItem
);

router.delete('/delete-menu-items',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    validation.deleteRbacMenuItemValidation,
    rbacMenuItemsController.deleteRbacMenuItems
);

router.get('/get-menu-items-tree',
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    rbacMenuItemsController.getMenuItemsTree
)

module.exports = {
    router: router,
};