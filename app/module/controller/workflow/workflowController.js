const loggerObj = require("../../../core/logger.js");
const Sequelize = require("sequelize");
const constant = require("../../../config/constant.js");
const { object, result, isArray } = require("underscore");
const { QueryTypes } = require("sequelize");
const sequelizeDb = require("../../../core/mysql-db.js");
const { key } = require("nconf");
const ticketDetails = require("../../models/workflowTicketDetails.js");
const WorkflowDepartmentDetails = require("../../models/workflowDepartment.js");
const WorkflowTechnician = require("../../models/workflowTechnician.js");
const assetDetails = require("../../models/workflowAssetDetails.js");
const WorkflowTicketStatusMaster = require("../../models/workflowTicketStatusMaster.js");
// const { notifyTechnician } = require("../../../helper/engineEmail.js");
const moment = require("moment");
const aliases = require("../../../config/tableAlias.js");
const user = aliases.user;
const getScanNumber = require("../../../helper/getScanNumber.js");
const { Op } = require("sequelize");
const { sendTicketCreatedEmail } = require("../../../helper/sendMail.js");
const { sendTicketApprovedEmail } = require("../../../helper/sendMail.js");
const {
  sendTicketAssignedToTechnicianEmail,
} = require("../../../helper/sendMail.js");
const ransomwareDataCisa = aliases.ransomwareDataCisa
const { sendTicketRejectedEmail } = require("../../../helper/sendMail.js");
const { Console } = require("winston/lib/winston/transports/index.js");
const { log } = require("winston");
colNameByScannerId = async (scannerId) => {
  let colName = "Name";
  if (scannerId == 2) {
    colName = "CveId";
  } else if (scannerId == 3) {
    colName = "Name";
  }
  return colName;
};
const thresholdValue = async (scannerId) => {
  let cytwinscore;

  if (scannerId === "1") {
    cytwinscore = constant.thresholdCytwinRiskScore;
  } else if (scannerId === "3") {
    cytwinscore = constant.thresholdCytwinRiskScoreQualys;
  } else {
    throw new Error("Invalid scannerId");
  }
  return cytwinscore;
};
const workflowTicketDetails = aliases.workflowTicketDetails;
const workflowDepartmentDetails = aliases.workflowDepartment;
const cspUser = aliases.user;
const workflowTechnician = aliases.workflowTechnician;
const workflowAssetDetails = aliases.workflowAssetDetails;
const assetHardware = aliases.assetHardware;
const workflowStatusMaster = aliases.workflowTicketStatusMaster;
const assetMaster = aliases.assetMaster;
const exploitDbData = aliases.exploitDbData;
const cytwinRiskScore = aliases.assetCytwinScore;
const assetScoreRecord = aliases.envScore;
const vulnerabilityScore = aliases.vulnerabilityScore;
const scannerResult = aliases.scannerResult;
const epssDataFirstOrg = aliases.epssDataFirstOrg;
const cveDataNvd = aliases.cveDataNvd;

let paginationFunc = async (pageNumber, pageSize) => {
  let limit, offset;
  if (pageNumber == undefined || pageSize == undefined) {
    return {
      limit: Number(20),
      offset: Number(0),
    };
  }
  return {
    limit: Number(pageSize),
    offset: Number((pageNumber - 1) * pageSize),
  };
};

// colNameByScannerId = async (scannerId) => {
//   let colName = "Name";
//   if (scannerId == 2) {
//     colName = "CveId";
//   } else if (scannerId == 3) {
//     colName = "Name";
//   }
//   return colName;
// };

const ipRegex =
  /^(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])(\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])){3}$/;

