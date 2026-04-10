const loggerObj = require("../../../core/logger.js");
const tableAlias = require("../../../config/tableAlias.js")
const { QueryTypes } = require('sequelize');
const sequelize = require("../../../core/mysql-db.js");
const getScanNumber = require("../../../helper/getScanNumber.js")
//=============================================================================================================================================================================================
//DB-Aliases
//=============================================================================================================================================================================================
//=============================================================================================================================================================================================
//Zone Context
const zoneMaster = tableAlias.zoneMaster
const zoneScanner = tableAlias.zone_scanner
//Scanner Context
const scannerMaster = tableAlias.scannerMaster
const scannerResultStatusMaster = tableAlias.scannerResultStatusMaster
const scannerResult = tableAlias.scannerResult
//Score Context
const envScore = tableAlias.envScore
const vulnerabilityScore = tableAlias.vulnerabilityScore
const vulnerabilityDiscoveryScore = tableAlias.vulnerabilityDiscoveryScore
const assetCytwinScore = tableAlias.assetCytwinScore
const riskAcceptanceVulnerabilityTitle = tableAlias.riskAcceptanceVulnerabilityTitle
//Asset Context
const assetMaster = tableAlias.assetMaster
const assetSoftware = tableAlias.assetSoftware
const hardwareTable = tableAlias.assetHardware
//Vulnerability Context
const attackTechniqueDataMitre = tableAlias.attackTechniqueDataMitre
const defendTechniqueTactic = tableAlias.defendTechniqueTactic
const attackTechniqueCve = tableAlias.attackTechniqueCve
//ScannerRef Context
const generateNewScanRefId = tableAlias.generateNewScanRefId

const { getLatestScanReferenceNumber } = require("../../../helper/getScanNumber.js");


colNameByScannerId = async (scannerId) => {
    let colName = "Name";
    if (scannerId == 2) { colName = "CveId"; }
    else if (scannerId == 3) { colName = "Title"; }
    return colName
}


//================================================================================================================================================================================
//List of all uploaded data
//================================================================================================================================================================================
exports.listUploadedScannedResult = async (req, res, next) => {
    try {
      let { type } = req.query;
      
      if (!type || !["approve", "reject", "create"].includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid type parameter. Allowed values: 'approve', 'reject', 'create'.",
        });
      }
  
      const statusMap = { approve: 2, reject: 3, create: 1 };
      let whereConditions = ["sr.IsActive = 1"];
      let replacements = { statusId: statusMap[type] };
  
      whereConditions.push("sr.StatusId = :statusId");
  
      let query = `
        SELECT COUNT(1) OVER() AS totalCount,
               sr.ScannerId AS ScannerId,
               sm.ScannerName AS ScannerName,
               sr.ScanRefNumber AS ScanRefNumber,
               am.ZoneId AS ZoneId,
               sr.StatusId AS StatusId,
               srsm.StatusName AS StatusName,
               gsr.EmailId AS EmailId,
               DATE_FORMAT(sr.CreatedDate, '%Y-%m-%d') AS OccurrenceDate
        FROM ${scannerResult} sr
        INNER JOIN ${assetMaster} am ON am.Id = sr.AssetFkId
        INNER JOIN ${scannerMaster} sm ON sm.Id = sr.ScannerId
        INNER JOIN ${scannerResultStatusMaster} srsm ON srsm.Id = sr.StatusId
        INNER JOIN ${generateNewScanRefId} gsr ON gsr.Id = sr.ScanRefNumber
        WHERE ${whereConditions.join(" AND ")}
        GROUP BY CONCAT(sr.ScannerId, ",", am.ZoneId, ",", sr.ScanRefNumber);
      `;
  
      const result = await sequelize.query(query, {
        type: QueryTypes.SELECT,
        replacements,
      });
  
      if (result.length > 0) {
        return res.status(200).json({
          success: true,
          message: "Providing the Uploaded Scanner Result Data",
          payload: result,
          payloadCount: result.length,
          netCount: result[0].totalCount || 0,
        });
      }
  
      return res.status(200).json({
        success: false,
        message: "No Uploaded Scanner Result Data available",
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
  
    } catch (error) {
      loggerObj.writeLogError(
        "listUploadedScannedResult",
        error.message || "Unknown error",
        error.statusCode || 500,
        error.stack || "No stack trace available"
      );
  
      return res.status(500).json({
        error: error.message || "Server error",
      });
    }
  }; 

