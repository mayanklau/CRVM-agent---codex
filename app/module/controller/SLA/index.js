const constant = require('../../../config/constant');
const jwtAuthMiddleware = require("../../../helper/jwtFile");
const router = require("express").Router({
  caseSensitive: true,
  strict: true,
});

const slaController = require('./slaController');
const validation = require('./validation');

router.get(
  "/met-sla-list",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  slaController.getMetSlaList
);

router.get(
  "/met-sla-count",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  slaController.getMetSlaCount
);

router.get(
  "/missed-sla-count",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  slaController.getMissedSlaCount
);
router.get(
    "/missed-sla-list",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    slaController.getMissedSlaList
  );


  router.get(
    "/sla-overdue-count",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    slaController.getOverdueTicketCount
  );

  router.get(
    "/sla-overdue-list",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    slaController.getOverdueTicketList
  );

  router.get(
    "/within-sla-count",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    slaController.getWithinSlaCount
  );

  router.get(
    "/within-sla-list",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    slaController.getWithinSlaList
  );


  // router.get(
  //   "/within-sla-list",
  //   jwtAuthMiddleware.checkRBVMAccess,
  //   validation.checkValidation,
  //   slaController.getWithinSlaList
  // );
  

  router.get(
    "/sla-total",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    slaController.getTotalDetailsWithSLA
  );

  router.get(
    "/sla-total-priority",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    slaController.getTotalFindingByPriority
  );

  router.get(
    "/sla-date",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    slaController.getClosedTicketsByDate
  );
  router.get(
    "/sla-date-list",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    slaController.getClosedTicketsByDateList
  );

  router.get(
    "/sla-date-priority",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    slaController.getPriorityCountByDate
  );

  router.get(
    "/sla-violation",
    jwtAuthMiddleware.checkValidUser,
    validation.checkValidation,
    slaController.getViolatedSla
  );



module.exports = {
    router: router,
  };