exports.createTicket = async (req, res, next) => {
  const assetUpload = assetDetails;
  const ticketUpload = ticketDetails;

  try {
    let { zoneId, scannerId } = req.query;
    let { request } = req.body;

    if (!request || typeof request !== "object") {
      return res.status(400).json({ message: "Invalid request format" });
    }

    let subject = request?.subject?.trim() || "";
    let description = request?.description?.trim() || "";
    let priority = request?.priority?.name?.trim() || "Normal";
    let requester = request?.requester?.email_id?.trim() || "";
    let department = request?.group?.id || "";
    let technician = request?.technician?.email_id?.trim() || "";
    let asset = request?.asset?.name?.trim() || "";
    let vulnerability = request?.vulnerability?.name?.trim() || "";
    let statusId = 1;

    await Promise.all([assetUpload.sync(), ticketUpload.sync()]);

    const [emailObj, assetObj] = await Promise.all([
      sequelizeDb.query(
        `SELECT Id FROM ${cspUser} WHERE EmailId = :requester AND IsActive = 1`,
        {
          replacements: { requester },
          type: QueryTypes.SELECT,
        }
      ),

      sequelizeDb.query(
        `SELECT CpmAssetId FROM ${assetMaster} WHERE IpAddress = :asset AND ZoneId = :zoneId`,
        {
          replacements: { asset, zoneId },
          type: QueryTypes.SELECT,
        }
      ),
    ]);

    if (!emailObj?.length) {
      return res.status(422).json({
        message: "Validation error.",
        errors: { message: "Not a valid requester email id" },
      });
    }

    if (!assetObj?.length) {
      return res.status(422).json({ message: "Asset not found" });
    }

    let ticketRequest = {
      Subject: subject,
      Description: description,
      StatusId: statusId,
      DepartmentId: department,
      Priority: priority,
      RequesterEmailId: requester,
      TechnicianEmailId: technician,
      // RequestType: "Ticket",
      CreatedDate: new Date(),
      UpdatedDate: new Date(),
    };

    const ticketRecord = await ticketUpload.create(ticketRequest);

    if (!ticketRecord) {
      return res.status(500).json({ message: "Error creating ticket" });
    }

    let ticketId = ticketRecord.Id;

    let assetRequest = {
      TicketId: ticketId,
      ScannerId: scannerId,
      CpmAssetId: assetObj[0].CpmAssetId,
      vulnerability: vulnerability,
    };

    await Promise.all([
      assetUpload.create(assetRequest),
      // sendTicketCreatedEmail(requester, ticketId),
    ]);

    loggerObj.writeLogInfo("createTicket", "Request created successfully");

    return res.status(201).json({ message: "Request created successfully" });
  } catch (error) {
    loggerObj.writeLogError(
      "createTicket",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};


exports.getAssetList = async (req, res, next) => {
  try {
    let { zoneId } = req.query;

    const obj = await sequelizeDb.query(
      `SELECT DISTINCT IpAddress AS Asset FROM ${assetMaster} WHERE ZoneId = :zoneId`,
      {
        replacements: { zoneId: parseInt(zoneId) },
        type: QueryTypes.SELECT,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Total Asset List",
      payload: obj || [],
      payloadCount: obj?.length || 0,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getAssetList",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getVulnerabilityList = async (req, res, next) => {
  let { IpAddress, zoneId, scannerId } = req.query;

  try {
    let colName = await colNameByScannerId(scannerId);

    let query = `
      SELECT DISTINCT sr.Name AS vulnerability 
      FROM ${aliases.scannerResult} sr
      INNER JOIN ${aliases.assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
      WHERE am.IpAddress = :IpAddress 
      AND am.ZoneId = :zoneId 
      AND sr.ScannerId = :scannerId
    `;

    const obj = await sequelizeDb.query(query, {
      replacements: {
        IpAddress: IpAddress.trim(),
        zoneId: parseInt(zoneId),
        scannerId: parseInt(scannerId),
      },
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: true,
      message: "Total Vulnerability List",
      payload: obj || [],
      payloadCount: obj?.length || 0,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getVulnerabilityList",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getPriorityList = async (req, res, next) => {
  try {
    let obj = [
      {
        Priority: "Critical",
      },
      {
        Priority: "High",
      },
      {
        Priority: "Medium",
      },
      {
        Priority: "Low",
      }
    ];

    return res.status(200).json({
      success: "True",
      message: "Priority List",
      payload: obj,
      payloadCount: 3,
    });
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message != undefined ? error.message : "";
    let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    let errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "getPriorityList",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getDepartmentList = async (req, res, next) => {
  try {
    let query = `select Id, DepartmentName from ${workflowDepartmentDetails}`;

    const obj = await sequelizeDb.query(`${query}`, {
      type: QueryTypes.SELECT,
    });

    if (obj) {
      return res.status(200).json({
        success: "True",
        message: "Department List",
        payload: obj,
        payloadCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "Department List",
        payload: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message != undefined ? error.message : "";
    let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    let errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "getDepartmentList",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getTechnicianByDeptId = async (req, res, next) => {
  try {
    let deptId = req.params.id;

    let query = `SELECT Name, EmailId AS TechnicianEmail 
                 FROM ${workflowTechnician} 
                 WHERE DeptId = :deptId
                 AND IsActive = 1`;

    const obj = await sequelizeDb.query(query, {
      replacements: { deptId },
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: true,
      message: "Technician List By Department Id",
      payload: obj || [],
      payloadCount: obj?.length || 0,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getTechnicianByDeptId",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getIncidentList = async (req, res, next) => {
  try {
    let { zoneId, scannerId, pageNumber, pageSize, userId } = req.query;
    let id = req.params.id;

    let paginationData = await paginationFunc(pageNumber, pageSize);

    let where = `WHERE StatusId = 1 AND RequestType = 'Incident' AND am.ZoneId = :zoneId AND ad.ScannerId = :scannerId`;
    let replacements = { zoneId, scannerId };

    if (id) {
      where += ` AND wtd.Id = :id`;
      replacements.id = id;
    }

    if (userId) {
      where += ` AND u.Id = :userId `;
      replacements.userId = userId;
    }

    let query = `SELECT COUNT(1) OVER() AS TotalCount, wtd.Id, ad.TicketId, am.IpAddress, ad.vulnerability, ad.CpmAssetId, 
                        Subject, Description, Priority, DepartmentId, DepartmentName, RequesterEmailId, 
                        TechnicianEmailId, RequestType, Resolution, Comment, 
                        DATE_FORMAT(DueDate, '%Y-%m-%d') AS DueDate, wtd.CreatedDate 
                 FROM ${workflowTicketDetails} wtd
                 INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId 
                 INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
                 INNER JOIN ${user} u ON u.EmailId = wtd.RequesterEmailId
                 INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
                 ${where} 
                 ORDER BY wtd.CreatedDate DESC 
                 LIMIT :limit OFFSET :offset`;

    replacements.limit = paginationData.limit;
    replacements.offset = paginationData.offset;

    const obj = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const netCount = obj.length > 0 ? obj[0].TotalCount : 0;

    return res.status(200).json({
      success: true,
      message: "All Incident List",
      payload: obj || [],
      payloadCount: obj?.length || 0,
      netCount: netCount,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getIncidentList",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.incidentApprove = async (req, res, next) => {
  const assetUpload = assetDetails;
  const ticketUpload = ticketDetails;
  try {
    let { zoneId, scannerId } = req.query;
    let { request } = req.body;

    let incidentId = request.incidentId || "";
    let subject = request.subject || "";
    let description = request.description || "";
    let priority = request.priority ? request.priority.name : "Normal";
    let requester = request.requester ? request.requester.email_id : "";
    let department = request.group ? request.group.id : "";
    let technician = request.technician ? request.technician.email_id : "";
    let resolution = request.resolution || "";
    let comment = request.comment || "";
    let asset = request.asset ? request.asset.name : "";
    let statusId = 1;

    if (
      !incidentId ||
      !subject ||
      !description ||
      !requester ||
      !department ||
      !technician ||
      !asset
    ) {
      return res.status(422).json({
        message: "Validation error.",
        errors: {
          message:
            "The fields id, subject, description, requester, group, technician, asset are mandatory",
        },
      });
    }

    // Check if the requester's email is valid
    let query = `SELECT Id FROM ${cspUser} WHERE EmailId = :requester Where IsActive=1`;
    const emailObj = await sequelizeDb.query(query, {
      replacements: { requester },
      type: QueryTypes.SELECT,
    });

    if (!(emailObj && Array.isArray(emailObj) && emailObj.length > 0)) {
      return res.status(422).json({
        message: "Validation error.",
        errors: {
          message: "Not a valid requester email id",
        },
      });
    }

    let query2 = `SELECT wtd.Id FROM ${workflowTicketDetails} wtd 
                  INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id 
                  INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId 
                  WHERE StatusId = 1 
                  AND RequestType = 'Incident' 
                  AND am.ZoneId = :zoneId 
                  AND ad.ScannerId = :scannerId 
                  AND wtd.Id = :incidentId`;

    const obj2 = await sequelizeDb.query(query2, {
      replacements: { zoneId, scannerId, incidentId },
      type: QueryTypes.SELECT,
    });

    if (!(obj2 && Array.isArray(obj2) && obj2.length > 0)) {
      return res.status(422).json({
        message: "Validation error.",
        errors: {
          message: `Not a valid incident request for zone ${zoneId} and scanner ${scannerId}`,
        },
      });
    }
    let dueDate = null;
    let currentDate = new Date();

    if (priority === "Critical") {
      dueDate = new Date(currentDate.getTime() + 24 * 60 * 60 * 1000);
    } else if (priority === "High") {
      dueDate = new Date(currentDate.getTime() + 2 * 24 * 60 * 60 * 1000);
    } else if (priority === "Medium") {
      dueDate = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000);
    } else if (priority === "Low") {
      dueDate = new Date(currentDate.getTime() + 15 * 24 * 60 * 60 * 1000);
    }

    let ticketRequest = {
      Subject: subject,
      Description: description,
      StatusId: statusId,
      DepartmentId: department,
      Priority: priority,
      RequesterEmailId: requester,
      TechnicianEmailId: technician,
      Resolution: resolution,
      Comment: comment,
      DueDate: dueDate,
      RequestType: "Ticket",
      UpdatedDate: new Date(),
    };

    // Sequelize update query
    const Obj = await ticketUpload.update(ticketRequest, {
      where: { Id: incidentId },
    });

    if (Obj) {
      loggerObj.writeLogInfo(
        "incidentApprove",
        "Incident approved successfully"
      );

      let query3 = `SELECT Name FROM ${workflowTechnician} WHERE EmailId = :technician`;
      const technicianObj = await sequelizeDb.query(query3, {
        replacements: { technician },
        type: QueryTypes.SELECT,
      });

      let t_name = technicianObj?.[0]?.Name || "Technician";

      // notifyTechnician(technician, t_name, incidentId);
      return res.status(201).json({
        message: "Incident approved successfully",
      });
    } else {
      loggerObj.writeLogInfo("incidentApprove", "Some error occurred");
      return res.status(500).json({ message: "Some error occurred." });
    }
  } catch (error) {
    loggerObj.writeLogError(
      "incidentApprove",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getTicketList = async (req, res, next) => {
  try {
    let { zoneId, scannerId, statusName, pageNumber, pageSize, userId,technician } = req.query;

    let paginationData = await paginationFunc(pageNumber, pageSize);

    const CLOSED_STATUS = 5;
    const REJECTED_STATUS = 7;

    let where = `WHERE wtd.RequestType='Ticket' AND ad.ScannerId = :scannerId AND am.ZoneId = :zoneId`;
    let replacements = {
      scannerId,
      zoneId,
      limit: paginationData.limit,
      offset: paginationData.offset,
      userId: userId,
      technician
    };

    if (technician){
        where += ` AND wtd.TechnicianEmailId = :technician` 
        replacements.technician = technician;
    }

    if (statusName && statusName.trim() !== "") {
      where += ` AND sm.Name = :statusName`;
      replacements.statusName = statusName;
    }
    if (userId) {
      where += ` AND u.Id = :userId `;
      replacements.userId = userId;
    }

    let query = `
      SELECT COUNT(1) OVER() AS TotalCount,
             wtd.Id,
             ad.TicketId,
             am.IpAddress,
             ad.vulnerability,
             ad.CpmAssetId,
             wtd.Subject, 
             wtd.Description, 
             wtd.Priority, 
             wtd.DepartmentId, 
             wd.DepartmentName, 
             wtd.StatusId, 
             sm.Name AS StatusName, 
             wtd.TechnicianEmailId, 
             wtd.RequestType, 
             wtd.RequesterEmailId,
             wtd.Resolution, 
             wtd.Comment, 
             wtd.Remarks, 
             DATE_FORMAT(wtd.DueDate, '%Y-%m-%d') AS DueDate, 
             wtd.CreatedDate,
             CASE 
               WHEN wtd.Evidence IS NOT NULL THEN 1 
               ELSE 0 
             END AS HasEvidence,
             CASE 
               WHEN wtd.PreviousAdminStatusId = ${REJECTED_STATUS} THEN 'Rejected'
               WHEN wtd.PreviousAdminStatusId = ${CLOSED_STATUS} THEN 'Closed'
               WHEN sm.Name IN ('Resolved','UnResolved') THEN 'Pending'
               ELSE NULL
             END AS AdminStatus,
             wtd.DueDate , 
             wtd.TimeToResolve
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
      INNER JOIN ${user} u ON u.EmailId = wtd.RequesterEmailId
      INNER JOIN ${workflowStatusMaster} sm ON sm.Id = wtd.StatusId 
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId 
      ${where}
      ORDER BY wtd.CreatedDate DESC 
      LIMIT :limit OFFSET :offset`;

    const obj = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const payload = obj.map(row => {
      let latestComment = null;

      if (row.Remarks && Array.isArray(row.Remarks)) {
        const validRemarks = row.Remarks.filter(remark => remark.comment && remark.comment.trim() !== "");
        
        if (validRemarks.length > 0) {
          latestComment = validRemarks.reduce((latest, current) => {
            return new Date(current.timeStamp) > new Date(latest.timeStamp) ? current : latest;
          }, { comment: null, role: null, timeStamp: null });
        }
      }

      return {
        ...row,
        EvidenceUrl: row.HasEvidence
          ? `/api/tickets/evidence/${row.Id}`
          : null,
        latestComment: latestComment 
      };
    });

    return res.status(200).json({
      success: "True",
      message: "All Ticket List",
      payload,
      payloadCount: payload.length,
      netCount: payload.length > 0 ? obj[0].TotalCount : 0,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getTicketList",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};



exports.getOpenTicketCountByDepartments = async (req, res, next) => {
  let { zoneId, scannerId , userId} = req.query;

  try {
    let replacements = { zoneId, scannerId };
    let whereCondition =  ``
    
    if (userId) {
      whereCondition += ` AND u.Id = :userId `;
      replacements.userId = userId;
    } 
    let query = `
      SELECT 
        wd.Id AS DepartmentId,
        wd.DepartmentName,
        COUNT(DISTINCT IF(
          wtd.Id IS NOT NULL
          AND wtd.RequestType = 'Ticket'
          AND wtd.StatusId = 1
          AND am.ZoneId = :zoneId
          AND sr.ScannerId = :scannerId,
        wtd.Id, NULL)) AS Count
      FROM ${workflowDepartmentDetails} wd
      LEFT JOIN ${workflowTicketDetails} wtd ON wtd.DepartmentId = wd.Id
      LEFT JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      LEFT JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      LEFT JOIN ${scannerResult} sr ON sr.CpmAssetId = ad.CpmAssetId
      WHERE wd.IsActive = 1 ${whereCondition} 
      GROUP BY wd.Id, wd.DepartmentName
      ORDER BY wd.Id ASC;
    `;

    const result = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: "True",
      message: "All Open Tickets Count Department Wise",
      payload: result,
      payloadCount: result.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getOpenTicketCountByDepartments",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};


exports.getOpenTicketDetailsByDepartmentId = async (req, res, next) => {
  let departmentId = req.params.id;
  try {
    let { zoneId, scannerId, pageNumber, pageSize } = req.query;
    let paginationData = await paginationFunc(pageNumber, pageSize);

    let replacements = {
      zoneId,
      scannerId,
      departmentId,
      limit: paginationData.limit,
      offset: paginationData.offset,
    };

    let where = `WHERE wtd.RequestType = "Ticket" AND wtd.StatusId = 1 
                 AND am.ZoneId = :zoneId AND ad.ScannerId = :scannerId`;

    if (departmentId) {
      where += ` AND wtd.DepartmentId = :departmentId`;
    }

    let query = `
      SELECT COUNT(1) OVER() AS TotalCount, wtd.Id, ad.TicketId, am.IpAddress,
             ad.vulnerability, ad.CpmAssetId, wtd.Subject, wtd.Description, 
             wtd.Priority, wtd.DepartmentId, wd.DepartmentName, 
             wtd.StatusId, sm.Name AS StatusName, 
             wtd.TechnicianEmailId, wtd.RequestType, 
             wtd.RequesterEmailId, wtd.Resolution, 
             wtd.Comment, DATE_FORMAT(wtd.DueDate, '%Y-%m-%d') AS DueDate, 
             wtd.CreatedDate
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
      INNER JOIN ${workflowStatusMaster} sm ON sm.Id = wtd.StatusId 
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      ${where}  
      ORDER BY wtd.CreatedDate DESC 
      LIMIT :limit OFFSET :offset`;

    const obj = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: "True",
      message: "Open Tickets Details",
      payload: obj,
      payloadCount: obj.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getOpenTicketDetailsByDepartmentId",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getOpenTicketCountByPriority = async (req, res, next) => {
  try {
    let { zoneId, scannerId ,userId,technician} = req.query;
    let whereCondition = ``;
    let replacements = { zoneId, scannerId };
      
    if (userId) {
      whereCondition += ` AND u.Id = :userId `;
      replacements.userId = userId;
    } 
    if (technician){
        whereCondition += ` AND  wtd.TechnicianEmailId = :technician` 
        replacements.technician = technician;
    }

    let query = `
      SELECT Priority, COUNT(wtd.Id) AS Count
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE am.ZoneId = :zoneId 
        AND ad.ScannerId = :scannerId
        AND wtd.RequestType = "Ticket"
        AND wtd.StatusId = 1
        ${whereCondition}
      GROUP BY Priority`;

    const obj = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    let arr = [
      { Priority: "Medium", Count: 0 },
      { Priority: "High", Count: 0 },
      { Priority: "Low", Count: 0 },
      { Priority: "Normal", Count: 0 },
    ];

    if (obj && Array.isArray(obj) && obj.length > 0) {
      obj.forEach((result) => {
        let existingPriority = arr.find(
          (item) => item.Priority === result.Priority
        );
        if (existingPriority) {
          existingPriority.Count = result.Count;
        }
      });
    }

    return res.status(200).json({
      success: "True",
      message: "All Open Tickets Count Priority Wise",
      payload: arr,
      payloadCount: arr.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getOpenTicketCountByPriority",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getAvgResolvedDayTicketByPriority = async (req, res, next) => {
  try {
    let { zoneId, scannerId  , userId} = req.query;
    let replacements = { zoneId, scannerId };

    let whereCondition = ``;

    if (userId) {
          whereCondition += ` AND u.Id = :userId `;
          replacements.userId = userId;
        } 


    let query = `SELECT 
                wtd.Priority, 
                COUNT(wtd.Id) as Count, 
                ROUND(AVG(DATEDIFF(
                    wtd.TimetoResolve, 
                    wtd.CreatedDate
                ))) as AvgDaysToResolve
            FROM ${workflowTicketDetails} wtd
            inner join ${workflowAssetDetails} ad on ad.TicketId=wtd.Id
            INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
            inner join ${assetMaster} am on am.CpmAssetId=ad.CpmAssetId
            WHERE am.ZoneId= :zoneId and ad.ScannerId= :scannerId and RequestType = "Ticket" AND TimetoResolve IS NOT NULL 
            ${whereCondition}
            GROUP BY Priority`;

    const obj = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: "True",
        message: "Open Tickets Count and Average Resolution Time by Priority",
        payload: obj,
        payloadCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No Resolved Tickets Found by Priority",
        payload: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message != undefined ? error.message : "";
    let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    let errorStack = error.stack != undefined ? error.stack : "";

    // Write error in log file
    loggerObj.writeLogError(
      "getAvgResolvedDayTicketByPriority",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getOpenTicketDetailByPriority = async (req, res, next) => {
  try {
    let { zoneId, scannerId ,userId,technician} = req.query;
    let { name: priorityName } = req.params;
    let { pageNumber, pageSize } = req.query;

    let paginationData = await paginationFunc(pageNumber, pageSize);
    let replacements = { zoneId, scannerId, priorityName ,technician};

    let where = `WHERE wtd.RequestType = "Ticket" 
                 AND wtd.StatusId = 1 
                 AND ad.ScannerId = :scannerId 
                 AND am.ZoneId = :zoneId`;

    if (priorityName) {
      where += ` AND wtd.Priority = :priorityName`;
    }
    if (userId) {
      where += ` AND u.Id = :userId `;
      replacements.userId = userId;
    } 

    if (technician){
        where += ` AND wtd.TechnicianEmailId = :technician` 
        replacements.technician = technician;
    }

    let query = `
      SELECT COUNT(1) OVER() AS TotalCount,
             wtd.Id, 
             ad.TicketId,
             am.IpAddress,
             ad.CpmAssetId,
             wtd.Subject, 
             wtd.Description, 
             wtd.Priority, 
             wtd.DepartmentId, 
             wd.DepartmentName, 
             wtd.StatusId, 
             sm.Name AS StatusName, 
             wtd.TechnicianEmailId, 
             wtd.RequestType,
             wtd.RequesterEmailId, 
             wtd.Resolution, 
             wtd.Comment, 
             DATE_FORMAT(wtd.DueDate, '%Y-%m-%d') AS DueDate, 
             wtd.CreatedDate 
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
      INNER JOIN ${workflowStatusMaster} sm ON sm.Id = wtd.StatusId 
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      ${where}  
      ORDER BY wtd.CreatedDate DESC 
      LIMIT :limit OFFSET :offset`;

    replacements.limit = paginationData.limit;
    replacements.offset = paginationData.offset;

    const obj = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: "True",
      message: "All Open Tickets Details Priority Wise",
      payload: obj,
      payloadCount: obj.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getOpenTicketDetailByPriority",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getDueTodayTicketCount = async (req, res, next) => {
  try {
    let { zoneId, scannerId ,userId,technician} = req.query;
    let whereCondition = ``;

    let replacements = {
      zoneId,
      scannerId,
      technician,
      userId
    };
    if (userId) {
          whereCondition += ` AND u.Id = :userId `;
          replacements.userId = userId;
        } 
    if (technician){
        whereCondition += ` AND wtd.TechnicianEmailId = :technician` 
        replacements.technician = technician;
    }

    let todayStartDate = moment().format("YYYY-MM-DD 00:00:00");
    let todayEndDate = moment().format("YYYY-MM-DD 23:59:59");

    let query = `
      SELECT COUNT(wtd.Id) AS Count 
      FROM ${workflowTicketDetails} wtd 
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id 
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId 
      WHERE wtd.DueDate BETWEEN :todayStartDate AND :todayEndDate 
      AND wtd.StatusId = 1 
      AND wtd.RequestType = "Ticket"
      AND am.ZoneId = :zoneId 
      AND ad.ScannerId = :scannerId
      ${whereCondition}`;

    const obj = await sequelizeDb.query(query, {
      replacements: { zoneId, scannerId, todayStartDate, todayEndDate , technician},
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: "True",
      message: "All Due Ticket Count",
      payload: obj,
      payloadCount: obj.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getDueTodayTicketCount",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getDueTodayTicketDetails = async (req, res, next) => {
  try {
    let { zoneId, scannerId, pageNumber, pageSize ,userId,technician} = req.query;
    let paginationData = await paginationFunc(pageNumber, pageSize);
    let whereCondition = ``;

    let todayStartDate = moment().startOf("day").format("YYYY-MM-DD HH:mm:ss");
    let todayEndDate = moment().endOf("day").format("YYYY-MM-DD HH:mm:ss");
    let replacements = {
      zoneId,
      scannerId,
      todayStartDate,
      todayEndDate,
      limit: paginationData.limit,
      offset: paginationData.offset,
    };

    if (userId) {
          whereCondition += ` AND u.Id = :userId `;
          replacements.userId = userId;
        } 
    if (technician){
        whereCondition += ` AND wtd.TechnicianEmailId = :technician` 
        replacements.technician = technician;
    }

    

    let query = `
      SELECT COUNT(1) OVER() AS TotalCount, 
             wtd.Id, 
             ad.TicketId, 
             am.IpAddress,
             ad.vulnerability,
             ad.CpmAssetId, 
             wtd.Subject, 
             wtd.Description, 
             wtd.Priority, 
             wtd.DepartmentId, 
             wd.DepartmentName, 
             wtd.StatusId, 
             sm.Name AS StatusName, 
             wtd.TechnicianEmailId, 
             wtd.RequestType, 
             wtd.RequesterEmailId,
             wtd.Resolution, 
             wtd.Comment, 
             DATE_FORMAT(wtd.DueDate, '%Y-%m-%d') AS DueDate, 
             wtd.CreatedDate 
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
      INNER JOIN ${workflowStatusMaster} sm ON sm.Id = wtd.StatusId 
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE am.ZoneId = :zoneId 
        AND ad.ScannerId = :scannerId 
        AND wtd.RequestType = "Ticket" 
        AND wtd.StatusId = 1 
        AND wtd.DueDate BETWEEN :todayStartDate AND :todayEndDate
         ${whereCondition}
      ORDER BY wtd.CreatedDate DESC 
      LIMIT :limit OFFSET :offset`;

    const obj = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });
    if (obj && obj.length > 0){
    return res.status(200).json({
      success: "True",
      message: "All Due Ticket Details",
      payload: obj,
      payloadCount: obj.length,
      totalCount: obj[0].TotalCount
    });
  }
  else{
    return res.status(200).json({
      success: "True",
      message: "All Due Ticket Details",
      payload: 0,
      payloadCount: 0,
      totalCount: 0
    });
  }
  } catch (error) {
    loggerObj.writeLogError(
      "getDueTodayTicketDetails",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getAllStatus = async (req, res, next) => {
  try {
    let query = `SELECT Id AS StatusId, Name AS StatusName FROM ${workflowStatusMaster}`;

    const obj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: "True",
      message: "All Status",
      payload: obj || [],
      payloadCount: obj ? obj.length : 0,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getAllStatus",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getTicketByStatusCount = async (req, res, next) => {
  try {
    let { zoneId, scannerId,userId,technician } = req.query;
    let replacements = { zoneId, scannerId };

    let whereCondition = ``;

    if (userId) {
          whereCondition += ` AND u.Id = :userId `;
          replacements.userId = userId;
        } 
    if (technician){
        whereCondition += ` AND  wtd.TechnicianEmailId = :technician` 
        replacements.technician = technician;
    }

    let query = `
      SELECT 
        wtd.StatusId, 
        sm.Name AS StatusName, 
        COUNT(wtd.Id) AS Count 
      FROM ${workflowTicketDetails} wtd 
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${workflowStatusMaster} sm ON sm.Id = wtd.StatusId 
      WHERE am.ZoneId = :zoneId 
        AND ad.ScannerId = :scannerId 
        AND wtd.RequestType = "Ticket" 
        ${whereCondition}
      GROUP BY wtd.StatusId`;

    const obj = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    let arr = [
      { StatusId: 1, StatusName: "Open", Count: 0 },
      { StatusId: 3, StatusName: "Resolved", Count: 0 },
      { StatusId: 4, StatusName: "UnResolved", Count: 0 },
      { StatusId: 5, StatusName: "Closed", Count: 0 },
      { StatusId: 6, StatusName: "On Hold", Count: 0 },
    ];

    if (obj && Array.isArray(obj) && obj.length > 0) {
      obj.forEach((result) => {
        let match = arr.find((status) => status.StatusId === result.StatusId);
        if (match) {
          match.Count = result.Count;
        }
      });
    }

    return res.status(200).json({
      success: "True",
      message: "All Ticket Count By Status",
      payload: arr,
      payloadCount: arr.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getTicketByStatusCount",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getTicketByDateStatusCount = async (req, res, next) => {
  try {
    let { zoneId, scannerId , technician  } = req.query;
    replacements = { zoneId, scannerId , technician }
    const days = parseInt(req.query.days) || 5;
    const currentDate = new Date();
    const startDate = new Date();
    startDate.setDate(currentDate.getDate() - days);
    let whereCondition = '';
    if (technician){
        whereCondition += ` AND  wtd.TechnicianEmailId = :technician` 
        replacements.technician = technician;
    }
    const formattedStartDate = startDate.toISOString().slice(0, 10);
    const formattedEndDate = currentDate.toISOString().slice(0, 10);

    let query = `
      SELECT 
          DATE_FORMAT(wtd.CreatedDate, '%Y-%m-%d') AS CreatedDate, 
          sm.Name AS StatusName, 
          COUNT(wtd.Id) AS Count 
      FROM ${workflowTicketDetails} wtd 
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      INNER JOIN ${workflowStatusMaster} sm ON sm.Id = wtd.StatusId 
      WHERE wtd.RequestType = "Ticket" 
      AND am.ZoneId = :zoneId 
      AND ad.ScannerId = :scannerId
      AND sm.Name IN ("Open", "Closed")
      AND DATE(wtd.CreatedDate) BETWEEN :startDate AND :endDate
      ${whereCondition}
      GROUP BY CreatedDate, StatusName
      ORDER BY CreatedDate DESC
    `;

    const obj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: {
        zoneId,
        scannerId,
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        technician
      },
    });

    return res.status(200).json({
      success: "True",
      message: `Ticket By Status for the last ${days} days`,
      payload: obj,
      payloadCount: obj.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getTicketByDateStatusCount",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.myTickets = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let { technician_email: email, id: ticketId } = req.params;
    let { pageNumber, pageSize } = req.query;

    if (!email) {
      return res.status(422).json({
        message: "Validation error.",
        errors: { message: "Email ID is required." },
      });
    }

    let paginationData = await paginationFunc(pageNumber, pageSize);
    let replacements = { email, zoneId, scannerId };

    let where = `WHERE wtd.TechnicianEmailId = :email 
                 AND wtd.RequestType = "Ticket" 
                 AND am.ZoneId = :zoneId 
                 AND ad.ScannerId = :scannerId`;

    if (ticketId) {
      where += ` AND wtd.Id = :ticketId`;
      replacements.ticketId = ticketId;
    }

    let query = `
      SELECT COUNT(1) OVER() AS TotalCount, 
             wtd.Id, 
             ad.CpmAssetId,
             wtd.Subject, 
             wtd.Description, 
             wtd.Priority, 
             wtd.DepartmentId, 
             wd.DepartmentName, 
             wtd.StatusId, 
             sm.Name AS StatusName, 
             wtd.TechnicianEmailId, 
             wtd.RequestType,
             wtd.RequesterEmailId,
             wtd.Resolution, 
             wtd.Comment, 
             DATE_FORMAT(wtd.DueDate, '%Y-%m-%d') AS DueDate,
             wtd.CreatedDate
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
      INNER JOIN ${workflowStatusMaster} sm ON sm.Id = wtd.StatusId
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id 
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      ${where}
      ORDER BY wtd.CreatedDate DESC 
      LIMIT :limit OFFSET :offset`;

    replacements.limit = paginationData.limit;
    replacements.offset = paginationData.offset;

    const obj = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: "True",
      message: "My Ticket List",
      payload: obj,
      payloadCount: obj.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "myTickets",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.bulkTicketCreation = async (req, res, next) => {
  const assetUpload = assetDetails;
  const ticketUpload = ticketDetails;

  try {
    let { zoneId, scannerId } = req.query;
    let { request } = req.body;

    if (
      !request ||
      !request.asset ||
      !Array.isArray(request.asset) ||
      request.asset.length === 0
    ) {
      return res.status(422).json({
        message: "Validation error.",
        errors: {
          message:
            "The fields requester, group, technician, and asset are mandatory",
        },
      });
    }

    let priority = request.priority?.name || "Medium";
    let requester = request.requester?.email_id;
    let department = request.group?.id;
    let technician = request.technician?.email_id;
    let description = request.description || "Bulk Ticket Creation";
    let departmentName = request.group?.name || "";
    let statusId = 1;

    if (!requester || !department || !technician) {
      return res.status(422).json({
        message: "Validation error.",
        errors: {
          message: "Requester, group, and technician are mandatory fields.",
        },
      });
    }

    const emailObj = await sequelizeDb.query(
      `SELECT * FROM ${cspUser} WHERE EmailId = :requester`,
      {
        type: QueryTypes.SELECT,
        replacements: { requester },
      }
    );

    if (!emailObj.length) {
      return res.status(422).json({
        message: "Validation error.",
        errors: { message: "Not a valid requester email ID." },
      });
    }

    const transaction = await sequelizeDb.transaction();

    try {
      const tasks = request.asset.map((assetData, index) => {
        return (async () => {
          let asset = assetData.IpAddress;
          let vulnerability = assetData.vulnerability;

          if (!asset || !vulnerability) {
            throw new Error(
              `The fields IpAddress and vulnerability are mandatory for asset at index ${index}.`
            );
          }
          const subject =
          request.subject ||
          `${asset} - ${vulnerability}`;

          const ticketObj = await ticketUpload.create(
            {
              Subject: subject,
              Description: description,
              StatusId: statusId,
              DepartmentId: department,
              Priority: priority,
              // RequestType: "Ticket",
              RequesterEmailId: requester,
              TechnicianEmailId: technician,
              vulnerability: vulnerability,
              CreatedDate: new Date(),
              UpdatedDate: new Date(),
            },
            { transaction }
          );

          let ticketId = ticketObj.Id;

          const assetObj = await sequelizeDb.query(
            `SELECT am.CpmAssetId, vs.VulDiscoveryScore, vs.VulScore, 
                    vs.CytwinRiskScore, en.EnvScore
             FROM ${assetMaster} am
             INNER JOIN ${scannerResult} sr ON sr.CpmAssetId = am.CpmAssetId
             INNER JOIN ${aliases.crvmEnvScore} en ON en.CPmAssetId = am.CpmAssetId
             INNER JOIN ${aliases.crvmVulScore} vs ON vs.CPmAssetId = sr.CpmAssetId
             WHERE am.IpAddress = :asset AND ZoneId = :zoneId
             GROUP BY CONCAT(sr.CveId,",",am.IpAddress)`,
            {
              type: QueryTypes.SELECT,
              replacements: { asset, zoneId },
              transaction,
            }
          );

          if (assetObj.length > 0) {
            const a = assetObj[0];

            await Promise.all([
              assetUpload.create(
                {
                  TicketId: ticketId,
                  ScannerId: scannerId,
                  vulnerability: vulnerability,
                  CpmAssetId: a.CpmAssetId,
                  CytwinScore: a.CytwinRiskScore,
                  EnvScore: a.EnvScore,
                  VulDiscoveryScore: a.VulDiscoveryScore,
                },
                { transaction }
              ),
              // sendTicketCreatedEmail(requester, ticketId),
            ]);
          }
        })();
      });

      await Promise.all(tasks);

      await transaction.commit();

      loggerObj.writeLogInfo(
        "bulkTicketCreation",
        "Bulk request created successfully"
      );

      return res
        .status(201)
        .json({ message: "Bulk request created successfully" });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    console.log(error)
    loggerObj.writeLogError(
      "bulkTicketCreation",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};


exports.technicianOpenTickets = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let pageNumber = req.query.pageNumber,
        pageSize = req.query.pageSize;
    let paginationData = await paginationFunc(pageNumber, pageSize);

    let email = req.params.technician_email;
    if (!email) {
      return res.status(422).json({
        message: "Validation error.",
        errors: {
          message: "Technician email is required.",
        },
      });
    }

    let ticketId = req.params.id || null;

    let where = `WHERE wtd.TechnicianEmailId = :email 
                 AND wtd.RequestType = "Ticket" 
                 AND wtd.StatusId = 1 
                 AND am.ZoneId = :zoneId 
                 AND ad.ScannerId = :scannerId`;

    if (ticketId) {
      where += ` AND wtd.Id = :ticketId`;
    }

    let query = `
      SELECT 
          COUNT(1) OVER() AS TotalCount, 
          wtd.Id,
          ad.CpmAssetId, 
          wtd.Subject, 
          wtd.Description,
          wtd.Priority, 
          wtd.DepartmentId, 
          wd.DepartmentName,
          wtd.StatusId, 
          sm.Name AS StatusName,
          wtd.PreviousAdminStatusId,
          psm.Name AS PreviousAdminStatusName,
          wtd.AdminRemarks,
          wtd.TechnicianEmailId, 
          wtd.RequestType,
          wtd.RequesterEmailId, 
          wtd.Resolution,
          wtd.Comment,
          wtd.Remarks,
          DATE_FORMAT(wtd.DueDate, '%Y-%m-%d') AS DueDate,
          wtd.CreatedDate
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
      INNER JOIN ${workflowStatusMaster} sm ON sm.Id = wtd.StatusId
      LEFT JOIN ${workflowStatusMaster} psm ON psm.Id = wtd.PreviousAdminStatusId
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id 
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      ${where}
      ORDER BY wtd.CreatedDate DESC 
      LIMIT :limit OFFSET :offset`;

    const obj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: {
        email,
        zoneId,
        scannerId,
        ticketId,
        limit: paginationData.limit,
        offset: paginationData.offset,
      },
    });

    const payload = obj.map(row => {
      let latestComment = null;

      if (row.Remarks && Array.isArray(row.Remarks)) {
        const validRemarks = row.Remarks.filter(remark => remark.comment && remark.comment.trim() !== "");
        
        if (validRemarks.length > 0) {
          latestComment = validRemarks.reduce((latest, current) => {
            return new Date(current.timeStamp) > new Date(latest.timeStamp) ? current : latest;
          }, { comment: null, role: null, timeStamp: null });
        }
      }


      return {
        ...row,
        EvidenceUrl: row.HasEvidence
          ? `/api/tickets/evidence/${row.Id}`
          : null,
        latestComment: latestComment 
      };
    });

    return res.status(200).json({
      success: "True",
      message: "Technician Open Ticket List",
      payload,
      payloadCount: payload.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "technicianOpenTickets",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};


exports.updateTicketStatus = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let { ticketId, technicianEmailId, statusId, resolution, comment } =
      req.body;

    let query = `
      SELECT wtd.Id, wtd.DueDate 
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id 
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE am.ZoneId = :zoneId 
      AND ad.ScannerId = :scannerId 
      AND wtd.TechnicianEmailId = :technicianEmailId 
      AND wtd.Id = :ticketId`;

    const ticketObj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: { zoneId, scannerId, technicianEmailId, ticketId },
    });

    if (!ticketObj || ticketObj.length === 0) {
      return res.status(422).json({
        message: "Validation error.",
        errors: { message: "Invalid ticket details provided." },
      });
    }

    let ticketRequest = {
      StatusId: statusId,
      Resolution: resolution || null,
      Comment: comment || null,
      UpdatedDate: new Date(),
    };

    if (statusId === 5) {
      const updatedDate = new Date();
      const dueDate = new Date(ticketObj[0].DueDate);
      const timeDifferenceInMinutes = Math.floor(
        (updatedDate - dueDate) / (1000 * 60)
      );

      ticketRequest.TimetoResolve = timeDifferenceInMinutes;
    }

    const Obj = await ticketDetails.update(ticketRequest, {
      where: { Id: { [Op.eq]: ticketId } },
    });

    if (Obj[0] > 0) {
      loggerObj.writeLogInfo(
        "updateTicketStatus",
        "Status updated successfully"
      );
      return res.status(200).json({ message: "Ticket updated successfully." });
    } else {
      return res
        .status(500)
        .json({ message: "Failed to update ticket status." });
    }
  } catch (error) {
    console.error("Error:", error.message || error);
    loggerObj.writeLogError(
      "updateTicketStatus",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res
      .status(500)
      .json({ error: error.message || "Internal Server Error" });
  }
};

// exports.getIncidentList = async (req, res, next) => {
//     try {
//         let pageNumber = req.query.pageNumber, pageSize = req.query.pageSize;
//         let paginationData = await paginationFunc(pageNumber, pageSize);
//         let where = "where wtd.RequestType='Incident' and wtd.StatusId=1";

//         let query = `select count(1) over() as TotalCount,wtd.Id,
//                         ad.Asset,
//                         wtd.Subject,
//                         wtd.Description,
//                         wtd.Priority,
//                         wtd.DepartmentId,
//                         wd.DepartmentName,
//                         wtd.StatusId,
//                         sm.Name as StatusName,
//                         wtd.TechnicianEmailId,
//                         wtd.RequestType,
//                         wtd.RequesterEmailId,
//                         wtd.Resolution,
//                         wtd.Comment,
//                         date_format(wtd.DueDate, '%Y-%m-%d') as DueDate,
//                         wtd.CreatedDate
//                         from ${workflowTicketDetails} wtd
//                         inner join ${workflowDepartmentDetails} wd on wd.Id = wtd.DepartmentId
//                         inner join ${workflowTickerStatusMaster} sm on sm.Id = wtd.StatusId
//                         inner join ${workflowAssetDetails} ad on ad.TicketId = wtd.Id
//                         ${where} order by wtd.CreatedDate desc LIMIT ${paginationData.limit} OFFSET ${paginationData.offset}`;
//         const obj = await sequelizeDb.query(`${query}`, { type: QueryTypes.SELECT });

//         if (obj) {
//             return res.status(200).json({
//                 success: "True",
//                 message: "All Incident List",
//                 payload: obj,
//                 payloadCount: obj.length
//             })
//         } else {
//             return res.status(200).json({
//                 success: "True",
//                 message: "All Incident List",
//                 payload: [],
//                 payloadCount: 0
//             })
//         }
//     } catch (error) {
//         //console.log("error is:" + error);
//         let errorMessage = error.message != undefined ? error.message : "";
//         let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
//         let errorStack = error.stack != undefined ? error.stack : "";

//         //write error in log file
//         loggerObj.writeLogError(
//             "getTicketList",
//             errorMessage,
//             errorStatusCode,
//             errorStack
//         );
//         return res.status(500).json({
//             error: error.message ? error.message : "",
//         });
//     }
// };

exports.getIncidentListCount = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let query = `
      SELECT COUNT(1) AS Count 
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE wtd.RequestType = 'Incident' 
      AND wtd.StatusId = 1 
      AND am.ZoneId = :zoneId 
      AND ad.ScannerId = :scannerId
    `;

    const obj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: { zoneId, scannerId },
    });

    return res.status(200).json({
      success: true,
      message: "Incident Count",
      payload: obj || [],
    });
  } catch (error) {
    console.error("Error:", error.message || error);
    loggerObj.writeLogError(
      "getIncidentListCount",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res
      .status(500)
      .json({ error: error.message || "Internal Server Error" });
  }
};

exports.getRequestList = async (req, res, next) => {
  try {
    let { zoneId, scannerId, requesterName, technician ,id } = req.query;
    let pageNumber = req.query.pageNumber,
      pageSize = req.query.pageSize;
    let paginationData = await paginationFunc(pageNumber, pageSize);
    let whereCondition = `WHERE am.ZoneId = :zoneId AND ad.ScannerId = :scannerId`;
    let replacements = { zoneId, scannerId };

    if (requesterName) {
      whereCondition += ` AND CONCAT(u.FirstName, ' ', u.LastName) = :requesterName`;
      replacements.requesterName = requesterName;
    }

    if (technician) {
      whereCondition += ` AND wt.Name = :technician`;
      replacements.technician = technician;
    }

    let query = `
      SELECT COUNT(1) OVER() AS totalCount, wtd.Id, ad.TicketId, wtd.Subject, wtd.Priority, 
             CONCAT(u.FirstName, ' ', u.LastName) AS requesterName, wtd.RequesterEmailId,
             wt.Name AS technician, wtd.TechnicianEmailId, wd.DepartmentName, wtd.DepartmentId,
             ws.Name AS status, wtd.StatusId, wtd.Remarks, wtd.dueDate, wtd.createdDate 
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${workflowTechnician} wt ON wtd.TechnicianEmailId = wt.EmailId 
      INNER JOIN ${workflowDepartmentDetails} wd ON wtd.DepartmentId = wd.Id
      INNER JOIN ${workflowStatusMaster} ws ON wtd.StatusId = ws.Id
      ${whereCondition}
      LIMIT :limit OFFSET :offset
    `;

    replacements.limit = paginationData.limit;
    replacements.offset = paginationData.offset;

    const obj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements,
    });

    return res.status(200).json({
      success: true,
      message: "Request List",
      payload: obj || [],
      payloadCount: obj.length || 0,
      totalCount: obj.length > 0 ? obj[0].totalCount : 0,
    });
  } catch (error) {
    console.error("Error:", error.message || error);
    loggerObj.writeLogError(
      "getRequestList",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res
      .status(500)
      .json({ error: error.message || "Internal Server Error" });
  }
};

exports.getRequestListById = async (req, res) => {
  try {
    const { zoneId, scannerId, id } = req.query;

    if (!id) {
      return res.status(422).json({
        message: "Validation error.",
        errors: { message: "Request ID is required." }
      });
    }

    const replacements = { zoneId, scannerId, id };

    const query = `
      SELECT
        wtd.Id AS TicketId,
        am.IpAddress,
        wtd.Subject,
        wtd.Description,
        wtd.Priority,
        wtd.RequesterEmailId,
        wtd.RequestType,
        wtd.Resolution,
        wtd.Comment,
        wtd.Remarks,
        wtd.DueDate,
        ad.vulnerability,
        CONCAT(u.FirstName, ' ', u.LastName) AS requesterName,
        wt.Name AS technician,
        wd.DepartmentName,
        ws.Name AS status,
        ir.AssetLocation,
        ir.AssetCriticality,
        ir.UserInteraction,
        ir.SystemType,
        ir.PrivilegesRequired,
        env.EnvScore AS AssetScore,
        vs.CytwinRiskScore AS AssetRisk,
        vs.VulScore AS VulnerabilityScore,
        vs.VulDiscoveryScore,

        (
          SELECT JSON_ARRAYAGG(
            JSON_OBJECT(
              'cveId', c.CveId,
              'severity', c.Severity,
              'description', c.description,
              'exploitAvailable', c.exploitAvailable,
              'datePublished', c.datePublished,
              'platform', c.platform,
              'exploitType', c.exploitType,
              'exploitCode', c.exploitCode,
              'port', c.port,
              'EPSSValue', c.EPSSValue,
              'EPSSPercentile', c.EPSSPercentile,
              'recommendation', c.Recommendation,
              'references', c.ReferenceUrl,
              'nvdUrl', c.NvdUrl
            )
          )
          FROM (
            SELECT
              sr.CveId,
              MAX(sr.Severity) AS Severity,
              MAX(sr.description) AS description,
              MAX(expd.datePublished) AS datePublished,
              MAX(expd.platform) AS platform,
              MAX(expd.exploitType) AS exploitType,
              HEX(expd.exploitProgramCode) AS exploitCode,
              MAX(expd.port) AS port,
              MAX(epssd.EPSSValue) AS EPSSValue,
              MAX(epssd.EPSSPercentile) AS EPSSPercentile,
              JSON_ARRAYAGG(cf.Recommendation) AS Recommendation,
              JSON_ARRAYAGG(cf.NvdUrl) AS NvdUrl,
              JSON_ARRAYAGG(cf.ReferenceUrl) AS ReferenceUrl,
              CASE 
                WHEN MAX(expd.code) IS NOT NULL THEN 'Yes'
                ELSE 'No'
              END AS exploitAvailable,
              CASE 
                WHEN MAX(rw.cveID) IS NOT NULL THEN 'Yes'
                ELSE 'No'
              END AS ransomware
            FROM ${scannerResult} sr
            LEFT JOIN ${exploitDbData} expd ON expd.cveID = sr.CveId
            LEFT JOIN ${epssDataFirstOrg} epssd ON epssd.cveID = sr.CveId
            LEFT JOIN ${ransomwareDataCisa} rw ON rw.cveID = sr.CveId
            LEFT JOIN ${cveDataNvd} nvd ON nvd.cveID = sr.CveId
            LEFT JOIN (
                    SELECT CveId, Description, Severity, Recommendation,NvdUrl, ReferenceUrl
                    FROM ${aliases.cveNvdRecommendation}
                  ) cf ON cf.CveId = sr.CveId
            WHERE sr.CpmAssetId = am.CpmAssetId
              AND sr.Name = ad.vulnerability
              AND sr.CveId IS NOT NULL
            GROUP BY sr.CveId
          ) c
        ) AS cveDetails

      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      INNER JOIN ${aliases.assetInherentRisk} ir ON ir.CpmAssetId = am.CpmAssetId
      INNER JOIN ${aliases.crvmEnvScore} env ON env.CpmAssetId = am.CpmAssetId
      INNER JOIN ${aliases.crvmVulScore} vs ON vs.CpmAssetId = am.CpmAssetId
      INNER JOIN ${cspUser} u ON u.EmailId = wtd.RequesterEmailId
      INNER JOIN ${workflowTechnician} wt ON wt.EmailId = wtd.TechnicianEmailId
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
      INNER JOIN ${workflowStatusMaster} ws ON ws.Id = wtd.StatusId
      WHERE
        wtd.Id = :id
        AND ad.ScannerId = :scannerId
        AND am.ZoneId = :zoneId
      LIMIT 1
    `;

    const result = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements
    });

    for (const row of result) {
      if (Array.isArray(row.cveDetails)) {
        for (const cve of row.cveDetails) {
          if (cve.exploitCode) {
            const bufferData = Buffer.from(cve.exploitCode, "hex");
            cve.exploitCode = bufferData.toString("utf-8");
          }
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: "Request List",
      payload: result,
      payloadCount: result.length,
      totalCount: result.length ? 1 : 0
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getRequestListById",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error"
    });
  }
};





exports.updateRequestDetails = async (req, res, next) => {
  try {
    let { id } = req.body;

    const existingRecord = await sequelizeDb.query(
      `SELECT wtd.Id, wtd.Subject, wtd.RequesterEmailId, wtd.TechnicianEmailId, 
              wtd.DepartmentId, wtd.StatusId, wtd.Priority, wtd.dueDate, wtd.createdDate 
       FROM ${workflowTicketDetails} wtd WHERE wtd.Id = :id`,
      {
        type: QueryTypes.SELECT,
        replacements: { id },
      }
    );

    if (!existingRecord || existingRecord.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Record not found.",
      });
    }

    const currentRecord = existingRecord[0];
    const {
      subject,
      Priority,
      RequesterEmailId,
      TechnicianEmailId,
      DepartmentId,
      StatusId,
      dueDate,
      createdDate,
    } = req.body;

    const updateFields = {
      Subject: subject || currentRecord.Subject,
      Priority: Priority || currentRecord.Priority,
      RequesterEmailId: RequesterEmailId || currentRecord.RequesterEmailId,
      TechnicianEmailId: TechnicianEmailId || currentRecord.TechnicianEmailId,
      DepartmentId: DepartmentId || currentRecord.DepartmentId,
      StatusId: StatusId || currentRecord.StatusId,
      dueDate: dueDate || currentRecord.dueDate,
      createdDate: createdDate || currentRecord.createdDate,
    };

    if (JSON.stringify(updateFields) === JSON.stringify(currentRecord)) {
      return res.status(200).json({
        success: true,
        message: "No changes detected. Record remains the same.",
      });
    }

    const updateQuery = `
      UPDATE ${workflowTicketDetails} 
      SET Subject = :Subject, 
          Priority = :Priority,
          RequesterEmailId = :RequesterEmailId, 
          TechnicianEmailId = :TechnicianEmailId, 
          DepartmentId = :DepartmentId, 
          StatusId = :StatusId, 
          dueDate = :dueDate, 
          createdDate = :createdDate 
      WHERE Id = :id
    `;

    await sequelizeDb.query(updateQuery, {
      type: QueryTypes.UPDATE,
      replacements: { ...updateFields, id },
    });

    return res.status(200).json({
      success: true,
      message: "Record updated successfully.",
    });
  } catch (error) {
    console.error("Error:", error);
    loggerObj.writeLogError(
      "updateRequestDetails",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.deleteRequestDetails = async (req, res, next) => {
  try {
    const { id } = req.query;

    const transaction = await sequelizeDb.transaction();

    try {
      const existingRecord = await sequelizeDb.query(
        `SELECT Id FROM ${workflowTicketDetails} WHERE Id = :id`,
        {
          type: QueryTypes.SELECT,
          replacements: { id },
          transaction,
        }
      );

      if (!existingRecord || existingRecord.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Record not found.",
        });
      }

      await sequelizeDb.query(
        `DELETE FROM ${workflowAssetDetails} WHERE TicketId = :id`,
        {
          type: QueryTypes.DELETE,
          replacements: { id },
          transaction,
        }
      );

      await sequelizeDb.query(
        `DELETE FROM ${workflowTicketDetails} WHERE Id = :id`,
        {
          type: QueryTypes.DELETE,
          replacements: { id },
          transaction,
        }
      );

      await transaction.commit();

      return res.status(200).json({
        success: true,
        message: "Record deleted successfully.",
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (error) {
    console.error("Error:", error);
    loggerObj.writeLogError(
      "deleteRequestDetails",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getTicketsByDays = async (req, res, next) => {
  try {
    let { zoneId, scannerId, days ,technician } = req.query;

    days = days && !isNaN(days) ? parseInt(days, 10) : 7;


    let whereCondition = `
      AND ad.ScannerId = :scannerId
      AND am.ZoneId = :zoneId
      AND Date(wtd.UpdatedDate) >= DATE_SUB(NOW(), INTERVAL :days DAY)
    `;
    let replacements = { zoneId, scannerId, days };
    if (technician){
        whereCondition += ` AND  wtd.TechnicianEmailId = :technician` 
        replacements.technician = technician;
    }

    const query = `
      SELECT 
        'Opened' AS category,
        COUNT(wtd.Id) AS ticketCount,
        Date(wtd.UpdatedDate) as date
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE wtd.StatusId = 1
      ${whereCondition}
      GROUP BY Date(wtd.UpdatedDate)
      
      UNION ALL
      
      SELECT 
        'Resolved' AS category,
        COUNT(wtd.Id) AS ticketCount,
        Date(wtd.UpdatedDate) as date
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE wtd.StatusId = 3
      ${whereCondition}
      GROUP BY Date(wtd.UpdatedDate)
      
      UNION ALL
      
      SELECT 
        'Overdue' AS category,
        COUNT(wtd.Id) AS ticketCount,
        Date(wtd.UpdatedDate) as date
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE wtd.DueDate IS NOT NULL
        AND ((wtd.TimetoResolve IS NULL AND NOW() > wtd.DueDate) OR wtd.TimetoResolve > wtd.DueDate)
      ${whereCondition}
      GROUP BY Date(wtd.UpdatedDate);
    `;

    const result = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: { zoneId, scannerId, days, technician },
    });

    if (result && result.length > 0) {
      return res.status(200).json({
        success: true,
        message: `Ticket counts for the last ${days} days.`,
        payload: {
          Opened: result.filter((r) => r.category === "Opened"),
          Resolved: result.filter((r) => r.category === "Resolved"),
          Overdue: result.filter((r) => r.category === "Overdue"),
        },
      });
    } else {
      return res.status(200).json({
        success: true,
        message: `No tickets found in the last ${days} days.`,
        payload: {
          Opened: [],
          Resolved: [],
          Overdue: [],
        },
      });
    }
  } catch (error) {
    console.error("Error:", error);
    loggerObj.writeLogError(
      "getTicketsByDays",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getTicketsByData = async (req, res, next) => {
  try {
    let { zoneId, scannerId, type } = req.query;

    let whereCondition = `AND ad.ScannerId = :scannerId AND am.ZoneId = :zoneId AND wtd.RequestType = "Ticket"`;
    let groupByColumn = "";
    let additionalWhere = "";

    if (type === "technician") {
      groupByColumn = "wtd.TechnicianEmailId";
    } else if (type === "priority") {
      groupByColumn = "wtd.Priority";
    } else if (type === "department") {
      groupByColumn = "wd.DepartmentName";
    }

    if (groupByColumn) {
      additionalWhere = `GROUP BY ${groupByColumn}`;
    }

    let query = `
      SELECT 
        ${groupByColumn} AS attribute,
        SUM(CASE WHEN wtd.StatusId = 1 THEN 1 ELSE 0 END) AS openTickets,
        SUM(CASE WHEN wtd.StatusId = 6 THEN 1 ELSE 0 END) AS onHoldTickets,
        SUM(CASE 
          WHEN wtd.DueDate IS NOT NULL
          AND ((wtd.TimetoResolve IS NULL AND NOW() > wtd.DueDate) OR wtd.TimetoResolve > wtd.DueDate)
          THEN 1 ELSE 0
        END) AS overdueTickets
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId AND wd.IsActive = 1
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId AND am.IsActive = 1
      WHERE wtd.IsActive = 1 ${whereCondition} ${additionalWhere};
    `;

    const result = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: { zoneId, scannerId },
    });

    let totalOpenTickets = 0,
      totalOnHoldTickets = 0,
      totalOverdueTickets = 0;

    if (result && result.length > 0) {
      result.forEach((item) => {
        totalOpenTickets += parseInt(item.openTickets, 10) || 0;
        totalOnHoldTickets += parseInt(item.onHoldTickets, 10) || 0;
        totalOverdueTickets += parseInt(item.overdueTickets, 10) || 0;
      });
    }

    return res.status(200).json({
      success: "True",
      message: "Grouped Ticket Details",
      payload: result,
      totals: {
        totalOpenTickets,
        totalOnHoldTickets,
        totalOverdueTickets,
      },
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getTicketsByData",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );

    return res.status(500).json({
      error: error.message || "",
    });
  }
};


exports.getTicketsByDaysSLA = async (req, res, next) => {
  let { zoneId, scannerId, days, type , technician } = req.query;

  days = days ? parseInt(days, 10) : 7;

  try {
    let whereCondition = `
        AND ad.ScannerId = :scannerId
        AND am.ZoneId = :zoneId
        AND Date(wtd.UpdatedDate) >= DATE_SUB(NOW(), INTERVAL :days DAY)`;

    if (type === "completed") {
      whereCondition += ` AND wtd.StatusId IN (3,5)`;
    }
    if (technician){
        whereCondition += ` AND  wtd.TechnicianEmailId = :technician` 
    }
    let query = `
        SELECT 
          COUNT(wtd.Id) as count,
          Date(wtd.UpdatedDate) AS date,
          CASE 
            WHEN wtd.DueDate IS NOT NULL
            AND ((wtd.TimetoResolve IS NULL AND NOW() > wtd.DueDate) OR wtd.TimetoResolve > wtd.DueDate) THEN 'SLA Violated'
            ELSE 'Non Violated'
          END AS slaStatus
        FROM ${workflowTicketDetails} wtd
        INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
        INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
        WHERE 1=1
        ${whereCondition}
        GROUP BY Date(wtd.UpdatedDate);`;

    const result = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: { zoneId, scannerId, days , technician},
    });

    return res.status(200).json({
      success: "True",
      message: `Ticket details for the last ${days} days`,
      payload: result.length > 0 ? result : [],
    });
  } catch (error) {
    console.error("Error is:", error);
    loggerObj.writeLogError(
      "getTicketsByDaysSLA",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};

exports.processCRPPatchAndRansomwareTickets = async (req, res) => {
  const { zoneId, scannerId, pageNumber, pageSize } = req.query;
  const requesterEmail = "aticketsystem@gmail.com";
  let transaction;

  try {
    const scannerRef = await getScanNumber.getLatestScanReferenceNumber(req);
    const paginationData = await paginationFunc(pageNumber, pageSize);
    const cytwinScoreThreshold = await thresholdValue(scannerId);

    const replacements = {
      zoneId,
      scannerId,
      scannerRef,
      cytwinScoreThreshold,
      limit: paginationData.limit,
      offset: paginationData.offset
    };

    const query = `
      SELECT
        sr.CpmAssetId,
        am.IpAddress,
        sr.Name,
        MAX(sr.Description) AS Description,
        MAX(sr.Severity) AS Severity,
        hwd.Department,
        GROUP_CONCAT(DISTINCT sr.CveId) AS CveIds,
        MAX(vs.CytwinRiskScore) AS CytwinRiskScore,
        MAX(es.EnvScore) AS envScore,
        MAX(vs.VulDiscoveryScore) AS VulDiscoveryScore,
        MAX(IF(ed.cveID IS NOT NULL, 1, 0)) AS IsExploit,
        MAX(IF(rw.cveID IS NOT NULL, 1, 0)) AS IsRansomware
      FROM ${scannerResult} sr
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
      INNER JOIN ${aliases.crvmVulScore} vs
        ON vs.CpmAssetId = sr.CpmAssetId
       AND vs.Name = sr.Name
       AND vs.ScannerId = :scannerId
       AND vs.ScanRefNumber = :scannerRef
       INNER JOIN ${aliases.crvmEnvScore} es on es.CpmAssetId = sr.CpmAssetId
      INNER JOIN ${aliases.assetInherentRisk} hwd ON hwd.CpmAssetId = sr.CpmAssetId
      LEFT JOIN ${aliases.ransomwareDataCisa} rw ON rw.cveID = sr.CveId
      LEFT JOIN ${exploitDbData} ed ON ed.cveID = sr.CveId
      WHERE sr.IsActive = 1
        AND sr.StatusId = 2
        AND sr.ScannerId = :scannerId
        AND sr.ScanRefNumber = :scannerRef
        AND am.ZoneId = :zoneId
        AND sr.CveId IS NOT NULL
        AND (
          vs.CytwinRiskScore >= :cytwinScoreThreshold
          OR rw.cveID IS NOT NULL
          OR ed.cveID IS NOT NULL
        )
      GROUP BY sr.CpmAssetId, am.IpAddress, sr.Name, hwd.Department
      LIMIT :limit OFFSET :offset
    `;

    const rows = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT
    });

    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: "No eligible assets found",
        payload: []
      });
    }

    transaction = await sequelizeDb.transaction();

    const summary = { aes: 0, exploit: 0, ransomware: 0 };

    for (const r of rows) {
      const {
        CpmAssetId,
        IpAddress,
        Name,
        Description,
        Severity,
        Department,
        CveIds,
        CytwinRiskScore,
        VulDiscoveryScore,
        envScore,
        IsExploit,
        IsRansomware
      } = r;

      const existing = await sequelizeDb.query(
        `
        SELECT wt.Id
        FROM ${workflowAssetDetails} wad
        INNER JOIN ${workflowTicketDetails} wt ON wt.Id = wad.TicketId
        WHERE wt.StatusId NOT IN (3,4,5)
          AND wad.CpmAssetId = :CpmAssetId
          AND wad.vulnerability = :Name
        `,
        {
          replacements: { CpmAssetId, Name },
          type: QueryTypes.SELECT,
          transaction
        }
      );

      if (existing.length) continue;

      const dept = await sequelizeDb.query(
        `
        SELECT wd.Id AS DepartmentId, wt.EmailId AS TechnicianEmail
        FROM ${aliases.workflowDepartment} wd
        INNER JOIN ${aliases.workflowTechnician} wt ON wt.DeptId = wd.Id
        WHERE wd.DepartmentName = :Department
        `,
        {
          replacements: { Department },
          type: QueryTypes.SELECT
        }
      );

      if (!dept.length) continue;

      const TicketType = {
        aes: CytwinRiskScore >= cytwinScoreThreshold,
        exploit: IsExploit === 1,
        ransomware: IsRansomware === 1
      };

      const subjectTags = [];
      if (TicketType.aes) subjectTags.push("CPM");
      if (TicketType.exploit) subjectTags.push("EXPLOIT");
      if (TicketType.ransomware) subjectTags.push("RANSOMWARE");

      const ticket = await ticketDetails.create(
        {
          Subject: `[${subjectTags.join("|")}] ${Name}`,
          Description: `
IP: ${IpAddress}
Severity: ${Severity}
CVEs: ${CveIds}
          `,
          StatusId: 1,
          DepartmentId: dept[0].DepartmentId,
          Priority: Severity || "Medium",
          RequesterEmailId: requesterEmail,
          TechnicianEmailId: dept[0].TechnicianEmail,
          Remarks: subjectTags.join(","),
          CreatedDate: new Date(),
          UpdatedDate: new Date()
        },
        { transaction }
      );

      await assetDetails.create(
        {
          TicketId: ticket.Id,
          ScannerId: scannerId,
          CytwinScore: CytwinRiskScore,
          VulDiscoveryScore,
          EnvScore: envScore,
          ScannerSeverity: Severity,
          CpmAssetId,
          vulnerability: Name,
          CVE: CveIds
        },
        { transaction }
      );

      if (TicketType.aes) summary.aes++;
      if (TicketType.exploit) summary.exploit++;
      if (TicketType.ransomware) summary.ransomware++;
    }

    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: "CRPM tickets created successfully",
      payload: summary
    });
  } catch (err) {
    if (transaction) await transaction.rollback();
    return res.status(500).json({
      success: false,
      message: "Ticket processing failed",
      error: err.message
    });
  }
};




exports.getMTTR = async (req, res, next) => {
  try {
    let { IpAddress, scannerId, zoneId } = req.query;

    // Ensure inputs are properly parsed
    scannerId = parseInt(scannerId, 10) || 0;
    zoneId = parseInt(zoneId, 10) || 0;

    let whereCondition = `WHERE wtd.StatusId IN (3,5) AND sr.ScannerId = :scannerId AND am.ZoneId = :zoneId`;
    let replacements = { scannerId, zoneId };

    if (IpAddress) {
      if (!ipRegex.test(IpAddress)) {
        return res.status(400).json({ error: "Invalid IP address format" });
      }
      whereCondition += " AND am.IpAddress = :IpAddress";
      replacements.IpAddress = IpAddress;
    }

    let query = `
      SELECT ROUND(AVG(DATEDIFF(DATE(wtd.UpdatedDate), DATE(wtd.CreatedDate))),1) AS MTTR
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} wad ON wad.TicketId = wtd.Id
      INNER JOIN ${scannerResult} sr ON sr.CpmAssetId = wad.CpmAssetId
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
      ${whereCondition};
    `;

    const obj = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    if (obj) {
      return res.status(200).json({
        success: "True",
        message: "MTTR value ",
        payload: obj,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: "No MTTR Value",
        payload: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    let errorMessage = error.message != undefined ? error.message : "";
    let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    let errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getMTTR",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getTicketByDepartmentName = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;

    let whereCondition = ` 
        WHERE ad.ScannerId = :scannerId
        AND am.ZoneId = :zoneId
        AND wtd.StatusId = 1 
        AND wtd.RequestType = "Incident"`;

    const departmentQuery = `
        SELECT DISTINCT wd.DepartmentName
        FROM ${workflowDepartmentDetails} wd;
    `;

    const departmentResult = await sequelizeDb.query(departmentQuery, {
      type: QueryTypes.SELECT,
    });

    if (!Array.isArray(departmentResult) || departmentResult.length === 0) {
      return res.status(200).json({
        success: "True",
        message: "No departments found",
        payload: {},
        payloadCount: 0,
      });
    }

    let query = `
        SELECT wtd.Id, am.IpAddress,am.CpmAssetId, wtd.Subject, wtd.Description, wtd.Priority, wd.DepartmentName, wtd.RequesterEmailId,
               wtd.TechnicianEmailId, wtd.RequestType, wtd.Resolution, wtd.Comment, wtd.CreatedDate, wtd.DueDate
        FROM ${workflowTicketDetails} wtd
        INNER JOIN ${workflowDepartmentDetails} wd ON wtd.DepartmentId = wd.Id
        INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
        INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
        ${whereCondition}
        order by wtd.CreatedDate desc;
    `;

    const result = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: { scannerId, zoneId },
    });

    let departmentResponse = {};

    departmentResult.forEach((department) => {
      const departmentName = department.DepartmentName;
      departmentResponse[departmentName] = result.filter(
        (r) => r.DepartmentName === departmentName
      );
    });

    return res.status(200).json({
      success: "True",
      message:
        "Associated Ticket Details Based on Department Name are Provided",
      payload: { Department: departmentResponse },
      payloadCount: result.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getTicketByDepartmentName",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.KPIOpenTicket = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let priorityName = req.params.priority;

    let where = `WHERE wtd.RequestType = "Ticket" AND wtd.StatusId NOT IN (3,5) AND am.ZoneId = :zoneId AND wad.ScannerId = :scannerId`;
    let replacements = { zoneId, scannerId };

    if (priorityName) {
      where += ` AND wtd.Priority = :priorityName`;
      replacements.priorityName = priorityName;
    }

    let query = `
      SELECT 
        wad.vulnerability, 
        DATE(wtd.CreatedDate) AS CreatedDate, 
        am.IpAddress, 
        wtd.Priority, 
        wtsm.Name AS Status, 
        CONCAT(DATEDIFF(CURDATE(), wtd.CreatedDate), ' days') AS duration 
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
      INNER JOIN ${workflowStatusMaster} wtsm ON wtd.StatusId = wtsm.Id 
      INNER JOIN ${assetMaster} am ON wad.CpmAssetId = am.CpmAssetId 
      ${where}
    `;

    const obj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements,
    });

    return res.status(200).json({
      success: "True",
      message: "KPI Open Ticket Details",
      payload: obj,
      payloadCount: obj.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "KPIOpenTicket",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.TicketApproveReject = async (req, res) => {
  const { data } = req.body;
  const errors = [];

  try {
    const rejected = data?.rejected || [];
    const approved = data?.approved || [];

    const rejectedIds = rejected.map(r => r.Id);
    const approvedIds = approved.map(a => a.Id);

    // Handle rejected tickets
    if (rejectedIds.length > 0) {
      const rejectedTickets = await ticketDetails.findAll({
        where: { Id: rejectedIds },
        attributes: ["Id", "StatusId", "RequesterEmailId", "Remarks"]
      });

      const alreadyRejected = rejectedTickets
        .filter(t => t.StatusId === 7)
        .map(t => t.Id);

      if (alreadyRejected.length > 0) {
        errors.push(
          ...alreadyRejected.map(id => `Ticket ID ${id} already rejected`)
        );
      }

      const toReject = rejectedTickets.filter(t => t.StatusId !== 7);

      if (toReject.length > 0) {
        await ticketDetails.update(
          { StatusId: 7, Comment: "Rejected" },
          { where: { Id: toReject.map(t => t.Id) } }
        );

        await Promise.all(toReject.map(async (ticket) => {
          const remarks = ticket.Remarks || [];
          remarks.push({
            role: "admin",
            comment: "Rejected",
            timeStamp: new Date().toISOString()
          });

          await ticketDetails.update(
            { Remarks: remarks },
            { where: { Id: ticket.Id } }
          );

          if (ticket.RequesterEmailId) {
            sendTicketRejectedEmail(ticket.RequesterEmailId, ticket.Id)
              .catch(err => loggerObj.writeLogError(
                "sendTicketRejectedEmail",
                err.message,
                500,
                err.stack
              ));
          }
        }));
      }
    }

    // Handle approved tickets
    await Promise.all(
      approved.map(async (item) => {
        const {
          Id,
          subject,
          description,
          departmentId,
          priority,
          requesterEmailId,
          technicianEmailId,
          resolution,
          comment,
          dueDate
        } = item;

        if (
          !Id || !subject || !description ||
          !departmentId || !priority ||
          !requesterEmailId || !technicianEmailId
        ) {
          errors.push(`Missing mandatory fields for Ticket ID: ${Id}`);
          return;
        }

        const existing = await ticketDetails.findOne({
          where: { Id },
          attributes: ["RequestType", "Remarks"]
        });

        if (!existing) {
          errors.push(`Ticket ID ${Id} not found`);
          return;
        }

        if (existing.RequestType === "Ticket") {
          errors.push(`Ticket ID ${Id} already approved`);
          return;
        }

        const technicianValid = await WorkflowTechnician.findOne({
          where: {
            EmailId: technicianEmailId,
            DeptId: departmentId
          }
        });

        if (!technicianValid) {
          errors.push(
            `Invalid technician ${technicianEmailId} for department ${departmentId}`
          );
          return;
        }

        let finalDueDate = dueDate;
        if (!dueDate) {
          const days = { Critical: 1, High: 2, Medium: 7, Low: 15 };
          finalDueDate = new Date(
            Date.now() + (days[priority] || 7) * 86400000
          );
        }

        await ticketDetails.update(
          {
            Subject: subject,
            Description: description,
            DepartmentId: departmentId,
            Priority: priority,
            RequesterEmailId: requesterEmailId,
            TechnicianEmailId: technicianEmailId,
            Resolution: resolution,
            DueDate: finalDueDate,
            TimetoResolve: finalDueDate,
            RequestType: "Ticket"
          },
          { where: { Id } }
        );

        const remarks = existing.Remarks || [];
        remarks.push({
          role: "admin",
          comment: comment,
          timeStamp: new Date().toISOString()
        });

        await ticketDetails.update(
          { Remarks: remarks },
          { where: { Id } }
        );

        setImmediate(() => {
          sendTicketApprovedEmail(requesterEmailId, Id)
            .catch(() => {});
          sendTicketAssignedToTechnicianEmail(technicianEmailId, Id)
            .catch(() => {});
        });
      })
    );

    if (errors.length > 0) {
      return res.status(207).json({
        success: false,
        message: "Some tickets processed with errors",
        errors
      });
    }

    return res.status(200).json({
      success: true,
      message: "Ticket(s) reviewed successfully"
    });

  } catch (error) {
    console.log(error);
    loggerObj.writeLogError(
      "TicketApproveReject",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({
      success: false,
      error: "Internal Server Error"
    });
  }
};





exports.createTechnician = async (req, res, next) => {
  try {
    const { name, email, deptId } = req.body;

    if (!name || !deptId || !email) {
      return res.status(400).json({
        success: "False",
        message: "Name, DepartmentId, and Email are required",
      });
    }

    const existingTech = await WorkflowTechnician.findOne({
      where: { EmailId: email, IsActive: 1 },
    });

    if (existingTech) {
      return res.status(409).json({
        success: "False",
        message: `Technician with Email '${email}' already exists.`,
      });
    }

    let department = await WorkflowDepartmentDetails.findOne({
      where: { Id: deptId, IsActive: 1 },
    });


    if (!department) {
      return res.status(404).json({
        success: "False",
        message: `Department with Id '${deptId}' not found or inactive.`,
      });
    }

    const newTechnician = await WorkflowTechnician.create({
      Name: name,
      EmailId: email,
      DeptId: department.Id,
    });

    return res.status(201).json({
      success: "True",
      message: `Technician '${name}' created successfully under department '${department.DepartmentName}'.`,
      payload: {
        technicianId: newTechnician.Id,
        technicianName: newTechnician.Name,
        email: newTechnician.EmailId,
        departmentId: department.Id,
        departmentName: department.DepartmentName,
      },
    });
  } catch (error) {
    loggerObj.writeLogError(
      "createTechnician",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );

    return res.status(500).json({
      success: "False",
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.createDepartment = async (req, res, next) => {
  try {
    const { departmentName } = req.body;

    if (!departmentName) {
      return res.status(400).json({
        success: "False",
        message: "Department Name is required",
      });
    }

    const existingDept = await WorkflowDepartmentDetails.findOne({
      where: { DepartmentName: departmentName, IsActive: 1 },
    });

    if (existingDept) {
      return res.status(409).json({
        success: "False",
        message: `Department '${departmentName}' already exists.`,
      });
    }

    const newDepartment = await WorkflowDepartmentDetails.create({
      DepartmentName: departmentName,
    });

    return res.status(201).json({
      success: "True",
      message: `Department '${departmentName}' created successfully.`,
      payload: {
        departmentId: newDepartment.Id,
        departmentName: newDepartment.DepartmentName,
      },
    });
  } catch (error) {
    loggerObj.writeLogError(
      "createDepartment",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );

    return res.status(500).json({
      success: "False",
      message: "Internal Server Error",
      error: error.message,
    });
  }
};


exports.technicianUpdateTicket = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let { ticketId, technicianEmailId, statusId, resolution, remarks } = req.body;

    zoneId = parseInt(zoneId);
    scannerId = parseInt(scannerId);
    statusId = parseInt(statusId);

    const allowedStatuses = [3, 4, 6];

    if (!allowedStatuses.includes(statusId)) {
      return res.status(403).json({
        message: "Technician can only update to Resolved, UnResolved or On Hold."
      });
    }

    const query = `
      SELECT wtd.Id, wtd.StatusId, wtd.DueDate, wtd.Remarks
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE am.ZoneId = :zoneId
      AND ad.ScannerId = :scannerId
      AND wtd.TechnicianEmailId = :technicianEmailId
      AND wtd.Id = :ticketId
      AND wtd.IsActive = 1`;

    const ticketObj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: { zoneId, scannerId, technicianEmailId, ticketId },
    });

    if (!ticketObj || ticketObj.length === 0) {
      return res.status(422).json({
        message: "Invalid ticket details provided."
      });
    }

    if (ticketObj[0].StatusId === 5) {
      return res.status(403).json({
        message: "Closed tickets cannot be modified."
      });
    }

    let ticketRequest = {
      StatusId: statusId,
      Resolution: resolution || null,
      UpdatedDate: new Date(),
    };

    if (remarks && remarks.trim() !== "") {
      const existingRemarks = ticketObj[0].Remarks || []; 
      existingRemarks.push({
        role: "technician",
        comment: remarks,
        timeStamp: new Date().toISOString()
      });

      ticketRequest.Remarks = existingRemarks; 
    }

    if (req.file) {
      const allowedMimeTypes = [
        "image/jpeg",
        "image/png",
        "application/pdf"
      ];

      if (!allowedMimeTypes.includes(req.file.mimetype)) {
        return res.status(400).json({
          message: "Invalid file type. Only JPG, PNG and PDF are allowed."
        });
      }
      console.log(req.file);

      ticketRequest.Evidence = req.file.buffer; 
      ticketRequest.EvidenceType = req.file.mimetype;
      ticketRequest.EvidenceName = req.file.originalname;
    }

    if (statusId === 3 || statusId === 4) {
      const updatedDate = new Date();
      const dueDate = new Date(ticketObj[0].DueDate);

      if (dueDate) {
        const timeDifferenceInMinutes = Math.floor(
          (updatedDate - dueDate) / (1000 * 60)
        );
        ticketRequest.TimetoResolve = timeDifferenceInMinutes;
      }
    }

    const Obj = await ticketDetails.update(ticketRequest, {
      where: { Id: { [Op.eq]: ticketId } },
    });

    if (Obj[0] > 0) {
      loggerObj.writeLogInfo(
        "technicianUpdateTicket",
        "Technician updated ticket successfully"
      );

      return res.status(200).json({
        message: "Ticket updated successfully and sent for admin review."
      });
    }

    return res.status(500).json({
      message: "Failed to update ticket status."
    });

  } catch (error) {
    loggerObj.writeLogError(
      "technicianUpdateTicket",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error"
    });
  }
};





exports.viewTicketEvidence = async (req, res) => {
  try {
    const { ticketId } = req.query;

    const query = `
      SELECT Evidence, EvidenceType, EvidenceName
      FROM ${workflowTicketDetails}
      WHERE Id = :ticketId
      AND Evidence IS NOT NULL
      AND IsActive = 1`;

    const result = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: { ticketId },
    });

    if (!result || result.length === 0) {
      return res.status(404).json({
        message: "Evidence not found.",
      });
    }

    const file = result[0];

    res.setHeader("Content-Type", file.EvidenceType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${file.EvidenceName}"`
    );

    return res.send(file.Evidence);

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};


exports.technicianStatusTickets = async (req, res, next) => {
  try {
    let { zoneId, scannerId, status } = req.query;
    let pageNumber = req.query.pageNumber;
    let pageSize = req.query.pageSize;

    let paginationData = await paginationFunc(pageNumber, pageSize);

    let email = req.params.technician_email;

    if (!email) {
      return res.status(422).json({
        message: "Technician email is required.",
      });
    }

    zoneId = parseInt(zoneId);
    scannerId = parseInt(scannerId);

    const CLOSED_STATUS = 5;
    const REJECTED_STATUS = 7;

    let statusFilterCondition = "";

    if (status) {
      status = status.toLowerCase();
      statusFilterCondition = ` AND LOWER(sm.Name) = :status `;
    }

    let query = `
      SELECT COUNT(1) OVER() AS TotalCount,
             wtd.Id,
             ad.CpmAssetId,
             wtd.Subject,
             wtd.Description,
             wtd.Priority,
             wtd.StatusId,
             wtd.TechnicianEmailId,
             wtd.RequesterEmailId,
             wtd.Resolution,
             wtd.TechnicianRemarks,
             wtd.AdminRemarks,
             wtd.Remarks,
             DATE_FORMAT(wtd.DueDate, '%Y-%m-%d') AS DueDate,
             wtd.UpdatedDate,
             CASE 
               WHEN wtd.StatusId = ${REJECTED_STATUS} THEN 'Rejected'
               WHEN wtd.StatusId = ${CLOSED_STATUS} THEN 'Closed'
               WHEN sm.Name IN ('Resolved','UnResolved') THEN 'Pending'
               ELSE NULL
             END AS AdminStatus,
             CASE 
               WHEN wtd.StatusId NOT IN (${REJECTED_STATUS}, ${CLOSED_STATUS})
               THEN sm.Name
               ELSE NULL
             END AS AnalystStatus,
             COALESCE(
               IF(LENGTH(wtd.Evidence) > 0, 1, 0),
               0
             ) AS HasEvidence,
             wtd.TimeToResolve,
             wtd.DueDate
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowStatusMaster} sm ON sm.Id = wtd.StatusId
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE wtd.TechnicianEmailId = :email
        AND wtd.RequestType = "Ticket"
        AND am.ZoneId = :zoneId
        AND ad.ScannerId = :scannerId
        AND wtd.IsActive = 1
        ${statusFilterCondition}
      ORDER BY 
        CASE 
          WHEN wtd.StatusId = ${REJECTED_STATUS} THEN 1
          WHEN wtd.StatusId = ${CLOSED_STATUS} THEN 2
          ELSE 3
        END,
        wtd.UpdatedDate DESC
      LIMIT :limit OFFSET :offset`;

    const obj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: {
        email,
        zoneId,
        scannerId,
        status,
        limit: paginationData.limit,
        offset: paginationData.offset,
      },
    });

    const payload = obj.map(row => {
      let latestComment = null;

      if (row.Remarks && Array.isArray(row.Remarks)) {
        const validRemarks = row.Remarks.filter(remark => remark.comment && remark.comment.trim() !== "");
        
        if (validRemarks.length > 0) {
          latestComment = validRemarks.reduce((latest, current) => {
            return new Date(current.timeStamp) > new Date(latest.timeStamp) ? current : latest;
          }, { comment: null, role: null, timeStamp: null });
        }
      }

      return {
        ...row,
        EvidenceUrl: row.HasEvidence
          ? `/api/tickets/evidence/${row.Id}`
          : null,
        latestComment: latestComment // Include only the latest comment
      };
    });

    return res.status(200).json({
      success: "True",
      message: "Technician Ticket Status List",
      payload,
      payloadCount: payload.length,
      totalCount: payload.length > 0 ? payload[0].TotalCount : 0,
    });

  } catch (error) {
    loggerObj.writeLogError(
      "technicianStatusTickets",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};




exports.adminPendingTicketsList = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let pageNumber = req.query.pageNumber;
    let pageSize = req.query.pageSize;

    let paginationData = await paginationFunc(pageNumber, pageSize);

    zoneId = parseInt(zoneId);
    scannerId = parseInt(scannerId);

    const RESOLVED_STATUS = 3;
    const UNRESOLVED_STATUS = 4;

    let query = `
      SELECT COUNT(1) OVER() AS TotalCount,
             wtd.Id,
             ad.CpmAssetId,
             wtd.Subject,
             wtd.Description,
             wtd.Priority,
             wtd.StatusId,
             sm.Name AS StatusName,
             wtd.TechnicianEmailId,
             wtd.Resolution,
             wtd.TechnicianRemarks,
             wtd.AdminRemarks,
             wtd.Remarks, 
             DATE_FORMAT(wtd.DueDate, '%Y-%m-%d') AS DueDate,
             wtd.UpdatedDate,
             wtd.Remarks,
             CASE 
               WHEN wtd.Evidence IS NOT NULL THEN 1 
               ELSE 0 
             END AS HasEvidence
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowStatusMaster} sm ON sm.Id = wtd.StatusId
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE wtd.RequestType = "Ticket"
        AND wtd.StatusId IN (${RESOLVED_STATUS}, ${UNRESOLVED_STATUS})
        AND am.ZoneId = :zoneId
        AND ad.ScannerId = :scannerId
        AND wtd.IsActive = 1
      ORDER BY wtd.UpdatedDate DESC
      LIMIT :limit OFFSET :offset`;

    const obj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: {
        zoneId,
        scannerId,
        limit: paginationData.limit,
        offset: paginationData.offset,
      },
    });

    const payload = obj.map(row => {
      let latestComment = null;

      if (row.Remarks && Array.isArray(row.Remarks)) {
        const validRemarks = row.Remarks.filter(remark => remark.comment && remark.comment.trim() !== "");
        
        if (validRemarks.length > 0) {
          latestComment = validRemarks.reduce((latest, current) => {
            return new Date(current.timeStamp) > new Date(latest.timeStamp) ? current : latest;
          }, { comment: null, role: null, timeStamp: null });
        }
      }

      return {
        ...row,
        EvidenceUrl: row.HasEvidence
          ? `/workflow/get-evidence?zoneId=${zoneId}&scannerId=${scannerId}&ticketId=${row.Id}`
          : null,
        latestComment: latestComment 
      };
    });

    return res.status(200).json({
      success: "True",
      message: "Admin Pending Review Ticket List",
      payload,
      payloadCount: payload.length,
      totalCount: payload.length > 0 ? payload[0].TotalCount : 0,
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};


exports.adminUpdateTicket = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let { ticketId, statusId, adminRemarks } = req.body;

    zoneId = parseInt(zoneId);
    scannerId = parseInt(scannerId);
    statusId = parseInt(statusId);

    const CLOSED_STATUS = 5;
    const REJECTED_STATUS = 7;
    const RESOLVED_STATUS = 3;
    const UNRESOLVED_STATUS = 4;

    if (![CLOSED_STATUS, REJECTED_STATUS].includes(statusId)) {
      return res.status(403).json({
        message: "Admin can only update to Closed or Rejected."
      });
    }

    let previousStatusId = null;
    let updatedStatusId = statusId;
    if (statusId === REJECTED_STATUS) {
      previousStatusId = REJECTED_STATUS;
      updatedStatusId = 1; 
    }

    const query = `
      SELECT wtd.Id, wtd.StatusId, wtd.Remarks
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE wtd.Id = :ticketId
        AND wtd.IsActive = 1`;

    const ticketObj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: { ticketId },
    });

    if (!ticketObj || ticketObj.length === 0) {
      return res.status(422).json({
        message: "Invalid ticket or ticket not eligible for closure."
      });
    }

    const existingRemarks = ticketObj[0].Remarks || []; 

    if (adminRemarks && adminRemarks.trim() !== "") {
      existingRemarks.push({
        role: "admin",
        comment: adminRemarks,
        timeStamp: new Date().toISOString() 
      });
    }

    let updateData = {
      StatusId: updatedStatusId,
      PreviousAdminStatusId: previousStatusId,
      Remarks: existingRemarks,
      UpdatedDate: new Date(),
    };

    if (statusId === CLOSED_STATUS) {
      updateData.TimetoResolve = new Date();
    }

    const Obj = await ticketDetails.update(updateData, {
      where: { Id: ticketId },
    });

    if (Obj[0] > 0) {
      return res.status(200).json({
        message: statusId === CLOSED_STATUS
          ? "Ticket closed successfully."
          : "Ticket rejected successfully."
      });
    }

    return res.status(500).json({
      message: "Failed to update ticket."
    });

  } catch (error) {
    loggerObj.writeLogError(
      "adminUpdateTicket",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};



exports.addcomment = async (req,res,next) => {
try{
  const { ticketId , role , comments} = req.body

   const query = `
      SELECT wtd.Id, wtd.StatusId, wtd.Remarks
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} ad ON ad.TicketId = wtd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE wtd.Id = :ticketId
        AND wtd.IsActive = 1`;

    const ticketObj = await sequelizeDb.query(query, {
      type: QueryTypes.SELECT,
      replacements: { ticketId },
    });

    if (!ticketObj || ticketObj.length === 0) {
      return res.status(422).json({
        message: "Invalid ticket or ticket not eligible for closure."
      });
    }

   const existingRemarks = ticketObj[0].Remarks || []; 

    if (comments && comments.trim() !== "") {
      existingRemarks.push({
        role: role,
        comment: comments,
        timeStamp: new Date().toISOString() 
      });
    }

    let updateData = {
      Remarks: existingRemarks,
      UpdatedDate: new Date(),
    };

    const Obj = await ticketDetails.update(updateData, {
      where: { Id: ticketId },
    });

    if (Obj[0] > 0) {
      return res.status(200).json({
        message: ` ${role} comment added successfully`
      });
    }

    return res.status(500).json({
      message: "Failed to add comment."
    });
}
catch(error){
   loggerObj.writeLogError(
      "addcomment",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  
}

}

exports.listTechnicians = async (req, res, next) => {
  try {
    let whereCondition = ` WHERE wt.IsActive = 1`;
    sortQuery = ` ORDER BY wt.CreatedDate DESC`;
    const query = `
      SELECT
        wt.Id AS id,
        wt.Name AS name,
        wt.EmailId AS email,
        wd.Id AS deptId,
        wd.DepartmentName AS departmentName,
        wt.CreatedDate AS createdDate
      FROM ${workflowTechnician} wt
      LEFT JOIN ${workflowDepartmentDetails} wd
        ON wt.DeptId = wd.Id
      ${whereCondition}
      ${sortQuery}
    `;
 
    const result = await sequelizeDb.query(query, {
      type: sequelizeDb.QueryTypes.SELECT
    });
 
    const transformedData = result.map(item => {
    const nameParts = item.name ? item.name.trim().split(/\s+/) : [];
 
      return {
        id: item.id,
        firstName: nameParts[0] || null,
        lastName: nameParts.length > 1
          ? nameParts.slice(1).join(' ')
          : null,
        email: item.email,
        deptId: item.deptId,
        departmentName: item.departmentName,
        createdDate: item.createdDate
      };
    });
 
    res.status(200).json({
      success: true,
      data: transformedData
    });
 
  } catch (error) {
    next(error);
  }
};

exports.updateTechnicianDept = async (req, res, next) => {
  try {
    const { id } = req.query;
    let { deptId } = req.body;
 
    if (!deptId || deptId === 0 || deptId === '0') {
      deptId = null;
    }
 
    let whereCondition = `WHERE Id = ${id}`;
 
    const query = `
      UPDATE ${workflowTechnician}
      SET DeptId = ${deptId === null ? 'NULL' : deptId}
      ${whereCondition}
    `;
 
    await sequelizeDb.query(query, {
      type: sequelizeDb.QueryTypes.UPDATE
    });
 
    res.status(200).json({
      success: true,
      data: "Department updated successfully"
    });
 
  } catch (error) {
    next(error);
  }
};