//================================================================================================================================================================================
//Approve/Reject uploaded scanner data
//================================================================================================================================================================================
exports.approveRejectUploadScannerResult = async (req, res, next) => {
    try {
      let { zoneId, scannerId, type } = req.query;
        
      let ScanRefNumber = await getLatestScanReferenceNumber(req);
  
      const statusMap = { approve: 2, reject: 3 };
      let replacements = {
        scannerId,
        zoneId,
        statusId: statusMap[type],
        ScanRefNumber
      };
  
      let query = `
        UPDATE ${scannerResult} sr
        INNER JOIN ${assetMaster} am ON am.Id = sr.AssetFkId
        SET sr.StatusId = :statusId
        WHERE sr.IsActive = 1
          AND sr.ScannerId = :scannerId
          AND am.ZoneId = :zoneId
          AND sr.ScanRefNumber = :ScanRefNumber
      `;
  
      const [result] = await sequelize.query(query, {
        type: QueryTypes.UPDATE,
        replacements,
      });
  
      if (result > 0) {
        return res.status(200).json({
          success: true,
          message: "Update successful",
          updatedRecords: result,
        });
      }
  
      return res.status(404).json({
        success: false,
        message: "No records found to update",
        updatedRecords: 0,
      });
  
    } catch (error) {
      loggerObj.writeLogError(
        "approveRejectUploadScannerResult",
        error.message || "Unknown error",
        error.statusCode || 500,
        error.stack || "No stack trace available"
      );
  
      return res.status(500).json({
        error: error.message || "Server error",
      });
    }
  };
  
//===================================================================================================================
//Preview Uploaded Scanner Data Before  Approval/Rejection
//===================================================================================================================
exports.previewUploadedRecords = async (req, res, next) => {
    try {
      let { zoneId, scannerId, pageNumber, pageSize } = req.query;
  
      let paginationData = await paginationFunc(pageNumber, pageSize);
      
      let ScanRefNumber = await getLatestScanReferenceNumber(req);
      let query = `
        SELECT COUNT(1) OVER() AS totalCount, sr.*
        FROM ${scannerResult} sr
        INNER JOIN ${assetMaster} am ON am.Id = sr.AssetFkId
        WHERE sr.ScannerId = :scannerId 
          AND am.ZoneId = :zoneId 
          AND sr.ScanRefNumber = :ScanRefNumber
        LIMIT :limit OFFSET :offset
      `;
  
      const result = await sequelize.query(query, {
        type: QueryTypes.SELECT,
        replacements: {
          scannerId,
          zoneId,
          ScanRefNumber,
          limit: paginationData.limit,
          offset: paginationData.offset,
        },
      });
  
      if (result.length > 0) {
        return res.status(200).json({
          success: true,
          message: "Uploaded records fetched successfully",
          payload: result,
          payloadCount: result.length,
          netCount: result[0]?.totalCount || 0,
        });
      } else {
        return res.status(404).json({
          success: false,
          message: "No uploaded records found",
          payload: [],
          payloadCount: 0,
          netCount: 0,
        });
      }
    } catch (error) {
      loggerObj.writeLogError(
        "previewUploadedRecords",
        error.message || "Unknown error",
        error.statusCode || 500,
        error.stack || "No stack trace available"
      );
  
      return res.status(500).json({
        error: "Internal server error",
      });
    }
  };
  