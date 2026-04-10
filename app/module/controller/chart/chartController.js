const constant = require("../../../config/constant");
const loggerObj = require("../../../core/logger.js");
const bcrypt = require("bcryptjs");
const sequelize = require("../../../core/mysql-db.js");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../../../config/tableAlias.js");
const {
  calculateGlobalCIAScrore,
} = require("../../controller/metrics/metricsController.js");
const {
  getLatestScanReferenceNumber,
} = require("../../../helper/getScanNumber.js");

const { result, isArray } = require("underscore");
const assetMaster = tableAlias.assetMaster;
const zoneMaster = tableAlias.zoneMaster;
const scannerMaster = tableAlias.scannerMaster;
const cytwinRiskScore = tableAlias.assetCytwinScore;
const assetScoreRecord = tableAlias.envScore;
const hardwareTable = tableAlias.assetHardware;
const hardwareType = tableAlias.assetHardwareType;
const humanResource = tableAlias.assetHumanResource;
const humanResourceDepartment = tableAlias.assetHumanResourceDepartment;
const vulnerabilityScore = tableAlias.vulnerabilityScore;
const vulnerabilityDisoveryScore = tableAlias.vulnerabilityDiscoveryScore;
const ciaImpactScores = tableAlias.impactCiaScores;
const scannerRecord = tableAlias.scannerResult;
const assetTable = tableAlias.asset;
const software = tableAlias.assetSoftware;
const licenceType = tableAlias.assetLicenseType;
const data = tableAlias.assetData;
const database = tableAlias.assetDatabase;
const databaseType = tableAlias.assetDatabaseType;
const api = tableAlias.assetApi;
const qtrDetails = tableAlias.qtrDetails;
const classification = tableAlias.assetDataClassifiaction;
const riskAcceptanceVulnerabilityTitle =
  tableAlias.riskAcceptanceVulnerabilityTitle;
