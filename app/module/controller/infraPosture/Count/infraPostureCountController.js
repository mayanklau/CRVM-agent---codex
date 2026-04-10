const constant = require("../../../../config/constant");
const loggerObj = require("../../../../core/logger.js");
const sequelize = require("../../../../core/mysql-db.js");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../../../../config/tableAlias.js");
const {
  getLatestScanReferenceNumber,
} = require("../../../../helper/getScanNumber.js");

const assetMaster = tableAlias.assetMaster;
const assetInherentRisk = tableAlias.assetInherentRisk;
const crvmEnvScore = tableAlias.crvmEnvScore;
const crvmVulScore = tableAlias.crvmVulScore;
const assetHardware = tableAlias.assetHardware;
const zoneMaster = tableAlias.zoneMaster;
const scannerMaster = tableAlias.scannerMaster;
const cytwinRiskScore = tableAlias.assetCytwinScore;
const assetScoreRecord = tableAlias.envScore;
const hardwareTable = tableAlias.assetHardware;
const vulnerabilityScore = tableAlias.vulnerabilityScore;
const vulnerabilityDisoveryScore = tableAlias.vulnerabilityDiscoveryScore;
const scannerRecord = tableAlias.scannerResult;
const software = tableAlias.assetSoftware;
const riskAcceptanceVulnerabilityTitle =
  tableAlias.riskAcceptanceVulnerabilityTitle;
const auto_discovery_system_stats = tableAlias.auto_discovery_system_stats;
const sequelizeAutoDiscovery = require("../../../../core/mysql-asset-discovery-db.js")

var paginationFunc = async (pageNumber, pageSize) => {
  var limit, offset;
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

//================================================================================================================================================================================
//Total Scanned Host Net Count
//================================================================================================================================================================================
exports.getScannedHostsNetCount = async (req, res, next) => {
  let { zoneId, scannerId } = req.query;
  let replacements = { zoneId: zoneId, scannerId: scannerId };
  try {
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    
    replacements.ScanRefNumber = ScanRefNumber;
    let query1 = `select count(distinct(am.CpmAssetId)) as Count from ${assetMaster} am where am.ZoneId= :zoneId;`;
    let query2 = `select count(distinct(sr.CpmAssetId)) as Count from ${scannerRecord} sr inner join ${assetMaster} am on am.CpmAssetId=sr.CpmAssetId where am.ZoneId= :zoneId and sr.ScannerId= :scannerId and sr.ScanRefNumber= :ScanRefNumber`;
    let query3 = `select count(distinct(am.CpmAssetId)) as Count from ${assetMaster} am WHERE am.ZoneId= :zoneId AND am.CpmAssetId NOT IN (
                SELECT sr.CpmAssetId FROM ${scannerRecord} sr WHERE sr.ScannerId= :scannerId and sr.ScanRefNumber= :ScanRefNumber)`;
    const uploadedAssetCount = await sequelize.query(query1, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    const mappedAssetCount = await sequelize.query(query2, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    const removedAssetCount = await sequelize.query(query3, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    if (uploadedAssetCount.length || mappedAssetCount.length) {
      return res.status(200).json({
        success: "True",
        message: `Total Scanned Hosts Count for scanner ${scannerId} is Provided`,
        payload: {"uploadedAssetCount": uploadedAssetCount[0]["Count"], "mappedAssetCount": mappedAssetCount[0]["Count"], "removedAssetCount": removedAssetCount[0]["Count"]},
        payloadCount: 0,
        netCount: 0,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: "Total Scanned Hosts Count is Not Provided",
        payload: [],
        payloadCount: 0,
        removedAssets: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in the log file
    loggerObj.writeLogError(
      "getScannedHostsNetCount",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};
//================================================================================================================================================================================
//Total Scanned Host Count By OS Type
//================================================================================================================================================================================
exports.getScannedHostsCountByOSType = async (req, res, next) => {
  let { zoneId, scannerId } = req.query;
  try {
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    let query = `SELECT Count(1) AS totalCount,
        COALESCE(CONVERT(SUM(CASE WHEN hw.OsCategory LIKE "%Linux%" THEN 1 ELSE 0 END),UNSIGNED),0) AS Linux,
        COALESCE(CONVERT(SUM(CASE WHEN hw.OSCategory LIKE "%Windows%" THEN 1 ELSE 0 END),UNSIGNED),0) AS Windows,
        COALESCE(CONVERT(SUM(CASE WHEN (hw.OSCategory NOT LIKE "%Windows%" AND hw.OSCategory NOT LIKE "%Linux%") 
        THEN 1 ELSE 0 END),UNSIGNED),0) AS Others from ${assetInherentRisk} hw inner join ${assetMaster} am on am.CpmAssetId=hw.CpmAssetId where am.ZoneId=:zoneId;`;
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    replacements.ScanRefNumber = ScanRefNumber;

    const result = await sequelize.query(`${query}`, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    if (result.length) {
      return res.status(200).json({
        success: "True",
        message: `Total Scanned Hosts Count BY OS Type for scanner ${scannerId} is Provided`,
        payload: result,
        payloadCount: result.length,
        netCount: result.length,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Total Scanned Hosts Count BY OS Type is Not Provided`,
        payload: [],
        payloadCount: 0,
        netCount: result.length,
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in the log file
    loggerObj.writeLogError(
      "getScannedHostsCountByOSType",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};


exports.getSshHostCount = async (req, res) => {
  try {
    const { zoneId } = req.query;

    const assetQuery = `
      SELECT  COUNT(IpAddress) as count
      FROM ${tableAlias.cfAssets}
      WHERE IsActive = 1
    `;

    const assetIps = await sequelize.query(assetQuery, {
      replacements: { zoneId },
      type: QueryTypes.SELECT
    });

    // const discoveryQuery = `
    //   SELECT DISTINCT ipAddress
    //   FROM (
    //     SELECT ip AS ipAddress
    //     FROM ${auto_discovery_system_stats}
    //     WHERE SshActive = 1
    //       AND ip IS NOT NULL
    //   ) t
    // `;

    // const discoveryIps = await sequelizeAutoDiscovery.query(
    //   discoveryQuery,
    //   { type: QueryTypes.SELECT }
    // );

    // const uniqueIps = new Set();

    // assetIps.forEach(r => uniqueIps.add(r.IpAddress));
    // discoveryIps.forEach(r => uniqueIps.add(r.ipAddress));

    
    return res.status(200).json({
      success: true,
      message: "Total Hosts with SSH Enabled",
      payloadCount: { count: assetIps[0].count},
      netCount: assetIps.size
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getSshHostCount",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({
      error: error.message || "Internal server error"
    });
  }
};


