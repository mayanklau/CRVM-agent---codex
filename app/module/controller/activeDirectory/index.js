const router = require('express').Router({
    caseSensitive: true,
    strict: true
});


const ActiveDirectoryController = require("./activeDirectoryController")


router.get(
  "/get-ad-users",
  ActiveDirectoryController.getAllADUsers
);

router.get(
  "/get-ad-users-group",
  ActiveDirectoryController.getUsersAttackPaths
);


router.get(
  "/get-ad-groups",
  ActiveDirectoryController.getAllADGroups
);

router.get(
  "/get-ad-user-status",
  ActiveDirectoryController.getADUsersByStatus
);

router.get(
  "/get-ad-computer-status",
  ActiveDirectoryController.getADComputersByStatus
);


router.post(
  "/get-ad-ou",
  ActiveDirectoryController.getADOrganizationTree
);

router.get(
  "/auth",
  ActiveDirectoryController.Authenticate
);

router.get(
  "/get-gpo",
  ActiveDirectoryController.getAllGPOs
);


router.get(
  "/get-ad-groups-members",
  ActiveDirectoryController.getADGroupsWithMembers
);

router.get(
  "/get-ad-total",
  ActiveDirectoryController.getDirectoryCounts
);


router.get(
  "/get-ad-user-logon-data",
  ActiveDirectoryController.getADUsersByLoginAndExpiry
);

router.get(
  "/get-ad-filter",
  ActiveDirectoryController.getADFilterStructure
);

module.exports = {
    router: router
};