const constant = require("../../../config/constant");
const jwtAuthMiddleware = require("../../../helper/jwtFile");
const router = require("express").Router({
  caseSensitive: true,
  strict: true,
});

const ansibleController = require("./ansibleController");


router.get('/run-system-inventory',
    jwtAuthMiddleware.checkValidUser,
    ansibleController.runSystemInventory
);

router.get('/get-system-inventory',
    jwtAuthMiddleware.checkValidUser,
    ansibleController.getSystemInventory
);

router.post('/apply-patch',
    jwtAuthMiddleware.checkValidUser,
    ansibleController.runApplyPatches
);

router.get('/update-ansible-host',
    jwtAuthMiddleware.checkValidUser,
    ansibleController.runUpdateDb
);
module.exports = {
    router: router,
};