const auto_discovery_system_stats = tableAlias.auto_discovery_system_stats;
const assetInherentRisk = tableAlias.assetInherentRisk;
const crvmEnvScore = tableAlias.crvmEnvScore;
const crvmVulScore = tableAlias.crvmVulScore;
paginationFunc = async (pageNumber, pageSize) => {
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

/*get details */
exports.getScannerDataGrpBySeverity = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    replacements.ScanRefNumber = ScanRefNumber;

    let query = `select COUNT(CASE WHEN sr.Severity = 'Critical' THEN 1 END) AS "Critical",
        COUNT(CASE WHEN sr.Severity = 'High' THEN 1 END) AS "High",
        COUNT(CASE WHEN sr.Severity = 'Medium' THEN 1 END) AS "Medium",
        COUNT(CASE WHEN sr.Severity = 'Low' THEN 1 END) AS "Low",
        COUNT(CASE WHEN (sr.Severity = 'None' or sr.Severity = 'Unknown' or sr.Severity = 'Negligible') THEN 1 END) AS "Misc",
        DATEDIFF(CURDATE(), sr.CreatedDate) AS DaysSinceScanned,
        sr.ScanRequired AS scanRequired,
        DATE(sr.CreatedDate) AS scannedDate,sr.Port
        from ${scannerRecord} sr inner join ${assetMaster} am on am.CpmAssetId = sr.CpmAssetId
        where am.ZoneId= :zoneId and sr.ScannerId= :scannerId 
        and sr.ScanRefNumber= :ScanRefNumber group by Severity;`;

    const obj = await sequelize.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    let result = [
      {
        Critical: 0,
        High: 0,
        Medium: 0,
        Low: 0,
        Misc: 0,
        totalCount: 0,
      },
    ];
    if (obj && isArray(obj) && obj.length > 0) {
      for (let x in obj) {
        result[0]["Critical"] += parseInt(obj[x]["Critical"]);
        result[0]["High"] += parseInt(obj[x]["High"]);
        result[0]["Medium"] += parseInt(obj[x]["Medium"]);
        result[0]["Low"] += parseInt(obj[x]["Low"]);
        result[0]["Misc"] += parseInt(obj[x]["Misc"]);
      }

      result[0]["totalCount"] =
        result[0]["Critical"] +
        result[0]["High"] +
        result[0]["Medium"] +
        result[0]["Low"] +
        result[0]["Misc"];
    }

    return res.status(200).json({
      result: result,
    });
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "getScannerDataGrpBySeverity",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getScannerDataDetails = async (req, res, next) => {
  try {
    let { zoneId, scannerId, sortOrder, sortField ,hostIp , cveId , vulTitle,severity} = req.query;
    let pageNumber = Number(req.query.pageNumber) || 1;
    let pageSize = Number(req.query.pageSize) || 50;

    if (req.query.fetchAll === 'true') {
      pageNumber = 1;
      pageSize = 10000; 
    }

    const paginationData = await paginationFunc(pageNumber, pageSize);
    const ScanRefNumber = await getLatestScanReferenceNumber(req);
    const cytwinScoreThreshold = await thresholdValue(scannerId);

    let replacements = {
      zoneId,
      scannerId,
      ScanRefNumber,
      hostIp,
      severity,
      vulTitle,
      cveId,
      cytwinScoreThreshold,
      limit: paginationData.limit,
      offset: paginationData.offset,
    };

    let whereCondition = `
      am.ZoneId = :zoneId
      AND nsr.ScannerId = :scannerId
      AND nsr.ScanRefNumber = :ScanRefNumber
    `;
    if (hostIp) {
    whereCondition += ` AND am.IpAddress = :hostIp`;
    replacements.hostIp = hostIp.toString();
  }
  if (vulTitle) {
    whereCondition += ` AND nsr.Name = :vulTitle`;
    replacements.vulTitle = vulTitle.toString();
  }
  if (cveId) {
    whereCondition += ` AND nsr.CveId = :cveId`;
    replacements.cveId = cveId.toString();
  }

    if (severity) {
      if (["misc", "Misc", "MISC"].includes(severity)) {
        whereCondition += `
          AND (nsr.Severity IN ('None','Unknown','Negligible'))
        `;
      } else {
        whereCondition += ` AND nsr.Severity = :severity`;
        replacements.severity = severity;
      }
    }

    let sortQuery = ``;
    if (sortOrder && sortField) {
      if (sortField.toLowerCase() === "severity") {
        sortQuery = `
          ORDER BY CASE nsr.Severity
            WHEN 'Critical' THEN 6
            WHEN 'High' THEN 5
            WHEN 'Medium' THEN 4
            WHEN 'Low' THEN 3
            WHEN 'None' THEN 2
            ELSE 1
          END ${sortOrder}`;
      } else if (sortField.toLowerCase() === "ipaddress") {
        sortQuery = `ORDER BY INET_ATON(nsr.IpAddress) ${sortOrder}`;
      } else {
        sortQuery = `ORDER BY ${sortField} ${sortOrder}`;
      }
    }

    const countQuery = `
      SELECT Count(1) AS totalCount 
      FROM ${scannerRecord} sr
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
    `;

    const countResult = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const totalCount = countResult[0]?.totalCount || 0;

    if (totalCount === 0) {
      return res.status(200).json({
        result: [],
        payloadCount: 0,
        totalCount: [{ Count: 0 }],
      });
    }

    const dataQuery = `
      SELECT
        nsr.CveId,
        nsr.IpAddress,
        nsr.Port,
        nsr.Name AS name,
        nsr.Severity AS severity,
        env.EnvScore AS environmentScore,
        vs.VulDiscoveryScore AS vulnerabilityDiscoveryScore,
        vs.CytwinRiskScore as cytwinRiskScore,
        DATEDIFF(CURDATE(), nsr.CreatedDate) AS DaysSinceScanned,
        DATE(nsr.CreatedDate) AS scannedDate,
        CASE
          WHEN EXISTS (
            SELECT 1 FROM ${tableAlias.exploitDbData} e
            WHERE e.cveID = nsr.CveId
          ) THEN 'Yes'
          ELSE 'No'
        END AS Exploitability,
        CASE
          WHEN EXISTS (
            SELECT 1 FROM ${tableAlias.ransomwareDataCisa} r
            WHERE r.cveID = nsr.CveId
          ) THEN 'Yes'
          ELSE 'No'
        END AS Ransomware,
        CASE
          WHEN vs.CytwinRiskScore > :cytwinScoreThreshold THEN 'Yes'
          ELSE 'No'
        END AS Priority
      FROM ${scannerRecord} nsr
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = nsr.CpmAssetId
      INNER JOIN ${crvmEnvScore} env ON env.CpmAssetId = nsr.CpmAssetId
      INNER JOIN ${crvmVulScore} vs
        ON vs.CpmAssetId = nsr.CpmAssetId
        AND vs.Name = nsr.Name
        AND vs.ScannerId = :scannerId
        AND vs.ScanRefNumber = :ScanRefNumber
      WHERE ${whereCondition}
      ${sortQuery}
      LIMIT :limit OFFSET :offset
    `;

    const result = await sequelize.query(dataQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      result,
      payloadCount: result.length,
      totalCount, 
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getScannerDataDetails",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({
      error: error.message || "",
    });
  }
};
