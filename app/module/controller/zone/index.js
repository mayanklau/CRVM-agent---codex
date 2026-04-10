const constant = require("../../../config/constant");

const jwtAuthMiddleware = require("../../../helper/jwtFile");
const router = require("express").Router({
  caseSensitive: true,
  strict: true,
});

const zoneController = require("./zoneController");
router.get(
  "/",
  jwtAuthMiddleware.checkValidUser,
  zoneController.getAllZoneDetails,
);

router.post("/", jwtAuthMiddleware.checkValidUser, zoneController.addNewZone);

router.get(
  "/:zoneId",
  jwtAuthMiddleware.checkValidUser,
  zoneController.getZoneScannerDetails,
);

module.exports = {
  router: router,
};
