const loggerObj = require("../../../core/logger.js");
const Sequelize = require("sequelize");
const { object, result, isArray } = require("underscore");
const Op = Sequelize.Op;
const { QueryTypes } = require("sequelize");
const sequelizeDb = require("../../../core/mysql-db.js");
const aliases = require("../../../config/tableAlias.js");

colNameByScannerId = async (scannerId) => {
  let colName = "Name";
  if (scannerId == 2) {
    colName = "CveId";
  } else if (scannerId == 3) {
    colName = "Title";
  }
  return colName;
};
const workflowTicketDetails = aliases.workflowTicketDetails;
const workflowDepartmentDetails = aliases.workflowDepartment;
const cspUser = aliases.user;
const workflowTechnician = aliases.workflowTechnician;
const workflowAssetDetails = aliases.workflowAssetDetails;
const workflowStatusMaster = aliases.workflowTicketStatusMaster;
const assetMaster = aliases.assetMaster;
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

exports.getMetSlaCount = async (req, res, next) => {
  let { zoneId, scannerId ,userId} = req.query;

  let whereCondition = ``;

  if (userId) {
        whereCondition += ` AND u.Id = :userId `;
        replacements.userId = userId;
      } 
  try {
    let query = `
          SELECT PriorityData.Priority, COALESCE(COUNT(wad.TicketId), 0) AS Count
          FROM (
            SELECT 'Critical' AS Priority
            UNION
            SELECT 'High' AS Priority
            UNION
            SELECT 'Medium' AS Priority
            UNION
            SELECT 'Low' AS Priority
          ) AS PriorityData
          LEFT JOIN ${workflowTicketDetails} wtd ON wtd.Priority = PriorityData.Priority
          INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
          INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
          INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
          WHERE wtd.StatusId = 5
          AND DATE(wtd.TimetoResolve) <= DATE(wtd.DueDate)
          AND wad.ScannerId = :scannerId
          AND am.ZoneId = :zoneId
          ${whereCondition}
          GROUP BY PriorityData.Priority;`;

    const obj = await sequelizeDb.query(query, {
      replacements: { zoneId: zoneId, scannerId: scannerId },
      type: QueryTypes.SELECT,
    });

    const priorities = ["Critical", "High", "Medium", "Low"];
    const formattedPayload = priorities.map((priority) => {
      const priorityObj = obj.find((item) => item.Priority === priority);
      return {
        [priority]: priorityObj ? priorityObj.Count : 0,
      };
    });

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: "True",
        message: "Tickets closed before due date",
        payload: formattedPayload,
        payloadCount: obj.reduce((acc, item) => acc + item.Count, 0),
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "Tickets closed before due date",
        payload: 0,
        payloadCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:" + error);
    let errorMessage = error.message != undefined ? error.message : "";
    let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    let errorStack = error.stack != undefined ? error.stack : "";

    // Write error in log file
    loggerObj.writeLogError(
      "getMetSlaCount",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getMetSlaList = async (req, res, next) => {
  let replacements = {};
  let { zoneId, scannerId, priority ,userId} = req.query;
  let whereCondition = ` WHERE wtd.StatusId = 5
                         AND wtd.TimetoResolve <= wtd.DueDate
                         AND wad.ScannerId = :scannerId
                         AND am.ZoneId = :zoneId `;
  replacements.scannerId = scannerId;
  replacements.zoneId = zoneId;


  if (userId) {
        whereCondition += ` AND u.Id = :userId `;
        replacements.userId = userId;
      } 


  if (priority) {
    whereCondition += `AND wtd.Priority = :priority`;
    replacements.priority = priority;
  }
  try {
    let query = `
      SELECT count(1) over() as totalCount,
             wtd.Id as TicketId,
             am.IpAddress,
             wad.vulnerability,
             wad.CpmAssetId,
             wtd.Subject,
             wtd.Description,
             wtd.Priority,
             wtd.DepartmentId,
             wd.DepartmentName,
             wtd.RequesterEmailId,
             wtd.TechnicianEmailId,
             wtd.RequestType,
             wtd.Resolution,
             wtd.Comment,
             wtd.DueDate
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${workflowDepartmentDetails} wd on wd.Id = wtd.DepartmentId
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
      ${whereCondition};
    `;

    const obj = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: "True",
        message: "Tickets closed before due date",
        payload: obj,
        payloadCount: obj.length,
        totalCount: obj[0].totalCount,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "Tickets closed before due date",
        payload: 0,
        payloadCount: 0,
        totalCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:" + error);
    let errorMessage = error.message != undefined ? error.message : "";
    let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    let errorStack = error.stack != undefined ? error.stack : "";

    // Write error in log file
    loggerObj.writeLogError(
      "getMetSlaList",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getMissedSlaCount = async (req, res, next) => {
  let { zoneId, scannerId , userId } = req.query;

  let whereCondition = ``;

  if (userId) {
        whereCondition += ` AND u.Id = :userId `;
        replacements.userId = userId;
      } 

  try {
    let query = `
      SELECT PriorityData.Priority, COALESCE(COUNT(wad.TicketId), 0) AS Count
      FROM (
        SELECT 'Critical' AS Priority
        UNION
        SELECT 'High' AS Priority
        UNION
        SELECT 'Medium' AS Priority
        UNION
        SELECT 'Low' AS Priority
      ) AS PriorityData
      LEFT JOIN ${workflowTicketDetails} wtd ON wtd.Priority = PriorityData.Priority
      INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
      WHERE wtd.StatusId IN (3,5)
      AND wtd.UpdatedDate > wtd.DueDate
      AND wad.ScannerId = :scannerId
      AND am.ZoneId = :zoneId
      ${whereCondition}
      GROUP BY PriorityData.Priority
    `;

    const obj = await sequelizeDb.query(query, {
      replacements: { scannerId: scannerId, zoneId: zoneId },
      type: QueryTypes.SELECT,
    });

    const priorities = ["Critical", "High", "Medium", "Low"];
    const formattedPayload = priorities.map((priority) => {
      const priorityObj = obj.find((item) => item.Priority === priority);
      return {
        [priority]: priorityObj ? priorityObj.Count : 0,
      };
    });

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: "True",
        message: "Tickets closed after due date",
        payload: formattedPayload,
        payloadCount: obj.reduce((acc, item) => acc + item.Count, 0),
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No tickets closed after due date",
        payload: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:" + error);
    let errorMessage = error.message != undefined ? error.message : "";
    let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    let errorStack = error.stack != undefined ? error.stack : "";

    // Write error in log file
    loggerObj.writeLogError(
      "getMissedSlaCount",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getMissedSlaList = async (req, res, next) => {
  let { zoneId, scannerId, priority ,userId} = req.query;
  let replacements = { scannerId: scannerId, zoneId: zoneId };
  let whereCondition = ` WHERE wtd.StatusId = 5
                         AND wtd.UpdatedDate > wtd.DueDate
                         AND wad.ScannerId = :scannerId
                         AND am.ZoneId = :zoneId
                         AND wtd.Priority != 'Normal'`;

  if (userId) {
        whereCondition += ` AND u.Id = :userId `;
        replacements.userId = userId;
      } 
  if (priority) {
    whereCondition += ` AND wtd.Priority = :priority`;
    replacements.priority = priority;
  }

  try {
    let query = `
      SELECT count(1) OVER() as totalCount, 
             wtd.Id as TicketId, 
             am.IpAddress, 
             wad.vulnerability, 
             wad.CpmAssetId, 
             Subject, 
             Description, 
             Priority, 
             DepartmentId, 
             DepartmentName, 
             RequesterEmailId, 
             TechnicianEmailId, 
             RequestType, 
             Resolution, 
             Comment, 
             DueDate
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${workflowDepartmentDetails} wd on wd.Id = wtd.DepartmentId 
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
      ${whereCondition};
    `;

    const obj = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: "True",
        message: "Tickets closed after due date",
        payload: obj,
        payloadCount: obj.length,
        totalCount: obj[0].totalCount,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No tickets closed after due date",
        payload: [],
        payloadCount: 0,
        totalCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:" + error);
    let errorMessage = error.message != undefined ? error.message : "";
    let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    let errorStack = error.stack != undefined ? error.stack : "";

    // Write error in log file
    loggerObj.writeLogError(
      "getMissedSlaList",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getOverdueTicketCount = async (req, res, next) => {
  let { zoneId, scannerId, overdueType,userId } = req.query;

  try {
    let dateComparison = "";
    let replacements = {
      scannerId: scannerId,
      zoneId: zoneId,
    };
    let whereCondition = ``;

    if (userId) {
          whereCondition += ` AND u.Id = :userId `;
          replacements.userId = userId;
        } 
    if (overdueType === "lessThan30Days") {
      dateComparison = `DATEDIFF(NOW(), wtd.DueDate) <= 30`;
    } else if (overdueType === "moreThan30Days") {
      dateComparison = `DATEDIFF(NOW(), wtd.DueDate) > 30`;
    } else {
      return res.status(400).json({
        success: "False",
        message:
          "Invalid overdueType. Use 'lessThan30Days' or 'moreThan30Days'.",
      });
    }

    let query = `
      SELECT PriorityData.Priority, COALESCE(COUNT(wad.TicketId), 0) AS Count
      FROM (
        SELECT 'Critical' AS Priority
        UNION
        SELECT 'High' AS Priority
        UNION
        SELECT 'Medium' AS Priority
        UNION
        SELECT 'Low' AS Priority
      ) AS PriorityData
      LEFT JOIN ${workflowTicketDetails} wtd ON wtd.Priority = PriorityData.Priority
      INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
      WHERE wtd.StatusId IN (3,5)
      AND wtd.DueDate < NOW()
      AND ${dateComparison}
      AND wad.ScannerId = :scannerId
      AND am.ZoneId = :zoneId
       ${ whereCondition}
      GROUP BY PriorityData.Priority
    `;

    const obj = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    const priorities = ["Critical", "High", "Medium", "Low"];
    const formattedPayload = priorities.map((priority) => {
      const priorityObj = obj.find((item) => item.Priority === priority);
      return {
        [priority]: priorityObj ? priorityObj.Count : 0,
      };
    });

    if (obj) {
      return res.status(200).json({
        success: "True",
        message: `Tickets overdue ${overdueType}`,
        payload: formattedPayload,
        payloadCount: obj.reduce((acc, item) => acc + item.Count, 0),
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No tickets found",
        payload: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode =
      error.statusCode !== undefined ? error.statusCode : "";
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getOverdueTicketCount",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.getOverdueTicketList = async (req, res, next) => {
  let { zoneId, scannerId, overdueType, priority ,userId} = req.query;
  let replacements = {};
  let whereCondition = `
    WHERE wtd.StatusId = 5
    AND wtd.DueDate < NOW() 
    AND wad.ScannerId = :scannerId
    AND am.ZoneId = :zoneId
  `;
  replacements.scannerId = scannerId;
  replacements.zoneId = zoneId;
  if (priority) {
    whereCondition += ` AND wtd.Priority = :priority `;
    replacements.priority = priority;
  }
  if (userId) {
      whereCondition += ` AND u.Id = :userId `;
      replacements.userId = userId;
    } 

  try {
    if (overdueType === "lessThan30Days") {
      whereCondition += `AND DATEDIFF(NOW(), wtd.DueDate) <= 30`;
    } else if (overdueType === "moreThan30Days") {
      whereCondition += `AND DATEDIFF(NOW(), wtd.DueDate) > 30`;
    } else {
      return res.status(400).json({
        success: "False",
        message:
          "Invalid overdueType. Use 'lessThan30Days' or 'moreThan30Days'.",
      });
    }

    let query = `
      SELECT count(1) OVER() AS totalCount, wtd.Id AS TicketId, am.IpAddress, wad.vulnerability, wad.CpmAssetId, Subject, 
        Description, Priority, DepartmentId, DepartmentName, RequesterEmailId, TechnicianEmailId, 
        RequestType, Resolution, Comment, DueDate
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId 
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
      ${whereCondition};
    `;

    const obj = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: "True",
        message: `Tickets closed ${overdueType}`,
        payload: obj,
        payloadCount: obj.length,
        totalCount: obj[0].totalCount,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No tickets data",
        payload: [],
        payloadCount: 0,
        totalCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:" + error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode =
      error.statusCode !== undefined ? error.statusCode : "";
    let errorStack = error.stack !== undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getOverdueTicketList",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.getWithinSlaCount = async (req, res, next) => {
  let { zoneId, scannerId, overdueType , userId} = req.query;
  try {
    let dateComparison = "";
    let replacements = {};
    if (overdueType === "lessThan30Days") {
      dateComparison = `DATEDIFF(NOW(), wtd.UpdatedDate) <= 30`;
    } else if (overdueType === "moreThan30Days") {
      dateComparison = `DATEDIFF(NOW(), wtd.UpdatedDate) > 30`;
    } else {
      return res.status(400).json({
        success: "False",
        message:
          "Invalid overdueType. Use 'lessThan30Days' or 'moreThan30Days'.",
      });
    }
      let whereCondition = ``;

    if (userId) {
          whereCondition += ` AND u.Id = :userId `;
          replacements.userId = userId;
        }
    let query = `
      SELECT PriorityData.Priority, COALESCE(COUNT(wad.TicketId), 0) AS Count
      FROM (
        SELECT 'Critical' AS Priority
        UNION
        SELECT 'High' AS Priority
        UNION
        SELECT 'Medium' AS Priority
        UNION
        SELECT 'Low' AS Priority
      ) AS PriorityData
      LEFT JOIN ${workflowTicketDetails} wtd ON wtd.Priority = PriorityData.Priority
      INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
      WHERE wtd.StatusId IN (3, 5)
      AND wtd.TimetoResolve <= wtd.DueDate
      AND ${dateComparison}
      AND wad.ScannerId = :scannerId
      AND am.ZoneId = :zoneId
      ${whereCondition}
      GROUP BY PriorityData.Priority;
    `;

    const obj = await sequelizeDb.query(query, {
      replacements: {
        scannerId: scannerId,
        zoneId: zoneId,
      },
      type: QueryTypes.SELECT,
    });

    const priorities = ["Critical", "High", "Medium", "Low"];
    const formattedPayload = priorities.map((priority) => {
      const priorityObj = obj.find((item) => item.Priority === priority);
      return {
        [priority]: priorityObj ? priorityObj.Count : 0,
      };
    });

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: "True",
        message: `Tickets closed ${overdueType}`,
        payload: formattedPayload,
        payloadCount: obj.reduce((acc, item) => acc + item.Count, 0),
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No tickets closed before due date",
        payload: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:", error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode =
      error.statusCode !== undefined ? error.statusCode : "";
    let errorStack = error.stack !== undefined ? error.stack : "";

    // Write error in log file
    loggerObj.writeLogError(
      "getWithinSlaCount",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getWithinSlaList = async (req, res, next) => {
  let { zoneId, scannerId, priority, overdueType ,userId} = req.query;
  let replacements = {};

  let whereCondition = ` WHERE wtd.StatusId = 5
        AND wtd.TimetoResolve <= wtd.DueDate
        AND wad.ScannerId = :scannerId
        AND am.ZoneId = :zoneId `;
  replacements = { scannerId: scannerId, zoneId: zoneId };

  if (userId) {
        whereCondition += ` AND u.Id = :userId `;
        replacements.userId = userId;
      }

  if (priority) {
    whereCondition += ` AND wtd.Priority = :priority `;
    replacements.priority = priority;
  }

  try {
    if (overdueType === "lessThan30Days") {
      whereCondition += ` AND DATEDIFF(NOW(), wtd.DueDate) <= 30`;
    } else if (overdueType === "moreThan30Days") {
      whereCondition += ` AND DATEDIFF(NOW(), wtd.DueDate) > 30`;
    } else {
      return res.status(400).json({
        success: "False",
        message:
          "Invalid overdueType. Use 'lessThan30Days' or 'moreThan30Days'.",
      });
    }

    let query = `
      SELECT count(1) over() as totalCount, wtd.Id as TicketId, am.IpAddress, wad.vulnerability, wad.CpmAssetId, Subject, 
      Description, Priority, DepartmentId, DepartmentName, RequesterEmailId, TechnicianEmailId, 
      RequestType, Resolution, Comment, DueDate
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
      ${whereCondition};
    `;

    const obj = await sequelizeDb.query(query, {
      replacements: {
        scannerId: scannerId,
        zoneId: zoneId,
        priority: priority,
      },
      type: QueryTypes.SELECT,
    });

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: "True",
        message: `Tickets closed ${overdueType}`,
        payload: obj,
        payloadCount: obj.length,
        totalCount: obj[0].totalCount,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No tickets data",
        payload: [],
        payloadCount: 0,
        totalCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:", error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode =
      error.statusCode !== undefined ? error.statusCode : "";
    let errorStack = error.stack !== undefined ? error.stack : "";

    // Log the error details
    loggerObj.writeLogError(
      "getWithinSlaList",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getTotalDetailsWithSLA = async (req, res, next) => {
  let { zoneId, scannerId ,userId} = req.query;
  let whereCondition = ``;

  if (userId) {
        whereCondition += ` AND u.Id = :userId `;
        replacements.userId = userId;
      }
  try {
    let queryMetSLA = `
            SELECT COUNT(wad.TicketId) as Count
            FROM ${workflowTicketDetails} wtd
            INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
            INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
            INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
            WHERE wtd.StatusId IN (3,5)
            AND wtd.TimetoResolve <= wtd.DueDate 
            AND DATEDIFF(NOW(), wtd.UpdatedDate) <= 30 
            AND wad.ScannerId = :scannerId
            AND am.ZoneId = :zoneId
            ${whereCondition};
        `;

    let queryMissedSLA = `
            SELECT COUNT(wad.TicketId) as Count
            FROM ${workflowTicketDetails} wtd
            INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
            INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
            INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
            WHERE wtd.StatusId IN (3,5)
            AND wtd.UpdatedDate > wtd.DueDate 
            AND wad.ScannerId = :scannerId
            AND am.ZoneId = :zoneId
            AND wtd.Priority != 'Normal'\
            ${whereCondition};
        `;

    const metSLAResult = await sequelizeDb.query(queryMetSLA, {
      replacements: { scannerId: scannerId, zoneId: zoneId },
      type: QueryTypes.SELECT,
    });
    const missedSLAResult = await sequelizeDb.query(queryMissedSLA, {
      replacements: { scannerId: scannerId, zoneId: zoneId },
      type: QueryTypes.SELECT,
    });

    const metSLA = metSLAResult.length > 0 ? metSLAResult[0].Count : 0;
    const missedSLA = missedSLAResult.length > 0 ? missedSLAResult[0].Count : 0;
    const total = metSLA + missedSLA;

    // Response structure
    return res.status(200).json({
      success: "True",
      message: "Ticket details with SLA",
      findingUnderSLA: metSLA,
      findingNotUnderSLA: missedSLA,
      totalFindings: total,
    });
  } catch (error) {
    console.log("error is:", error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode =
      error.statusCode !== undefined ? error.statusCode : "";
    let errorStack = error.stack !== undefined ? error.stack : "";

    // Log the error details
    loggerObj.writeLogError(
      "getTotalDetailsWithSLA",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.getTotalFindingByPriority = async (req, res, next) => {
  let { zoneId, scannerId ,userId} = req.query;

  let whereCondition = `WHERE wtd.StatusId IN (3,5)
      AND DATEDIFF(NOW(), wtd.UpdatedDate) <= 30 
      AND wad.ScannerId = :scannerId
      AND am.ZoneId = :zoneId `;

    if (userId) {
      whereCondition += ` AND u.Id = :userId `;
      replacements.userId = userId;
    } 

  try {
    let query = `
        SELECT PriorityData.Priority, COALESCE(COUNT(wad.TicketId), 0) AS Count
        FROM (
          SELECT 'Critical' AS Priority
          UNION
          SELECT 'High' AS Priority
          UNION
          SELECT 'Medium' AS Priority
          UNION
          SELECT 'Low' AS Priority
        ) AS PriorityData
        LEFT JOIN ${workflowTicketDetails} wtd ON wtd.Priority = PriorityData.Priority
        INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
        INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
        INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
        ${whereCondition}
        GROUP BY PriorityData.Priority;
    `;

    const obj = await sequelizeDb.query(query, {
      replacements: { scannerId: scannerId, zoneId: zoneId },
      type: QueryTypes.SELECT,
    });

    const priorities = ["Critical", "High", "Medium", "Low"];
    const formattedPayload = priorities.map((priority) => {
      const priorityObj = obj.find((item) => item.Priority === priority);
      return {
        [priority]: priorityObj ? priorityObj.Count : 0,
      };
    });

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: "True",
        message: "Total Ticket By Priority",
        payload: formattedPayload,
        payloadCount: obj.reduce((acc, item) => acc + item.Count, 0),
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No tickets found",
        payload: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:", error);
    let errorMessage = error.message !== undefined ? error.message : "";
    let errorStatusCode =
      error.statusCode !== undefined ? error.statusCode : "";
    let errorStack = error.stack !== undefined ? error.stack : "";

    // Log the error details for debugging
    loggerObj.writeLogError(
      "getTotalFindingByPriority",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.getPriorityCountByDate = async (req, res, next) => {
  let { zoneId, scannerId, Id ,userId} = req.query;
  let replacements = { scannerId: scannerId, zoneId: zoneId };
  let whereCondition = `WHERE wtd.StatusId IN (3,5)
      AND wad.ScannerId = :scannerId
      AND am.ZoneId = :zoneId`;

  if (Id) {
    whereCondition += ` AND wtd.TicketId = :Id`;
    replacements.Id = Id;
  }

  if (userId) {
      whereCondition += ` AND u.Id = :userId `;
      replacements.userId = userId;
    } 


  try {
    const query = `
        SELECT PriorityData.Priority, COALESCE(COUNT(wad.TicketId), 0) AS Count
        FROM (
          SELECT 'Critical' AS Priority
          UNION
          SELECT 'High' AS Priority
          UNION
          SELECT 'Medium' AS Priority
          UNION
          SELECT 'Low' AS Priority
        ) AS PriorityData
        LEFT JOIN ${workflowTicketDetails} wtd ON wtd.Priority = PriorityData.Priority
        INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
        INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
        INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
        ${whereCondition}
        GROUP BY PriorityData.Priority;
    `;

    const obj = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    const priorities = ["Critical", "High", "Medium", "Low"];
    const formattedPayload = priorities.map((priority) => {
      const priorityObj = obj.find((item) => item.Priority === priority);
      return {
        [priority]: priorityObj ? priorityObj.Count : 0,
      };
    });

    if (obj && obj.length > 0) {
      return res.status(200).json({
        success: "True",
        message: "Total Ticket By Priority",
        payload: formattedPayload,
        payloadCount: obj.reduce((acc, item) => acc + item.Count, 0),
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No tickets found",
        payload: [],
        payloadCount: 0,
      });
    }
  } catch (error) {
    console.log("error is:", error);

    let errorMessage = error.message || "";
    let errorStatusCode = error.statusCode || "";
    let errorStack = error.stack || "";

    // Write error in the log file
    loggerObj.writeLogError(
      "getPriorityCountByDate",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: errorMessage,
    });
  }
};

exports.getClosedTicketsByDate = async (req, res, next) => {
  let { zoneId, scannerId, priority, date ,userId} = req.query;
  let whereCondition = `
    WHERE wtd.StatusId = 5
    AND wad.ScannerId = :scannerId
    AND am.ZoneId = :zoneId
  `;
  let replacements = { zoneId: zoneId, scannerId: scannerId };

  if (userId) {
      whereCondition += ` AND u.Id = :userId `;
      replacements.userId = userId;
    } 


  if (priority) {
    whereCondition += ` AND wtd.Priority = :priority`;
    replacements.priority = priority;
  }

  if (date) {
    whereCondition += ` AND DATE(wtd.UpdatedDate) = :date`;
    replacements.date = date;
  }

  try {
    let query = `
      SELECT DATE(wtd.UpdatedDate) AS UpdatedDate, COUNT(wad.TicketId) AS Count
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
      ${whereCondition}
      GROUP BY DATE(wtd.UpdatedDate);
    `;

    const result = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (result && result.length > 0) {
      const formattedResult = result.map((item) => ({
        date: item.UpdatedDate,
        count: item.Count,
      }));

      return res.status(200).json({
        success: "True",
        message: "Closed tickets count by date",
        payload: formattedResult,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No tickets closed on the given dates",
        payload: [],
      });
    }
  } catch (error) {
    console.error("Error occurred:", error);

    // Log the error with detailed information
    let errorMessage = error.message || "An unexpected error occurred";
    let errorStack = error.stack || "No stack trace available";
    loggerObj.writeLogError(
      "getClosedTicketsByDate",
      errorMessage,
      error.statusCode || 500,
      errorStack
    );

    // Respond with structured error
    return res.status(500).json({
      success: "False",
      error: errorMessage,
    });
  }
};

exports.getClosedTicketsByDateList = async (req, res, next) => {
  let { zoneId, scannerId, priority, date,userId } = req.query;
  let replacements = { scannerId: scannerId, zoneId: zoneId };
  let whereCondition = `
    WHERE wtd.StatusId IN (3, 5)
    AND wad.ScannerId = :scannerId
    AND am.ZoneId = :zoneId
  `;

  if (priority) {
    whereCondition += ` AND wtd.Priority = :priority`;
    replacements.priority = priority;
  }

  if (date) {
    whereCondition += ` AND DATE(wtd.UpdatedDate) = :date`;
    replacements.date = date;
  }

  if (userId) {
      whereCondition += ` AND u.Id = :userId `;
      replacements.userId = userId;
    } 

  try {
    let query = `
      SELECT COUNT(1) OVER() AS totalCount, wtd.Id AS TicketId, am.IpAddress, wad.vulnerability, 
             wad.CpmAssetId, wtd.Subject, wtd.Description, wtd.Priority, 
             wtd.DepartmentId, wd.DepartmentName, wtd.RequesterEmailId, 
             wtd.TechnicianEmailId, wtd.RequestType, wtd.Resolution, 
             wtd.Comment, wtd.DueDate
      FROM ${workflowTicketDetails} wtd
      INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
      INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
      INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
      ${whereCondition};
    `;

    const result = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (result && result.length > 0) {
      return res.status(200).json({
        success: "True",
        message: "Tickets closed by date",
        payload: result,
        payloadCount: result.length,
        totalCount: result[0].totalCount,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No tickets by date",
        payload: [],
        payloadCount: 0,
        totalCount: 0,
      });
    }
  } catch (error) {
    console.error("Error occurred:", error);

    // Log the error with detailed information
    let errorMessage = error.message || "An unexpected error occurred";
    let errorStack = error.stack || "No stack trace available";
    loggerObj.writeLogError(
      "getClosedTicketsByDateList",
      errorMessage,
      error.statusCode || 500,
      errorStack
    );

    // Return structured error response
    return res.status(500).json({
      success: "False",
      error: errorMessage,
    });
  }
};

exports.getViolatedSla = async (req, res, next) => {
  let { zoneId, scannerId, type ,userId,technician} = req.query;
  let replacements = { scannerId: scannerId, zoneId: zoneId,technician };
  let whereCondition = `
    WHERE wtd.DueDate IS NOT NULL
      AND ((wtd.TimetoResolve IS NULL AND NOW() > wtd.DueDate) OR wtd.TimetoResolve > wtd.DueDate)
      AND wad.ScannerId = :scannerId
      AND am.ZoneId = :zoneId
  `;
  if (userId) {
      whereCondition += ` AND u.Id = :userId `;
      replacements.userId = userId;
    } 
  if (technician){
        whereCondition += ` AND  wtd.TechnicianEmailId = :technician` 
        replacements.technician = technician;
    }
  let query = "";

  try {
    switch (type) {
      case "technician":
        query = `
          SELECT 
            SUM(COUNT(wtd.Id)) OVER() AS totalCount,
            COUNT(wtd.Id) AS count,
            wt.Name AS TechnicianName,
            wtd.TechnicianEmailId
          FROM ${workflowTicketDetails} wtd
          INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
          INNER JOIN ${workflowTechnician} wt ON wt.EmailId = wtd.TechnicianEmailId
          INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
          INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
          INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
          ${whereCondition}
          GROUP BY wt.Name, wtd.TechnicianEmailId;
        `;
        break;

      case "priority":
        query = `
          SELECT 
            SUM(COUNT(wtd.Id)) OVER() AS totalCount,
            COUNT(wtd.Id) AS count,
            wtd.Priority AS Priority
          FROM ${workflowTicketDetails} wtd
          INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
          INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
          INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
          INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
          ${whereCondition}
          GROUP BY wtd.Priority;
        `;
        break;

      case "department":
        query = `
          SELECT 
            SUM(COUNT(wtd.Id)) OVER() AS totalCount,
            COUNT(wtd.Id) AS count,
            wd.DepartmentName AS DepartmentName
          FROM ${workflowTicketDetails} wtd
          INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
          INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
          INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
          INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
          ${whereCondition}
          GROUP BY wd.DepartmentName;
        `;
        break;

      case "id":
        query = `
          SELECT 
            COUNT(wtd.Id) AS count
          FROM ${workflowTicketDetails} wtd
          INNER JOIN ${workflowAssetDetails} wad ON wtd.Id = wad.TicketId
          INNER JOIN ${workflowTechnician} wt ON wt.EmailId = wtd.TechnicianEmailId
          INNER JOIN ${cspUser} u ON wtd.RequesterEmailId = u.EmailId
          INNER JOIN ${workflowDepartmentDetails} wd ON wd.Id = wtd.DepartmentId
          INNER JOIN ${assetMaster} am ON am.CpmAssetId = wad.CpmAssetId
          ${whereCondition};
        `;
        break;

      default:
        return res.status(400).json({
          success: "False",
          message:
            "Please provide a valid 'type' query parameter (technician, priority, department, or id).",
        });
    }

    const result = await sequelizeDb.query(query, {
      replacements: { scannerId: scannerId, zoneId: zoneId ,technician},
      type: QueryTypes.SELECT,
    });

    if (result && result.length > 0) {
      return res.status(200).json({
        success: "True",
        message: "Tickets violating SLA fetched successfully.",
        payload: result,
        payloadCount: result.length,
        totalCount: result[0]?.totalCount || 0,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "No tickets found violating SLA.",
        payload: [],
        payloadCount: 0,
        totalCount: 0,
      });
    }
  } catch (error) {
    console.error("Error occurred:", error);

    // Log the error
    loggerObj.writeLogError(
      "getViolatedSla",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );

    // Return a structured error response
    return res.status(500).json({
      success: "False",
      error: error.message || "An unexpected error occurred.",
    });
  }
};
