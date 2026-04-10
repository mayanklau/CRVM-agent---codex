const constant = require('../../../config/constant');
const jwtAuthMiddleware = require("../../../helper/jwtFile");
const uploadEvidence = require("../../../helper/evidenceUpload");
const router = require("express").Router({
  caseSensitive: true,
  strict: true,
});

const workflowController = require('./workflowController');
const validation = require('./validation');

router.post(
  "/create-ticket",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  validation.createTicketValidation,
  workflowController.createTicket
);

router.get(
  "/asset-list",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getAssetList
);

router.get(
  "/vulnerability-list",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  validation.getVulnerabilityListValidation,
  workflowController.getVulnerabilityList
);

router.get(
  "/priority-list",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getPriorityList
);

router.get(
  "/department-list",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getDepartmentList
);

router.get(
  "/technician-list/:id",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getTechnicianByDeptId
);

router.get(
  "/incident-list",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getIncidentList
);

router.post(
  "/approve-incident",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.incidentApprove
);

router.get(
  "/ticket-list",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getTicketList
);

router.get(
  "/open-tickets-count-by-department",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getOpenTicketCountByDepartments
);

router.get(
  "/open-tickets-details-by-department/:id",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getOpenTicketDetailsByDepartmentId
);

router.get(
  "/open-tickets-count-by-priority",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getOpenTicketCountByPriority
);

router.get(
  "/open-tickets-details-by-priority/:name",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getOpenTicketDetailByPriority
);

router.get(
  "/average-date-priority",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getAvgResolvedDayTicketByPriority
);

router.get(
  "/due-today-ticket-count",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getDueTodayTicketCount
);

router.get(
  "/due-today-ticket-details",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getDueTodayTicketDetails
);

router.get(
  "/ticket-by-status-count",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getTicketByStatusCount
);

router.get(
  "/ticket-by-date-status-count",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getTicketByDateStatusCount
);

router.get(
  "/technician-tickets/:technician_email",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.myTickets
);

router.post(
  "/bulk-ticket-creation",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.bulkTicketCreation
);

router.get(
  "/technician-open-tickets/:technician_email",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.technicianOpenTickets
);

router.put(
  "/update-ticket",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  validation.updateTicketValidation,
  workflowController.updateTicketStatus
);

router.get(
  "/status-list",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getAllStatus
);

router.get(
  "/get-evidence",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.viewTicketEvidence
);

router.get(
  "/incident-list-count",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getIncidentListCount
);

router.get(
  "/request-list",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getRequestList
);

router.get(
  "/list-id",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getRequestListById
);

router.put(
  "/update-request-list",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  validation.updateRequestDetailsValidation,
  workflowController.updateRequestDetails
);

router.delete(
  "/delete-request-list",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  validation.deleteRequestDetailsValidation,
  workflowController.deleteRequestDetails
);

router.get(
  "/ticket-requested-days",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getTicketsByDays
);

router.get(
  "/ticket-data",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getTicketsByData
);

router.get(
  "/ticket-date-sla",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getTicketsByDaysSLA
);

router.post(
  "/ticket-automation",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.processCRPPatchAndRansomwareTickets
);

router.get(
  "/get-mttr",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  validation.getMTTRValidation,
  workflowController.getMTTR
);


router.get(
  "/ticket-details-by-department-name",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.getTicketByDepartmentName
);

router.get(
  "/kpi-open-ticket/:priority",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.KPIOpenTicket
);

router.post(
  "/ticket-review",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  validation.ticketApproveRejectValidation,
  workflowController.TicketApproveReject
);

router.post(
  "/create-technician",
  jwtAuthMiddleware.checkValidUser,
  jwtAuthMiddleware.checkRole(["Admin"]),
  validation.createTechnicianValidation,
  workflowController.createTechnician
);

router.post(
  "/create-department",
  jwtAuthMiddleware.checkValidUser,
  jwtAuthMiddleware.checkRole(["Admin"]),
  validation.createDepartmentValidation,
  workflowController.createDepartment
);

router.put(
  "/technician-ticket-update",
  uploadEvidence.single("evidence"),
  validation.updateTicketValidation,
  validation.checkValidation,
  workflowController.technicianUpdateTicket
);


router.get(
  "/technician-status-list/:technician_email",
  jwtAuthMiddleware.checkValidUser,
  workflowController.technicianStatusTickets
);

router.get(
  "/admin-ticket-list",
  jwtAuthMiddleware.checkValidUser,
  jwtAuthMiddleware.checkRole(["Admin"]),
  validation.checkValidation,
  workflowController.adminPendingTicketsList
);

router.put(
  "/admin-ticket-update",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  jwtAuthMiddleware.checkRole(["Admin"]),
  workflowController.adminUpdateTicket
);

router.put(
  "/add-comment",
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.addcomment
);

router.get('/list-technicians',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.listTechnicians
);

router.put(
  '/update-technician-dept',
  jwtAuthMiddleware.checkValidUser,
  validation.checkValidation,
  workflowController.updateTechnicianDept
);

module.exports = {
  router: router,
};
