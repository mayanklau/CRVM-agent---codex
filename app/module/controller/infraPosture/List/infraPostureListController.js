const constant = require("../../../../config/constant");
const loggerObj = require("../../../../core/logger.js");
const sequelize = require("../../../../core/mysql-db.js");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../../../../config/tableAlias.js");
const { connectToAnsibleServer } = require('../../../../core/ansible.js');
const {
  getLatestScanReferenceNumber,
} = require("../../../../helper/getScanNumber.js");

const assetMaster = tableAlias.assetMaster;
const assetInherentRisk = tableAlias.assetInherentRisk;
const crvmEnvScore = tableAlias.crvmEnvScore;
const crvmVulScore = tableAlias.crvmVulScore;
const scannerMaster = tableAlias.scannerMaster;
const scannerRecord = tableAlias.scannerResult;
const auto_discovery_system_stats = tableAlias.auto_discovery_system_stats;
const exploitDbData =tableAlias.exploitDbData;
const ransomwareDataCisa =tableAlias.ransomwareDataCisa;

const { Console } = require("winston/lib/winston/transports/index.js");
const scannerResult=tableAlias.scannerResult;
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
//Scanned Host List Using Pagination
//================================================================================================================================================================================
exports.getMappedScannedHostsList = async (req, res, next) => {
  let { zoneId, scannerId, listType, sortOrder, sortField,hostIp } = req.query;
  let { pageNumber, pageSize } = req.query;

  try {
    const paginationData = await paginationFunc(pageNumber, pageSize);
    const ScanRefNumber = await getLatestScanReferenceNumber(req);
    const cytwinScoreThreshold = await thresholdValue(scannerId);

    let replacements = {
      zoneId,
      scannerId,
      hostIp,
      scanRefNumber: ScanRefNumber,
      cytwinScoreThreshold,
      limit: paginationData.limit,
      offset: paginationData.offset
    };

    let whereCondition = `WHERE am.ZoneId = :zoneId`;
    if (hostIp){
      whereCondition += ` AND am.IpAddress = :hostIp`
    }
    let sortQuery = `ORDER BY cytwinRiskScore DESC`;
    if (sortOrder && sortField) {
      if (sortField.toLowerCase() === "ipaddress") {
        sortQuery = `ORDER BY INET_ATON(am.IpAddress) ${sortOrder}`;
      } else {
        sortQuery = `ORDER BY ${sortField} ${sortOrder}`;
      }
    }

    const countQuery = `
    select count(distinct(sr.CpmAssetId)) as totalCount from ${scannerRecord} sr 
    inner join ${assetMaster} am on am.CpmAssetId=sr.CpmAssetId 
    where am.ZoneId= :zoneId 
    and sr.ScannerId= :scannerId and sr.ScanRefNumber= :scanRefNumber
    `;

    const [{ totalCount }] = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT
    });

    if (!totalCount) {
      return res.status(200).json({
        success: "False",
        payload: [],
        payloadCount: 0,
        netCount: 0
      });
    }

    const dataQuery = `
      SELECT
        am.CpmAssetId,
        am.IpAddress,
        hwd.OSCategory AS OperatingSystem,
        hwd.Department,
        ROUND(env.EnvScore,2) AS environmentScore,
        DATEDIFF(CURDATE(), am.CreatedDate) AS DaysSinceScanned,
        DATE(am.CreatedDate) AS scannedDate,
        ROUND(COALESCE(vulAgg.VulScore, 0),2) AS scannerVulnerabilityScore,
        ROUND(COALESCE(vulAgg.VulDiscoveryScore, 0),2) AS vulnerabilityDiscoveryScore,
        ROUND(
          COALESCE(vulAgg.CytwinRiskScore, assetAgg.CytwinRiskScore),
        2) AS cytwinRiskScore,
        DATE_FORMAT(vulAgg.LastSeen, '%Y-%m-%d') AS OccurrenceDate,
        IF(vulAgg.CpmAssetId IS NULL, 'Unmapped', 'Mapped') AS mappedStatus,
        IF(vulAgg.HasExploit = 1, 'Yes', 'No') AS Exploitability,
        IF(vulAgg.HasRansomware = 1, 'Yes', 'No') AS Ransomware,
        IF(
          COALESCE(vulAgg.CytwinRiskScore, assetAgg.CytwinRiskScore) > :cytwinScoreThreshold,
          'Yes','No'
        ) AS Priority
      FROM ${assetMaster} am
      INNER JOIN ${assetInherentRisk} hwd ON hwd.CpmAssetId = am.CpmAssetId
      INNER JOIN ${crvmEnvScore} env ON env.CpmAssetId = am.CpmAssetId
      LEFT JOIN (
        SELECT
          t.CpmAssetId,
          ROUND(AVG(t.VulScore),2) AS VulScore,
          ROUND(AVG(t.VulDiscoveryScore),2) AS VulDiscoveryScore,
          ROUND(AVG(t.CytwinRiskScore),2) AS CytwinRiskScore,
          MAX(t.CreatedDate) AS LastSeen,
          MAX(t.HasExploit) AS HasExploit,
          MAX(t.HasRansomware) AS HasRansomware
        FROM (
          SELECT
            sr.CpmAssetId,
            sr.Name,
            vs.VulScore,
            vs.VulDiscoveryScore,
            vs.CytwinRiskScore,
            sr.CreatedDate,
            MAX(e.cveID IS NOT NULL) AS HasExploit,
            MAX(r.cveID IS NOT NULL) AS HasRansomware
          FROM ${scannerResult} sr
          INNER JOIN ${crvmVulScore} vs
            ON vs.CpmAssetId = sr.CpmAssetId
           AND vs.Name = sr.Name
           AND vs.ScannerId = sr.ScannerId
           AND vs.ScanRefNumber = sr.ScanRefNumber
          LEFT JOIN ${exploitDbData} e ON e.cveID = sr.CveId
          LEFT JOIN ${ransomwareDataCisa} r ON r.cveID = sr.CveId
          WHERE sr.ScannerId = :scannerId
            AND sr.ScanRefNumber = :scanRefNumber
            AND sr.CveId IS NOT NULL
          GROUP BY sr.CpmAssetId, sr.Name
        ) t
        GROUP BY t.CpmAssetId
      ) vulAgg ON vulAgg.CpmAssetId = am.CpmAssetId
      LEFT JOIN (
        SELECT
          CpmAssetId,
          ROUND(AVG(CytwinRiskScore),2) AS CytwinRiskScore
        FROM ${crvmVulScore}
        WHERE ScannerId = :scannerId
          AND ScanRefNumber = :scanRefNumber
        GROUP BY CpmAssetId
      ) assetAgg ON assetAgg.CpmAssetId = am.CpmAssetId
       ${whereCondition}
      ${sortQuery}
      LIMIT :limit OFFSET :offset
    `;

    const result = await sequelize.query(dataQuery, {
      replacements,
      type: QueryTypes.SELECT
    });

    return res.status(200).json({
      success: "True",
      message: `Total Scanned Hosts List for scanner ${scannerId} is Provided`,
      payload: result,
      payloadCount: result.length,
      netCount: totalCount
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getScannedHostsList",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};

exports.getTotalScannedHostsList = async (req, res, next) => {
  let { zoneId, scannerId, listType, sortOrder, sortField , hostIp} = req.query;
  let { pageNumber, pageSize } = req.query;

  try {
    const paginationData = await paginationFunc(pageNumber, pageSize);
    const ScanRefNumber = await getLatestScanReferenceNumber(req);
    const cytwinScoreThreshold = await thresholdValue(scannerId);

    let replacements = {
      zoneId,
      scannerId,
      scanRefNumber: ScanRefNumber,
      hostIp,
      cytwinScoreThreshold,
      limit: paginationData.limit,
      offset: paginationData.offset
    };

    let whereCondition = `WHERE am.ZoneId = :zoneId`;
    if (hostIp){
      whereCondition += ` AND am.IpAddress = :hostIp`
    }

    let sortQuery = `ORDER BY cytwinRiskScore DESC`;
    if (sortOrder && sortField) {
      if (sortField.toLowerCase() === "ipaddress") {
        sortQuery = `ORDER BY INET_ATON(am.IpAddress) ${sortOrder}`;
      } else {
        sortQuery = `ORDER BY ${sortField} ${sortOrder}`;
      }
    }

    const countQuery = `
      SELECT COUNT(*) AS totalCount
      FROM ${assetMaster} am
      LEFT JOIN (
        SELECT DISTINCT CpmAssetId
        FROM ${scannerResult}
        WHERE ScannerId = :scannerId
          AND ScanRefNumber = :scanRefNumber
          AND CveId IS NOT NULL
      ) vulAgg ON vulAgg.CpmAssetId = am.CpmAssetId
       where am.ZoneId = :zoneId
    `;

    const [{ totalCount }] = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT
    });

    if (!totalCount) {
      return res.status(200).json({
        success: "False",
        payload: [],
        payloadCount: 0,
        netCount: 0
      });
    }

    const dataQuery = `
      SELECT
        am.CpmAssetId,
        am.IpAddress,
        hwd.OSCategory AS OperatingSystem,
        hwd.Department,
        ROUND(env.EnvScore,2) AS environmentScore,
        DATEDIFF(CURDATE(), am.CreatedDate) AS DaysSinceScanned,
        DATE(am.CreatedDate) AS scannedDate,
        ROUND(COALESCE(vulAgg.VulScore, 0),2) AS scannerVulnerabilityScore,
        ROUND(COALESCE(vulAgg.VulDiscoveryScore, 0),2) AS vulnerabilityDiscoveryScore,
        ROUND(
          COALESCE(vulAgg.CytwinRiskScore, assetAgg.CytwinRiskScore),
        2) AS cytwinRiskScore,
        DATE_FORMAT(vulAgg.LastSeen, '%Y-%m-%d') AS OccurrenceDate,
        IF(vulAgg.CpmAssetId IS NULL, 'Unmapped', 'Mapped') AS mappedStatus,
        IF(vulAgg.HasExploit = 1, 'Yes', 'No') AS Exploitability,
        IF(vulAgg.HasRansomware = 1, 'Yes', 'No') AS Ransomware,
        IF(
          COALESCE(vulAgg.CytwinRiskScore, assetAgg.CytwinRiskScore) > :cytwinScoreThreshold,
          'Yes','No'
        ) AS Priority
      FROM ${assetMaster} am
      INNER JOIN ${assetInherentRisk} hwd ON hwd.CpmAssetId = am.CpmAssetId
      INNER JOIN ${crvmEnvScore} env ON env.CpmAssetId = am.CpmAssetId
      LEFT JOIN (
        SELECT
          t.CpmAssetId,
          ROUND(AVG(t.VulScore),2) AS VulScore,
          ROUND(AVG(t.VulDiscoveryScore),2) AS VulDiscoveryScore,
          ROUND(AVG(t.CytwinRiskScore),2) AS CytwinRiskScore,
          MAX(t.CreatedDate) AS LastSeen,
          MAX(t.HasExploit) AS HasExploit,
          MAX(t.HasRansomware) AS HasRansomware
        FROM (
          SELECT
            sr.CpmAssetId,
            sr.Name,
            vs.VulScore,
            vs.VulDiscoveryScore,
            vs.CytwinRiskScore,
            sr.CreatedDate,
            MAX(e.cveID IS NOT NULL) AS HasExploit,
            MAX(r.cveID IS NOT NULL) AS HasRansomware
          FROM ${scannerResult} sr
          INNER JOIN ${crvmVulScore} vs
            ON vs.CpmAssetId = sr.CpmAssetId
           AND vs.Name = sr.Name
           AND vs.ScannerId = sr.ScannerId
           AND vs.ScanRefNumber = sr.ScanRefNumber
          LEFT JOIN ${exploitDbData} e ON e.cveID = sr.CveId
          LEFT JOIN ${ransomwareDataCisa} r ON r.cveID = sr.CveId
          WHERE sr.ScannerId = :scannerId
            AND sr.ScanRefNumber = :scanRefNumber
            AND sr.CveId IS NOT NULL
          GROUP BY sr.CpmAssetId, sr.Name
        ) t
        GROUP BY t.CpmAssetId
      ) vulAgg ON vulAgg.CpmAssetId = am.CpmAssetId
      LEFT JOIN (
        SELECT
          CpmAssetId,
          ROUND(AVG(CytwinRiskScore),2) AS CytwinRiskScore
        FROM ${crvmVulScore}
        WHERE ScannerId = :scannerId
          AND ScanRefNumber = :scanRefNumber
        GROUP BY CpmAssetId
      ) assetAgg ON assetAgg.CpmAssetId = am.CpmAssetId
      ${whereCondition}
      ${sortQuery}
      LIMIT :limit OFFSET :offset
    `;

    const result = await sequelize.query(dataQuery, {
      replacements,
      type: QueryTypes.SELECT
    });

    return res.status(200).json({
      success: "True",
      message: `Total Scanned Hosts List for scanner ${scannerId} is Provided`,
      payload: result,
      payloadCount: result.length,
      netCount: totalCount
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getScannedHostsList",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};




//================================================================================================================================================================================
//Scanned Host Details by Host IP
//================================================================================================================================================================================
exports.getScannedHostDetailsByHostIP = async (req, res, next) => {
  let { zoneId, scannerId, hostIPProvided, sortOrder , sortField} = req.query;
  let replacements = { zoneId: zoneId, scannerId: scannerId };
  if (hostIPProvided) {
    hostIPProvided = hostIPProvided.toString();
    replacements.hostIPProvided = hostIPProvided;
  }
  try {
    let scanRefNumber = await getLatestScanReferenceNumber(req);
    replacements.scanRefNumber = scanRefNumber;
    let sortQuery=``;
    if(sortOrder && sortField){
      sortQuery = `\n ORDER BY ${sortField} ${sortOrder}`
      if(sortField.toLowerCase() === "severity"){
        sortQuery = `\n ORDER BY  CASE Severity
          WHEN 'Critical' THEN 6
          WHEN 'High' THEN 5
          WHEN 'Medium' THEN 4
          WHEN 'Low' THEN 3
          WHEN 'None' THEN 2
          ELSE 1
          END ${sortOrder}`
      }
    }
    let query = `SELECT Count(1) over() totalCount,
      hwd.CpmAssetId,
      hwd.OSCategory as OperatingSystem,
      hwd.Department,
      DATEDIFF(CURDATE(), sr.CreatedDate) AS DaysSinceScanned,
      sr.ScanRequired AS scanRequired,
      DATE(sr.CreatedDate) AS scannedDate,
      sr.Port,
      es.EnvScore AS environmentScore,
      vs.VulScore AS scannerVulnerabilityScore,
      vs.VulDiscoveryScore AS vulnerabilityDiscoveryScore,
      vs.CytwinRiskScore AS cytwinRiskScore
      FROM ${assetMaster} am
      INNER JOIN ${scannerRecord} sr ON sr.CpmAssetId = am.CpmAssetId
      INNER JOIN ${assetInherentRisk} hwd on hwd.CpmAssetId=am.CpmAssetId
      INNER JOIN ${crvmEnvScore} es ON es.CpmAssetId = am.CpmAssetId
      LEFT JOIN ${crvmVulScore} vs ON vs.CpmAssetId = am.CpmAssetId
      INNER JOIN ${scannerMaster} sm ON sm.Id = sr.ScannerId
      WHERE am.ZoneId=:zoneId AND sr.ScannerId=:scannerId AND sr.scanRefNumber=:scanRefNumber 
      AND sr.ScannerId=:scannerId and sr.scanRefNumber=:scanRefNumber AND am.IpAddress =:hostIPProvided 
      ${sortQuery} Limit 1`;
    const result = await sequelize.query(`${query}`, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    if (result.length) {
      return res.status(200).json({
        success: "True",
        message: `Details for Scanned Host for HostIP ${hostIPProvided} for scanner ${scannerId} is Provided`,
        payload: result,
        payloadCount: result.length,
        netCount: result.length,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Details for Scanned Host for HostIP ${hostIPProvided} for scanner ${scannerId} Not Available`,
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
      "getScannedHostDetailsByHostIP",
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
//Scanned Host List - Zone Segmented
//================================================================================================================================================================================
exports.getScannedHostsListAssetReachabilityBased = async (req, res, next) => {
  let { zoneId, scannerId, sortOrder , sortField } = req.query;
  var pageNumber = req.query.pageNumber,
  pageSize = req.query.pageSize;
  var paginationData = await paginationFunc(pageNumber, pageSize);
  let scannerRef = await getLatestScanReferenceNumber(req);
  let replacements = { zoneId: zoneId, scannerId: scannerId,limit: parseInt(paginationData.limit),offset: parseInt(paginationData.offset),scannerRef: scannerRef};
  try {
    let sortQuery=``;
    if(sortOrder && sortField){
      sortQuery = `\n ORDER BY ${sortField} ${sortOrder}`
    }
    let query = `SELECT
        ah.AssetReachability AS AssetReachability,
        GROUP_CONCAT(DISTINCT CONCAT(sr.IpAddress,",",cs.CytwinRiskScore) SEPARATOR '#') AS IpList,DATEDIFF(CURDATE(), sr.CreatedDate) AS DaysSinceScanned,
        sr.ScanRequired AS scanRequired,
        DATE(sr.CreatedDate) AS scannedDate,sr.Port 
        FROM ${scannerRecord} sr
        INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
        INNER JOIN ${assetInherentRisk} ah on ah.CpmAssetId=sr.CpmAssetId
        INNER JOIN ${crvmVulScore} cs ON cs.CpmAssetId=sr.CpmAssetId
        WHERE am.ZoneId=:zoneId AND sr.ScannerId=:scannerId AND sr.ScanRefNumber=:scannerRef AND cs.ScannerId=:scannerId AND cs.ScanRefNumber=:scannerRef
        GROUP BY ah.AssetReachability ${sortQuery}`;
    const result = await sequelize.query(`${query}`, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    result.forEach((element) => {
      let temp = [];
      element.IpList.split("#").forEach((element) => {
        let map = {};
        map["IpAddress"] = element.split(",")[0];
        map["Score"] = element.split(",")[1];
        map["Severity"] = element.split(",")[2];
        temp.push(map);
      });
      element.IpList = temp;
    });
    if (result.length) {
      return res.status(200).json({
        success: "True",
        message: `Total Scanned Hosts List by Asset Reachability for scanner is Provided`,
        payload: result,
        payloadCount: result.length,
        netCount: result[0]["totalCount"],
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Total Scanned Hosts List is Not Provided`,
        payload: [],
        payloadCount: 0,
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
      "getScannedHostsListAssetReachabilityBased",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};
/*
//================================================================================================================================================================================
//Total CMDB Host Net Count
//================================================================================================================================================================================
exports.getCMDBHostNetCount = async (req, res, next) => {
  let { zoneId, scannerId } = req.query;
  let whereCondition = "1=1";
  let replacements = { scannerId: scannerId };
  if (zoneId) {
    whereCondition += " AND am.ZoneId= :zoneId";
    replacements.zoneId = zoneId;
  }
  try {
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    replacements.ScanRefNumber = ScanRefNumber;
    let assetNetCountQuery = `select count(distinct(am.CpmAssetId)) as Count from ${assetMaster} am where ${whereCondition} ;`;
    let assetNetCount = await sequelize.query(`${assetNetCountQuery}`, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    let nonIPAssetNetCountQuery = `select count(distinct(am.CpmAssetId)) as Count from ${assetMaster} am where ${whereCondition} AND am.HostIP IS NULL;`;
    let nonIPAssetNetCount = await sequelize.query(
      `${nonIPAssetNetCountQuery}`,
      { replacements: replacements, type: QueryTypes.SELECT }
    );
    if (assetNetCount.length) {
      return res.status(200).json({
        success: "True",
        message: `Total Scanned Hosts Count for scanner ${scannerId} is Provided`,
        payload: {
          netCount: assetNetCount[0]["Count"],
          nonIPAssetCount: nonIPAssetNetCount[0]["Count"],
          IPAssetCount:
            assetNetCount[0]["Count"] - nonIPAssetNetCount[0]["Count"],
        },
        payloadCount: nonIPAssetNetCount.length,
        //removedAssets: (assetCount[0]["Count"] - result[0]["Count"]),
        netCount: nonIPAssetNetCount.length,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: "Total CMDB Uploaded Hosts Count is Not Provided",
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
      "getCMDBHostNetCount",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};
*/


exports.getSshScannedHostsListByPatches = async (req, res, next) => {
  let { zoneId, scannerId, listType, sortOrder, sortField , hostIp } = req.query;

  let pageNumber = req.query.pageNumber;
  let pageSize = req.query.pageSize;

  try {
    let paginationData = await paginationFunc(pageNumber, pageSize);
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    let cytwinScoreThreshold = await thresholdValue(scannerId);

    let replacements = {
      zoneId,
      scannerId,
      scanRefNumber: ScanRefNumber,
      cytwinScoreThreshold,
      limit: parseInt(paginationData.limit),
      offset: parseInt(paginationData.offset),
      hostIp
    };

    let whereCondition = `WHERE 1 = 1`;
    if(hostIp){
      whereCondition += ` AND ca.IpAddress = :hostIp`
    }

    if (listType === "mapped") {
      whereCondition += ` AND sr.CpmAssetId IS NOT NULL`;
    }

    if (listType === "removed") {
      whereCondition += ` AND sr.CpmAssetId IS NULL`;
    }

    let sortQuery = ``;
    if (sortOrder && sortField) {
      if (sortField.toLowerCase() === "ipaddress") {
        sortQuery = `ORDER BY INET_ATON(ca.IpAddress) ${sortOrder}`;
      } else {
        sortQuery = `ORDER BY ${sortField} ${sortOrder}`;
      }
    }

    let query = `
      SELECT 
        COUNT(1) OVER() AS totalCount,
        am.CpmAssetId,
        ca.IpAddress,
        ca.HostName,
        ca.SerialNumber,
        ca.RequiredPatchCount AS patchCount,
        CASE 
          WHEN ca.RequiredPatchCount > 0 THEN 'Pending'
          ELSE 'Up to Date'
        END AS patchStatus,
        CASE 
          WHEN ca.RequiredPatchCount > 0 THEN 'Yes'
          ELSE 'No'
        END AS patchAvailability,
        CASE
        WHEN LOWER(ca.OsDistribution) LIKE '%windows%' THEN 'Windows'
        ELSE ca.OsDistribution
      END AS OperatingSystem,
        hwd.Department,
        es.EnvScore AS environmentScore,
        ROUND(AVG(vs.VulScore),2) AS scannerVulnerabilityScore,
        ROUND(AVG(vs.VulDiscoveryScore),2) AS vulnerabilityDiscoveryScore,
        ROUND(AVG(vs.CytwinRiskScore),2) AS cytwinRiskScore,
        DATE_FORMAT(sr.CreatedDate, '%Y-%m-%d') AS OccurrenceDate,
        CASE 
          WHEN sr.CveId IN (SELECT cveID FROM vd_exploit_db_data) THEN 'Yes'
          ELSE 'No'
        END AS Exploitability,
        CASE 
          WHEN sr.CveId IN (SELECT cveID FROM vd_ransomware_data_cisa) THEN 'Yes'
          ELSE 'No'
        END AS Ransomware,
        CASE 
          WHEN vs.CytwinRiskScore > :cytwinScoreThreshold THEN 'Yes'
          ELSE 'No'
        END AS Priority
      FROM ${tableAlias.cfAssets} ca

      LEFT JOIN ${assetMaster} am
        ON am.IpAddress = ca.IpAddress
       AND am.ZoneId = :zoneId

      LEFT JOIN ${assetInherentRisk} hwd
        ON hwd.CpmAssetId = am.CpmAssetId

      LEFT JOIN ${crvmEnvScore} es
        ON es.CpmAssetId = am.CpmAssetId

      LEFT JOIN ${crvmVulScore} vs
        ON vs.CpmAssetId = am.CpmAssetId

      LEFT JOIN ${scannerResult} sr
        ON sr.CpmAssetId = am.CpmAssetId
       AND sr.ScannerId = :scannerId
       AND sr.ScanRefNumber = :scanRefNumber

      LEFT JOIN ${scannerMaster} sm
        ON sm.Id = :scannerId

      ${whereCondition}
      GROUP BY ca.IpAddress
      ${sortQuery}
      LIMIT :limit OFFSET :offset
    `;

    const dbResults = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT
    });

    return res.status(200).json({
      success: "True",
      message: "Scanned hosts with Ansible + DB patch details + OS detection",
      payload: dbResults,
      payloadCount: dbResults.length,
      netCount: dbResults.length
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getSshScannedHostsListByPatches",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: error.message });
  }
};





