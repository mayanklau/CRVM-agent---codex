const constant = require("../../../config/constant");
const loggerObj = require("../../../core/logger.js");
const bcrypt = require("bcryptjs");
const sequelize = require("../../../core/mysql-db.js");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../../../config/tableAlias.js");
const getScanNumber = require("../../../helper/getScanNumber.js");
const {
  calculateGlobalCIAScrore,
} = require("../../controller/metrics/metricsController.js");
const {
  getLatestScanReferenceNumber,
} = require("../../../helper/getScanNumber.js");
const thresholdCytwinRiskScore = constant.thresholdCytwinRiskScore;
const { result } = require("underscore");
const { info } = require("winston");
const assetMaster = tableAlias.assetMaster;
const assetInherentRisk = tableAlias.assetInherentRisk;
const crvmEnvScore = tableAlias.crvmEnvScore;
const crvmVulScore = tableAlias.crvmVulScore;
const cytwinRiskScore = tableAlias.assetCytwinScore;
const hardwareTable = tableAlias.assetHardware;
const scannerRecord = tableAlias.scannerResult;
const data = tableAlias.assetData;
const qtrDetails = tableAlias.qtrDetails;
const classification = tableAlias.assetDataClassifiaction;
const riskAcceptanceVulnerabilityTitle =
  tableAlias.riskAcceptanceVulnerabilityTitle;
const workflowAssetDetails = tableAlias.workflowAssetDetails;
const workflowTicketDeatils = tableAlias.workflowTicketDetails;
const auto_discovery_system_stats = tableAlias.auto_discovery_system_stats;
const scannerResult = tableAlias.scannerResult;
const scannerMaster = tableAlias.scannerMaster;
const exploitDbData = tableAlias.exploitDbData;
const ransomwareDataCisa = tableAlias.ransomwareDataCisa;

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

colNameByScannerId = async (scannerId) => {
  let colName = "Name";
  if (scannerId == 2) {
    colName = "CveId";
  } else if (scannerId == 3) {
    colName = "Title";
  }
  return colName;
};

exports.getAssetInfoParams = async (req, res, next) => {
  try {
    let result = {};
    let columns = await sequelize.query(
      `SELECT TABLE_NAME,COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME IN ("${assetInherentRisk}","${assetMaster}")`,
      {
        type: QueryTypes.SELECT,
      }
    );
    const columnList = columns.map((value) => ({
      table: value["TABLE_NAME"],
      column: value["COLUMN_NAME"],
    }));
    for (const element of columnList) {
      let validValues = await sequelize.query(
        `SELECT DISTINCT ${element.column} FROM ${element.table}`,
        {
          type: QueryTypes.SELECT,
        }
      );
      let distinctValues = validValues.map((value) => value[element.column]);
      result[element.column] = distinctValues;
    }
    if (result) {
      return res.status(200).json({
        success: "True",
        message: `Asset Info Parameters are provided`,
        payload: result,
        payloadCount: Object.keys(result).length,
        netCount: 0,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Asset Info Parameters are not present`,
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    console.error("Error in getAssetInfoParams:", error);

    loggerObj.writeLogError(
      "getAssetInfoParams",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};
exports.getAssetInfoByType = async (req, res, next) => {
  let {
    assetId,
    IpAddress,
    zoneId,
    scannerId,
    pageNumber,
    pageSize,
    type,
    sortOrder,
    sortField,
  } = req.query;
  let { infoParameter } = req.params;

  let paginationData = await paginationFunc(pageNumber, pageSize);
  let ScanRefNumber = await getLatestScanReferenceNumber(req);
  let whereCondition = `WHERE am.IsActive = 1 AND am.ZoneId = :zoneId AND am.IpAddress IS NOT NULL`;
  let replacements = {
    zoneId: zoneId,
    scannerId: scannerId,
    ScanRefNumber: ScanRefNumber,
    limit: parseInt(paginationData.limit),
    offset: parseInt(paginationData.offset),
  };
  let addedConstraint = ``;
  if (IpAddress) {
    whereCondition += ` AND am.IpAddress = :IpAddress`;
    replacements.IpAddress = IpAddress;
  }
  if (assetId) {
    whereCondition += ` AND am.CpmAssetId = :assetId`;
    replacements.assetId = assetId;
  }
  if (type) {
    if (infoParameter === "AssetComplexity") {
      addedConstraint = `\n ORDER BY FIELD(hwd.AssetComplexity, 'Critical', 'High', 'Medium', 'Low', 'Very Low') `;
    }
    if (
      infoParameter == "IpAddress" ||
      infoParameter == "SerialNumber" ||
      infoParameter == "HostName" ||
      infoParameter == "ZoneId"
    ) {
      whereCondition += ` AND am.${infoParameter} = :type`;
    } else {
      whereCondition += ` AND hwd.${infoParameter} = :type`;
    }
    replacements.type = type;
  }
  let sortQuery = ``;
  if (sortOrder && sortField) {
    sortQuery = `\n ORDER BY ${sortField} ${sortOrder}`;
  }
   else if (sortField.toLowerCase() === "ipaddress"){
        sortQuery = `\n ORDER BY INET_ATON(am.IpAddress) ${sortOrder}`
      }

  try {
    let query = `SELECT 
      COUNT(1) OVER() totalCount,
      am.CpmAssetId, 
      GROUP_CONCAT(nsr.Name) AS Name,
      am.IpAddress,
      hwd.HardwareType,
      am.SerialNumber,
      am.MACAddress,
      hwd.Barcode,
      hwd.QRcode,
      hwd.Description, 
      hwd.UserInteraction,
      hwd.PhysicalLocation,
      hwd.AssetLocation,
      hwd.PrivilegesRequired,
      hwd.SystemType,
      hwd.LicenseType AS LicenseInformation,
      hwd.ComplianceStatus, 
      hwd.HardwareConfiguration,
      hwd.SoftwareConfiguration,
      hwd.Department,
      hwd.BusinessUnits,
      hwd.Environment,
      hwd.SupplyChainCategory,
      hwd.AssetOwner AS AssignedUser,
      hwd.WarrantExpiryDate,
      hwd.VendorName, 
      hwd.ConfidentialityValue AS ConfidentialityCIA,
      hwd.IntegrityValue AS IntegrityCIA,
      hwd.AvailabilityValue AS AvailabilityCIA,
      hwd.ApiConfidentiality,
      hwd.ApiIntegrity,
      hwd.ApiAvailability,
      hwd.DataConfidentiality,
      hwd.DataAvailability,
      hwd.DataIntegrity,
      hwd.DbConfidentiality,
      hwd.DbIntegrity,
      hwd.DbAvailability,
      hwd.MaintenanceSchedule,
      env.AssetCIAScore AS AssetImpact,
      env.DataCIAScore AS DataImpact, 
      env.DatabaseCIAScore AS DatabaseImpact, 
      env.APICIAScore AS APIImpact,
      CASE 
          WHEN rs.CytwinRiskScore >= 6.5 THEN 'Critical'
          WHEN rs.CytwinRiskScore >= 5.5 AND rs.CytwinRiskScore < 6.5 THEN 'High'
          WHEN rs.CytwinRiskScore >= 4 AND rs.CytwinRiskScore < 5.5 THEN 'Medium'
          WHEN rs.CytwinRiskScore < 4 THEN 'Low'
          ELSE 'Unknown'
      END AS Severity,
      rs.CytwinRiskScore AS CyTwinRiskScore,
      rs.VulDiscoveryScore AS VulDiscoveryScore, 
      env.EnvScore AS AssetScore
      FROM ${assetInherentRisk} hwd
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = hwd.CpmAssetId
      INNER JOIN ${scannerRecord} nsr ON nsr.CpmAssetId = am.CpmAssetId
      LEFT JOIN ${crvmVulScore} rs ON rs.CpmAssetId = nsr.CpmAssetId
      INNER JOIN ${crvmEnvScore} env ON env.CpmAssetId = nsr.CpmAssetId
      ${whereCondition}
      AND nsr.ScannerId = :scannerId
      AND nsr.ScanRefNumber = :ScanRefNumber
      AND rs.ScannerId = :scannerId
      AND rs.ScanRefNumber = :ScanRefNumber
      GROUP BY am.CpmAssetId ${addedConstraint} ${sortQuery}
      LIMIT :limit OFFSET :offset;`;
    const result = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });
    if (result.length) {
      return res.status(200).json({
        success: "True",
        message: `Details for ${infoParameter} is provided`,
        payload: result,
        payloadCount: result.length,
        netCount: result[0]["totalCount"],
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Details for ${infoParameter} is not present`,
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    console.error("Error in getAssetInfoByType:", error);

    loggerObj.writeLogError(
      "getAssetInfoByType",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};

exports.getPreviousQuarterDetails = async (req, res) => {
  try {
    // Query to fetch previous quarter values
    const query = `
      SELECT 
        PreviousCritical AS Critical, 
        PreviousHigh AS High, 
        PreviousMedium AS Medium, 
        PreviousLow AS Low
      FROM ${qtrDetails} qd;
    `;

    // Execute the query
    const previousQuarterDetails = await sequelize.query(query, {
      type: QueryTypes.SELECT,
    });

    if (!previousQuarterDetails.length) {
      return res.status(404).json({ message: "No data found" });
    }

    // Sum the values
    const totalCritical = previousQuarterDetails.reduce(
      (sum, row) => sum + row.Critical,
      0
    );
    const totalHigh = previousQuarterDetails.reduce(
      (sum, row) => sum + row.High,
      0
    );
    const totalMedium = previousQuarterDetails.reduce(
      (sum, row) => sum + row.Medium,
      0
    );
    const totalLow = previousQuarterDetails.reduce(
      (sum, row) => sum + row.Low,
      0
    );
    const total = totalCritical + totalHigh + totalMedium + totalLow;

    // Calculate percentages
    const criticalPercentage = (totalCritical / total) * 100;
    const highPercentage = (totalHigh / total) * 100;
    const mediumPercentage = (totalMedium / total) * 100;
    const lowPercentage = (totalLow / total) * 100;

    // Send the response
    res.json({
      Critical: criticalPercentage.toFixed(2),
      High: highPercentage.toFixed(2),
      Medium: mediumPercentage.toFixed(2),
      Low: lowPercentage.toFixed(2),
    });
  } catch (error) {
    console.error("Error fetching previous quarter details:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.getLastQuarterDetails = async (req, res) => {
  try {
    // Query to fetch last quarter values
    const query = `
      SELECT 
        LastCritical AS Critical, 
        LastHigh AS High, 
        LastMedium AS Medium, 
        LastLow AS Low
      FROM ${qtrDetails} qd;
    `;

    // Execute the query
    const lastQuarterDetails = await sequelize.query(query, {
      type: QueryTypes.SELECT,
    });

    if (!lastQuarterDetails.length) {
      return res.status(404).json({ message: "No data found" });
    }

    // Sum the values
    const totalCritical = lastQuarterDetails.reduce(
      (sum, row) => sum + row.Critical,
      0
    );
    const totalHigh = lastQuarterDetails.reduce(
      (sum, row) => sum + row.High,
      0
    );
    const totalMedium = lastQuarterDetails.reduce(
      (sum, row) => sum + row.Medium,
      0
    );
    const totalLow = lastQuarterDetails.reduce((sum, row) => sum + row.Low, 0);
    const total = totalCritical + totalHigh + totalMedium + totalLow;

    // Calculate percentages
    const criticalPercentage = (totalCritical / total) * 100;
    const highPercentage = (totalHigh / total) * 100;
    const mediumPercentage = (totalMedium / total) * 100;
    const lowPercentage = (totalLow / total) * 100;

    // Send the response
    res.json({
      Critical: criticalPercentage.toFixed(2),
      High: highPercentage.toFixed(2),
      Medium: mediumPercentage.toFixed(2),
      Low: lowPercentage.toFixed(2),
    });
  } catch (error) {
    console.error("Error fetching last quarter details:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.quarteryTrendData = async (req, res, next) => {
  try {
    const { zoneId, scannerId, quarter } = req.query;
    const scannerRef = await getLatestScanReferenceNumber(req);
    const colName = await colNameByScannerId(scannerId);
    const cytwinScoreThreshold = await thresholdValue(scannerId);
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    let startDate, endDate;

    let effectiveQuarter = parseInt(quarter) || Math.ceil(currentMonth / 3);

    const quarterDates = {
      1: [`${currentYear}-01-01`, `${currentYear}-03-31`],
      2: [`${currentYear}-04-01`, `${currentYear}-06-30`],
      3: [`${currentYear}-07-01`, `${currentYear}-09-30`],
      4: [`${currentYear}-10-01`, `${currentYear}-12-31`],
    };

    if (!quarterDates[effectiveQuarter]) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid quarter value. Please provide a value between 1 and 4.",
      });
    }

    [startDate, endDate] = quarterDates[effectiveQuarter];

    const whereCondition = `WHERE sr.IsActive = 1 AND sr.ScannerId=:scannerId AND sr.ScanRefNumber=:scannerRef AND am.ZoneId=:zoneId`;
    const replacements = { scannerId, scannerRef, zoneId };

    const hostIpQuery = `
      SELECT DISTINCT am.HostIP AS IpAddress
      FROM ${scannerRecord} sr
      INNER JOIN ${assetMaster} am ON am.Id = sr.CpmAssetId
      INNER JOIN ${cytwinRiskScore} rsd ON rsd.CpmAssetId = sr.CpmAssetId
      ${whereCondition}
      AND rsd.cytwinRiskScore >= :cytwinScoreThreshold
      AND am.HostIP NOT IN (
        SELECT am.HostIP FROM ${assetMaster} am
        INNER JOIN ${hardwareTable} hwd ON hwd.CpmAssetId = am.Id
        WHERE am.ZoneId=:zoneId AND hwd.IsException=1
        AND hwd.IpRiskAcceptanceScannerId=:scannerId
        AND CURDATE() BETWEEN hwd.IpStartDate AND hwd.IpExpiryDate
      );
    `;

    replacements.cytwinScoreThreshold = cytwinScoreThreshold;

    const hostIpResults = await sequelize.query(hostIpQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });

    if (hostIpResults.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No valid HostIP combinations found.",
        data: { totalCount: 0, closedCount: 0, reductionPercentage: 0 },
      });
    }

    const ipAddressList = `(${hostIpResults
      .map((row) => `\"${row.IpAddress}\"`)
      .join(",")})`;

    const totalQuery = `
      SELECT COUNT(DISTINCT(CONCAT(sr.${colName}, ",", sr.IpAddress))) AS Count
      FROM ${scannerRecord} sr
      INNER JOIN ${assetMaster} am ON am.Id = sr.CpmAssetId
      ${whereCondition}
      AND sr.IpAddress IN ${ipAddressList}
      AND CONCAT(sr.${colName}, ",", sr.IpAddress) NOT IN (
        SELECT CONCAT(rskd.VulnerabilityTitle, ",", am.HostIP)
        FROM ${riskAcceptanceVulnerabilityTitle} rskd
        INNER JOIN ${assetMaster} am ON am.Id = rskd.CpmAssetId
        ${whereCondition} AND CURDATE() BETWEEN rskd.StartDate AND rskd.ExpiryDate
      );
    `;

    const totalResults = await sequelize.query(totalQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });
    const totalCount = totalResults[0]?.Count || 0;

    if (totalCount === 0) {
      return res.status(200).json({
        success: true,
        message: "No valid combinations found for calculation.",
        data: { totalCount: 0, closedCount: 0, reductionPercentage: 0 },
      });
    }

    const closedQuery = `
      SELECT COUNT(DISTINCT(CONCAT(sr.${colName}, ",", sr.IpAddress))) AS Count
      FROM ${scannerRecord} sr
      INNER JOIN ${assetMaster} am ON am.Id = sr.CpmAssetId
      INNER JOIN ${workflowAssetDetails} wad ON wad.CpmAssetId = sr.CpmAssetId
      INNER JOIN ${workflowTicketDeatils} wtd ON wtd.Id = wad.TicketId
      ${whereCondition}
      AND wtd.StatusId IN (3,5)
      AND wtd.CreatedDate BETWEEN :startDate AND :endDate
      AND CONCAT(sr.${colName},",",sr.IpAddress) = CONCAT(wad.vulnerability,",",sr.IpAddress)
      AND sr.IpAddress IN ${ipAddressList}
      AND CONCAT(sr.${colName}, ",", sr.IpAddress) NOT IN (
        SELECT CONCAT(rskd.VulnerabilityTitle, ",", am.HostIP)
        FROM ${riskAcceptanceVulnerabilityTitle} rskd
        INNER JOIN ${assetMaster} am ON am.Id = rskd.CpmAssetId
        ${whereCondition} AND CURDATE() BETWEEN rskd.StartDate AND rskd.ExpiryDate
      );
    `;

    replacements.startDate = startDate;
    replacements.endDate = endDate;

    const closedResults = await sequelize.query(closedQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });
    const closedCount = closedResults[0]?.Count || 0;

    const reductionPercentage = ((closedCount / totalCount) * 100).toFixed(2);

    return res.status(200).json({
      success: true,
      message: "Data fetched successfully.",
      data: { totalCount, closedCount, reductionPercentage },
    });
  } catch (error) {
    console.error("Error in quarteryTrendData:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getDataCountByType = async (req, res, next) => {
  try {
    let { zoneId, IpAddress, assetId } = req.query;
    let { type } = req.params;
    let { pageNumber, pageSize } = req.query;

    let paginationData = await paginationFunc(pageNumber, pageSize);

    let whereCondition = `WHERE s.IsActive = 1`;
    let replacements = {};

    if (zoneId) {
      whereCondition += ` AND am.ZoneId = :zoneId`;
      replacements.zoneId = zoneId;
    }
    if (IpAddress) {
      whereCondition += ` AND ah.IpAddress = :IpAddress`;
      replacements.IpAddress = IpAddress;
    }
    if (assetId) {
      whereCondition += ` AND am.Id = :assetId`;
      replacements.assetId = assetId;
    }
    if (type) {
      whereCondition += ` AND ct.Name = :type`;
      replacements.type = type;
    }

    const query = `
      SELECT ct.Name as DataClassification, COUNT(*) as count 
      FROM ${data}
      LEFT JOIN ${classification} ct ON ct.Id = ${data}.Classification
      ${whereCondition}
      GROUP BY Classification
      LIMIT :limit OFFSET :offset;
    `;

    const obj = await sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements: {
        ...replacements,
        limit: paginationData.limit,
        offset: paginationData.offset,
      },
    });

    return res.status(200).json({ result: obj, payloadCount: obj.length });
  } catch (error) {
    console.error("Error in getDataCountByType:", error);
    loggerObj.writeLogError(
      "getDataCountByType",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );

    return res.status(500).json({ error: error.message || "" });
  }
};

exports.getscoreOptions = async (req, res) => {
  try {
    const options = [
      {
        name: "High",
        children: [
          {
            name: "Sensitive",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
          {
            name: "Confidential",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
          {
            name: "Restricted",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
          {
            name: "Public",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
        ],
      },
      {
        name: "Medium",
        children: [
          {
            name: "Sensitive",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
          {
            name: "Confidential",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
          {
            name: "Restricted",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
          {
            name: "Public",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
        ],
      },
      {
        name: "Low",
        children: [
          {
            name: "Sensitive",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
          {
            name: "Confidential",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
          {
            name: "Restricted",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
          {
            name: "Public",
            children: [
              { name: "Very High" },
              { name: "High" },
              { name: "Medium" },
              { name: "Low" },
              { name: "Very Low" },
            ],
          },
        ],
      },
    ];

    res.status(200).json({ options });
  } catch (error) {
    console.error("Error in getAssetWeightOptions:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.presentQuater = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let scanRefNumber = await getLatestScanReferenceNumber(req);
    let cytwinScoreThreshold = await thresholdValue(scannerId);
    let whereCondition = `WHERE vl.IsActive = 1 AND vl.ScanRefNumber = :scanRefNumber AND am.HostIP IS NOT NULL`;

    if (zoneId) whereCondition += ` AND am.ZoneId = :zoneId`;
    if (scannerId) whereCondition += ` AND vl.ScannerId = :scannerId`;

    let colName = scannerId == 3 ? "Title" : "Name";

    let severityQuery =
      scannerId == 1 || scannerId == 3
        ? `WITH DistinctSeverityCounts AS (
            SELECT CONCAT(vl.${colName}, ",", vl.IpAddress) AS nameIP,
                   MAX(CASE WHEN vl.severity = 'Critical' THEN 1 ELSE 0 END) AS Critical,
                   MAX(CASE WHEN vl.severity = 'High' THEN 1 ELSE 0 END) AS High,
                   MAX(CASE WHEN vl.severity = 'Medium' THEN 1 ELSE 0 END) AS Medium,
                   MAX(CASE WHEN vl.severity = 'Low' THEN 1 ELSE 0 END) AS Low,
                   MAX(CASE WHEN vl.severity = 'Negligible' THEN 1 ELSE 0 END) AS Negligible,
                   MAX(CASE WHEN vl.severity = 'Unknown' THEN 1 ELSE 0 END) AS Unknown
            FROM ${scannerRecord} vl
            INNER JOIN ${assetMaster} am ON am.Id = vl.CpmAssetId
            ${whereCondition}
            GROUP BY vl.${colName}, vl.IpAddress
        )
        SELECT SUM(Critical) AS Critical, SUM(High) AS High, SUM(Medium) AS Medium, 
               SUM(Low) AS Low, SUM(Negligible) AS Negligible, SUM(Unknown) AS Unknown
        FROM DistinctSeverityCounts;`
        : `SELECT SUM(CASE WHEN vl.severity = 'Critical' THEN 1 ELSE 0 END) AS Critical,
                SUM(CASE WHEN vl.severity = 'High' THEN 1 ELSE 0 END) AS High,
                SUM(CASE WHEN vl.severity = 'Medium' THEN 1 ELSE 0 END) AS Medium,
                SUM(CASE WHEN vl.severity = 'Low' THEN 1 ELSE 0 END) AS Low,
                SUM(CASE WHEN vl.severity = 'Negligible' THEN 1 ELSE 0 END) AS Negligible,
                SUM(CASE WHEN vl.severity = 'Unknown' THEN 1 ELSE 0 END) AS Unknown
         FROM ${scannerRecord} vl 
         INNER JOIN ${assetMaster} am ON am.Id = vl.CpmAssetId
         ${whereCondition};`;

    let severityResults = await sequelize.query(severityQuery, {
      type: QueryTypes.SELECT,
      replacements: { zoneId, scannerId, scanRefNumber },
    });

    let result = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
      Negligible: 0,
      Unknown: 0,
    };

    const aesIPList = await sequelize.query(
      `SELECT hwd.IpAddress FROM ${hardwareTable} hwd
       INNER JOIN ${assetMaster} am ON am.Id = hwd.CpmAssetId
       INNER JOIN ${cytwinRiskScore} rsd ON rsd.CpmAssetId = hwd.CpmAssetId
       WHERE am.ZoneId = :zoneId AND rsd.ScanRefNumber = :scanRefNumber 
             AND rsd.ScannerId = :scannerId AND rsd.CytwinRiskScore >= :cytwinScoreThreshold 
             AND hwd.IpAddress NOT IN (
                 SELECT hwd.IpAddress FROM ${hardwareTable} hwd
                 INNER JOIN ${assetMaster} am ON am.Id = hwd.CpmAssetId
                 WHERE hwd.isException = 1 AND am.ZoneId = :zoneId 
                       AND hwd.IpRiskAcceptanceScannerId = 1 
                       AND CURDATE() BETWEEN hwd.IpStartDate AND hwd.IpExpiryDate
             );`,
      {
        type: QueryTypes.SELECT,
        replacements: {
          zoneId,
          scanRefNumber,
          scannerId,
          cytwinScoreThreshold,
        },
      }
    );

    if (aesIPList.length > 0) {
      const ipListFinal = aesIPList
        .map((item) => `'${item.IpAddress}'`)
        .join(",");
      let query =
        scannerId == 1 || scannerId == 3
          ? `SELECT ns.severity, COUNT(DISTINCT CONCAT(ns.${colName}, ",", ns.IpAddress)) AS count 
           FROM ${scannerRecord} ns INNER JOIN ${assetMaster} am ON am.Id = ns.CpmAssetId
           WHERE am.ZoneId = :zoneId AND ns.ScannerId = :scannerId 
                 AND ns.ScanRefNumber = :scanRefNumber AND ns.IpAddress IN (${ipListFinal})
           GROUP BY ns.severity;`
          : `SELECT ns.severity, COUNT(DISTINCT CONCAT(ns.CveId, ",", ns.IpAddress)) AS count 
           FROM ${scannerRecord} ns INNER JOIN ${assetMaster} am ON am.Id = ns.CpmAssetId
           WHERE am.ZoneId = :zoneId AND ns.ScannerId = :scannerId 
                 AND ns.ScanRefNumber = :scanRefNumber AND ns.IpAddress IN (${ipListFinal})
           GROUP BY ns.severity;`;

      const rawResult = await sequelize.query(query, {
        type: QueryTypes.SELECT,
        replacements: { zoneId, scannerId, scanRefNumber },
      });

      rawResult.forEach((row) => {
        result[row.severity] = parseInt(row.count);
      });
    }

    const totalCount = Object.values(severityResults[0] || {}).reduce(
      (a, b) => a + parseInt(b || 0),
      0
    );

    const calculatePercentage = (difference, base) =>
      base === 0 || totalCount === 0
        ? 0
        : ((difference / base) * 100).toFixed(2);

    const finalResult = {
      Critical: calculatePercentage(
        severityResults[0]?.Critical - result.Critical,
        severityResults[0]?.Critical
      ),
      High: calculatePercentage(
        severityResults[0]?.High - result.High,
        severityResults[0]?.High
      ),
      Medium: calculatePercentage(
        severityResults[0]?.Medium - result.Medium,
        severityResults[0]?.Medium
      ),
      Low: calculatePercentage(
        severityResults[0]?.Low - result.Low,
        severityResults[0]?.Low
      ),
      Negligible: calculatePercentage(
        severityResults[0]?.Negligible - result.Negligible,
        severityResults[0]?.Negligible
      ),
      Unknown: calculatePercentage(
        severityResults[0]?.Unknown - result.Unknown,
        severityResults[0]?.Unknown
      ),
    };

    return res.status(200).json(finalResult);
  } catch (error) {
    console.error("Error in presentQuater:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.prioritisedIp = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;

    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    let cytwinScoreThreshold = await thresholdValue(scannerId);

    let replacements = {
      zoneId,
      scannerId,
      ScanRefNumber,
      cytwinScoreThreshold
    };

    const ipList = await sequelize.query(
      `
      SELECT am.IpAddress, MAX(rsd.CytwinRiskScore) AS maxScore
      FROM ${scannerResult} sr
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
      INNER JOIN ${crvmVulScore} rsd ON rsd.CpmAssetId = sr.CpmAssetId
      LEFT JOIN ${ransomwareDataCisa} rw ON rw.cveID = sr.CveId
      LEFT JOIN ${exploitDbData} ed ON ed.cveId = sr.CveId
      WHERE sr.IsActive = 1
        AND sr.StatusId = 2
        AND sr.ScannerId = :scannerId
        AND sr.ScanRefNumber = :ScanRefNumber
        AND sr.CveId IS NOT NULL
        AND am.ZoneId = :zoneId
        AND (
          rsd.CytwinRiskScore >= :cytwinScoreThreshold
          OR rw.cveID IS NOT NULL
          OR ed.cveId IS NOT NULL
        )
        AND NOT EXISTS (
          SELECT 1
          FROM ${assetMaster} am2
          INNER JOIN ${assetInherentRisk} ah2
            ON ah2.CpmAssetId = am2.CpmAssetId
          WHERE am2.IpAddress = am.IpAddress
            AND ah2.IsException = 1
            AND ah2.IpRiskAcceptanceScannerId = :scannerId
            AND CURDATE() BETWEEN ah2.IpStartDate AND ah2.IpExpiryDate
        )
      GROUP BY am.IpAddress
      ORDER BY maxScore DESC
      LIMIT 10
      `,
      { replacements, type: QueryTypes.SELECT }
    );

    if (!ipList.length) {
      return res.status(200).json({
        result: { data: [] },
        payloadCount: 0,
        totalCount: 0
      });
    }

    replacements.ipAddressList = ipList.map(i => i.IpAddress);

    const result = await sequelize.query(
      `
      SELECT
        COUNT(1) OVER() totalCount,
        nsr.Name,
        am.IpAddress,
        am.CpmAssetId,
        hwd.HardwareType,
        am.SerialNumber,
        am.MACAddress,
        hwd.Barcode,
        hwd.QRcode,
        hwd.Description,
        hwd.UserInteraction,
        hwd.PhysicalLocation,
        hwd.AssetLocation,
        hwd.PrivilegesRequired,
        hwd.SystemType,
        hwd.LicenseType AS LicenseInformation,
        hwd.ComplianceStatus,
        hwd.HardwareConfiguration,
        hwd.SoftwareConfiguration,
        hwd.Department,
        hwd.BusinessUnits,
        hwd.Environment,
        hwd.SupplyChainCategory,
        hwd.AssetOwner AS AssignedUser,
        hwd.WarrantExpiryDate,
        hwd.VendorName,
        hwd.ConfidentialityValue AS ConfidentialityCIA,
        hwd.IntegrityValue AS IntegrityCIA,
        hwd.AvailabilityValue AS AvailabilityCIA,
        hwd.ApiConfidentiality,
        hwd.ApiIntegrity,
        hwd.ApiAvailability,
        hwd.DataConfidentiality,
        hwd.DataAvailability,
        hwd.DataIntegrity,
        hwd.DbConfidentiality,
        hwd.DbIntegrity,
        hwd.DbAvailability,
        hwd.MaintenanceSchedule,
        env.AssetCIAScore AS AssetImpact,
        env.DataCIAScore AS DataImpact,
        env.DatabaseCIAScore AS DatabaseImpact,
        env.APICIAScore AS APIImpact,

        CASE
          WHEN scoreAgg.CytwinRiskScore >= 6.5 THEN 'Critical'
          WHEN scoreAgg.CytwinRiskScore >= 5.5 THEN 'High'
          WHEN scoreAgg.CytwinRiskScore >= 4 THEN 'Medium'
          ELSE 'Low'
        END AS Severity,

        scoreAgg.CytwinRiskScore AS CyTwinRiskScore,
        CAST(ROUND(MAX(nsr.CvssV3BaseScore),1) AS CHAR(4)) AS ScannerScore,
        scoreAgg.VulDiscoveryScore AS VulDiscoveryScore,
        env.EnvScore AS environmentScore

      FROM ${assetMaster} am
      INNER JOIN ${scannerRecord} nsr ON nsr.CpmAssetId = am.CpmAssetId
      LEFT JOIN ${assetInherentRisk} hwd ON hwd.CpmAssetId = am.CpmAssetId
      LEFT JOIN ${crvmEnvScore} env ON env.CpmAssetId = am.CpmAssetId

      LEFT JOIN (
        SELECT
          t.CpmAssetId,
          ROUND(AVG(t.VulDiscoveryScore),2) AS VulDiscoveryScore,
          ROUND(AVG(t.CytwinRiskScore),2) AS CytwinRiskScore
        FROM (
          SELECT
            sr.CpmAssetId,
            sr.Name,
            vs.VulDiscoveryScore,
            vs.CytwinRiskScore
          FROM ${scannerRecord} sr
          INNER JOIN ${crvmVulScore} vs
            ON vs.CpmAssetId = sr.CpmAssetId
           AND vs.Name = sr.Name
           AND vs.ScannerId = sr.ScannerId
           AND vs.ScanRefNumber = sr.ScanRefNumber
          WHERE sr.ScannerId = :scannerId
            AND sr.ScanRefNumber = :ScanRefNumber
            AND sr.CveId IS NOT NULL
          GROUP BY sr.CpmAssetId, sr.Name
        ) t
        GROUP BY t.CpmAssetId
      ) scoreAgg ON scoreAgg.CpmAssetId = am.CpmAssetId

      WHERE am.IpAddress IN (:ipAddressList)
        AND nsr.ScannerId = :scannerId
        AND nsr.ScanRefNumber = :ScanRefNumber
        AND NOT EXISTS (
          SELECT 1
          FROM ${riskAcceptanceVulnerabilityTitle} rskd
          INNER JOIN ${assetMaster} am2 ON am2.CpmAssetId = rskd.CpmAssetId
          WHERE am2.IpAddress = am.IpAddress
            AND rskd.ScannerId = :scannerId
            AND CURDATE() BETWEEN rskd.StartDate AND rskd.ExpiryDate
        )

      GROUP BY am.IpAddress, am.CpmAssetId
      ORDER BY scoreAgg.CytwinRiskScore DESC
      `,
      { replacements, type: QueryTypes.SELECT }
    );

    return res.status(200).json({
      result: { data: result },
      payloadCount: result.length,
      totalCount: result.length
    });
  } catch (error) {
    console.error("Error:", error);
    loggerObj.writeLogError(
      "prioritisedIp",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};


exports.prioritisedAsset = async (req, res, next) => {
  let { zoneId, scannerId, pageNumber, pageSize, sortOrder, sortField } = req.query;
  let paginationData = await paginationFunc(pageNumber, pageSize);

  try {
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    let cytwinScoreThreshold = await thresholdValue(scannerId);

    let replacements = {
      zoneId,
      scannerId,
      ScanRefNumber,
      cytwinScoreThreshold,
      limit: paginationData.limit,
      offset: paginationData.offset
    };

    let sortQuery = `ORDER BY scoreAgg.CytwinRiskScore DESC`;
    if (sortOrder && sortField) {
      if (sortField.toLowerCase() === "severity") {
        sortQuery = `
          ORDER BY MAX(
            CASE nsr.Severity
              WHEN 'Critical' THEN 6
              WHEN 'High' THEN 5
              WHEN 'Medium' THEN 4
              WHEN 'Low' THEN 3
              WHEN 'None' THEN 2
              ELSE 1
            END
          ) ${sortOrder}`;
      } else if (sortField.toLowerCase() === "ipaddress") {
        sortQuery = `ORDER BY INET_ATON(am.IpAddress) ${sortOrder}`;
      } else {
        sortQuery = `ORDER BY ${sortField} ${sortOrder}`;
      }
    }

    const query = `
      SELECT
        COUNT(1) OVER() AS totalCount,
        am.IpAddress,
        am.CpmAssetId,
        hwd.HardwareType,
        am.SerialNumber,
        am.MACAddress,
        hwd.Department,
        MAX(nsr.Severity) AS Severity,

        ROUND(scoreAgg.VulDiscoveryScore,2) AS VulDiscoveryScore,
        ROUND(scoreAgg.CytwinRiskScore,2) AS CyTwinRiskScore,

        env.EnvScore AS AssetScore,
        DATE_FORMAT(MAX(nsr.CreatedDate), '%Y-%m-%d') AS OccurrenceDate,
        MAX(rw.cveID IS NOT NULL) AS Ransomware,
        MAX(ed.cveID IS NOT NULL) AS Exploitability,
        CASE
          WHEN pr.IsPriority = 1 THEN 'Yes'
          ELSE 'No'
        END AS Priority
      FROM ${assetInherentRisk} hwd
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = hwd.CpmAssetId
      INNER JOIN ${scannerRecord} nsr
        ON nsr.CpmAssetId = am.CpmAssetId
       AND nsr.ScannerId = :scannerId
       AND nsr.ScanRefNumber = :ScanRefNumber
      INNER JOIN ${crvmEnvScore} env ON env.CpmAssetId = am.CpmAssetId
      LEFT JOIN ${ransomwareDataCisa} rw ON rw.cveID = nsr.CveId
      LEFT JOIN ${exploitDbData} ed ON ed.cveID = nsr.CveId

      LEFT JOIN (
        SELECT
          t.CpmAssetId,
          ROUND(AVG(t.VulDiscoveryScore),2) AS VulDiscoveryScore,
          ROUND(AVG(t.CytwinRiskScore),2) AS CytwinRiskScore
        FROM (
          SELECT
            sr.CpmAssetId,
            sr.Name,
            vs.VulDiscoveryScore,
            vs.CytwinRiskScore
          FROM ${scannerRecord} sr
          INNER JOIN ${crvmVulScore} vs
            ON vs.CpmAssetId = sr.CpmAssetId
           AND vs.Name = sr.Name
           AND vs.ScannerId = sr.ScannerId
           AND vs.ScanRefNumber = sr.ScanRefNumber
          WHERE sr.ScannerId = :scannerId
            AND sr.ScanRefNumber = :ScanRefNumber
            AND sr.CveId IS NOT NULL
          GROUP BY sr.CpmAssetId, sr.Name
        ) t
        GROUP BY t.CpmAssetId
      ) scoreAgg ON scoreAgg.CpmAssetId = am.CpmAssetId

      INNER JOIN (
        SELECT
          s.CpmAssetId,
          MAX(
            CASE
              WHEN r.CytwinRiskScore >= :cytwinScoreThreshold
                OR rw2.cveID IS NOT NULL
                OR ed2.cveID IS NOT NULL
              THEN 1 ELSE 0
            END
          ) AS IsPriority
        FROM ${scannerRecord} s
        INNER JOIN ${crvmVulScore} r
          ON r.CpmAssetId = s.CpmAssetId
         AND r.ScannerId = s.ScannerId
         AND r.ScanRefNumber = s.ScanRefNumber
        LEFT JOIN ${ransomwareDataCisa} rw2 ON rw2.cveID = s.CveId
        LEFT JOIN ${exploitDbData} ed2 ON ed2.cveID = s.CveId
        WHERE s.ScannerId = :scannerId
          AND s.ScanRefNumber = :ScanRefNumber
        GROUP BY s.CpmAssetId
      ) pr ON pr.CpmAssetId = am.CpmAssetId

      WHERE am.ZoneId = :zoneId
      and hwd.IsException = 0
        AND pr.IsPriority = 1
        AND NOT EXISTS (
          SELECT 1
          FROM ${assetInherentRisk} h2
          INNER JOIN ${assetMaster} am2 ON am2.CpmAssetId = h2.CpmAssetId
          WHERE am2.IpAddress = am.IpAddress
            AND am2.ZoneId = :zoneId
            AND h2.IsException = 1
            AND h2.IpRiskAcceptanceScannerId = :scannerId
            AND CURDATE() BETWEEN h2.IpStartDate AND h2.IpExpiryDate
        )

      GROUP BY am.IpAddress
      ${sortQuery}
      LIMIT :limit OFFSET :offset
    `;

    const result = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT
    });

    return res.status(200).json({
      result: { Count: result },
      payloadCount: result.length,
      totalCount: { Count: result[0]?.totalCount || 0 }
    });

  } catch (error) {
    loggerObj.writeLogError(
      "prioritisedAsset",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};


exports.getOperatingSystemInfoByType = async (req, res, next) => {
  let { zoneId, IpAddress, assetId, scannerId, sortOrder, sortField } = req.query;
  let { type } = req.params;

  try {
    let whereConditions = `am.IsActive = 1`;
    let replacements = {};

    if (zoneId) {
      whereConditions += ` AND am.ZoneId = :zoneId`;
      replacements.zoneId = zoneId;
    }

    if (IpAddress) {
      whereConditions += ` AND am.IpAddress = :IpAddress`;
      replacements.IpAddress = IpAddress;
    }

    if (assetId) {
      whereConditions += ` AND am.CpmAssetId = :assetId`;
      replacements.assetId = assetId;
    }

    if (type) {
      whereConditions += ` AND hwd.OsCategory = :type`;
      replacements.type = type;
    }

    const paginationData = await paginationFunc(
      req.query.pageNumber,
      req.query.pageSize
    );

    const ScanRefNumber = await getLatestScanReferenceNumber(req);
    const cytwinScoreThreshold = await thresholdValue(scannerId);

    replacements.ScanRefNumber = ScanRefNumber;
    replacements.cytwinScoreThreshold = cytwinScoreThreshold;
    replacements.scannerId = scannerId;
    replacements.limit = paginationData.limit;
    replacements.offset = paginationData.offset;

    let sortQuery = ``;
    if (sortOrder && sortField) {
      if (sortField.toLowerCase() === "severity") {
        sortQuery = `ORDER BY
          CASE
            WHEN rs.CytwinRiskScore >= 6.5 THEN 6
            WHEN rs.CytwinRiskScore >= 5.5 THEN 5
            WHEN rs.CytwinRiskScore >= 4 THEN 4
            ELSE 3
          END ${sortOrder}`;
      } else if (sortField.toLowerCase() === "ipaddress") {
        sortQuery = `ORDER BY INET_ATON(am.IpAddress) ${sortOrder}`;
      } else {
        sortQuery = `ORDER BY ${sortField} ${sortOrder}`;
      }
    }

    const countQuery = `
      SELECT COUNT(DISTINCT am.CpmAssetId) AS totalCount
      FROM ${assetInherentRisk} hwd
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = hwd.CpmAssetId
      WHERE ${whereConditions}
    `;

    const countResult = await sequelize.query(countQuery, {
      type: QueryTypes.SELECT,
      replacements
    });

    const totalCount = countResult[0]?.totalCount || 0;

    if (totalCount === 0) {
      return res.status(200).json({
        result: [],
        payloadCount: 0,
        totalCount: 0
      });
    }

    const dataQuery = `
      SELECT
        am.IpAddress,
        am.CpmAssetId,
        hwd.OsCategory,
        hwd.HardwareType,
        am.SerialNumber,
        am.MACAddress,
        hwd.Barcode,
        hwd.QRcode,
        hwd.Description,
        hwd.UserInteraction,
        hwd.PhysicalLocation,
        hwd.AssetLocation,
        hwd.PrivilegesRequired,
        hwd.SystemType,
        hwd.LicenseType AS LicenseInformation,
        hwd.ComplianceStatus,
        hwd.HardwareConfiguration,
        hwd.SoftwareConfiguration,
        hwd.Department,
        hwd.BusinessUnits,
        hwd.Environment,
        hwd.SupplyChainCategory,
        hwd.AssetOwner AS AssignedUser,
        hwd.WarrantExpiryDate,
        hwd.VendorName,
        hwd.ConfidentialityValue AS ConfidentialityCIA,
        hwd.IntegrityValue AS IntegrityCIA,
        hwd.AvailabilityValue AS AvailabilityCIA,
        env.AssetCIAScore AS AssetImpact,
        env.DataCIAScore AS DataImpact,
        env.DatabaseCIAScore AS DatabaseImpact,
        env.APICIAScore AS APIImpact,
        rs.CytwinRiskScore AS cytwinriskscore,
        rs.VulDiscoveryScore AS VulDiscoveryScore,
        rs.CytwinRiskScore AS CyTwinRiskScore,
        CAST(ROUND(AVG(sr.CvssV3BaseScore),1) AS CHAR(4)) AS ScannerScore,
        env.EnvScore AS AssetScore,
        CASE
          WHEN rs.CytwinRiskScore >= 6.5 THEN 'Critical'
          WHEN rs.CytwinRiskScore >= 5.5 THEN 'High'
          WHEN rs.CytwinRiskScore >= 4 THEN 'Medium'
          ELSE 'Low'
        END AS Severity,
        CASE
          WHEN rs.CytwinRiskScore > :cytwinScoreThreshold THEN 'Yes'
          ELSE 'No'
        END AS Priority,
        CASE 
          WHEN sr.CveId IN (SELECT cveID FROM vd_exploit_db_data) THEN 'Yes'
          ELSE 'No'
        END AS Exploitability,
        CASE 
          WHEN sr.CveId IN (SELECT cveID FROM vd_ransomware_data_cisa) THEN 'Yes'
          ELSE 'No'
        END AS Ransomware
      FROM ${assetInherentRisk} hwd
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = hwd.CpmAssetId
      INNER JOIN ${scannerResult} sr ON am.CpmAssetId = sr.CpmAssetId
      LEFT JOIN ${crvmVulScore} rs
        ON rs.CpmAssetId = am.CpmAssetId
       AND rs.ScannerId = :scannerId
       AND rs.ScanRefNumber = :ScanRefNumber
      LEFT JOIN ${crvmEnvScore} env ON env.CpmAssetId = am.CpmAssetId
      WHERE ${whereConditions}
      GROUP BY am.CpmAssetId
      ${sortQuery}
      LIMIT :limit OFFSET :offset
    `;

    const result = await sequelize.query(dataQuery, {
      type: QueryTypes.SELECT,
      replacements
    });

    return res.status(200).json({
      result,
      payloadCount: result.length,
      totalCount
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getOperatingSystemInfoByType",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({
      error: error.message || "Internal Server Error"
    });
  }
};


exports.getAssetComplexityByType = async (req, res, next) => {
  let {
    zoneId,
    IpAddress,
    assetId,
    scannerId,
    pageNumber,
    pageSize,
    sortOrder,
    sortField,
  } = req.query;
  let { type } = req.params;
  let whereCondition = "WHERE am.IsActive = 1";
  let replacements = {};
  let cytwinScoreThreshold = await thresholdValue(scannerId);
  if (zoneId) {
    whereCondition += " AND am.ZoneId = :zoneId";
    replacements.zoneId = zoneId;
  }
  if (scannerId) {
    whereCondition += " AND sr.scannerId = :scannerId";
    replacements.scannerId = scannerId;
  }
  if (IpAddress) {
    whereCondition += " AND am.IpAddress = :IpAddress";
    replacements.IpAddress = IpAddress;
  }
  if (assetId) {
    whereCondition += " AND am.CpmAssetId = :assetId";
    replacements.assetId = assetId;
  }
  if (type) {
    whereCondition += " AND ir.AssetCriticality = :type";
    replacements.type = type;
  }

  let paginationData = await paginationFunc(pageNumber, pageSize);
  replacements.limit = paginationData.limit;
  replacements.offset = paginationData.offset;
  replacements.cytwinScoreThreshold = cytwinScoreThreshold;

  try {
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    replacements.ScanRefNumber = ScanRefNumber;

    let sortQuery = ``;
    if (sortOrder && sortField) {
      sortQuery = `\n ORDER BY ${sortField} ${sortOrder}`;
      if (sortField.toLowerCase() === "severity") {
        sortQuery = `\n ORDER BY  CASE Severity
          WHEN 'Critical' THEN 6
          WHEN 'High' THEN 5
          WHEN 'Medium' THEN 4
          WHEN 'Low' THEN 3
          WHEN 'None' THEN 2
          ELSE 1
          END ${sortOrder}`;
      }
      else if (sortField.toLowerCase() === "ipaddress"){
        sortQuery = `\n ORDER BY INET_ATON(am.IpAddress) ${sortOrder}`
      }
    
    }

    let countQuery = `SELECT COUNT(DISTINCT ir.CpmAssetId) as totalCount
                     FROM ${assetInherentRisk} AS ir
                     INNER JOIN ${assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
                     INNER JOIN ${scannerRecord} sr ON sr.CpmAssetId = am.CpmAssetId
                     ${whereCondition}`;

    const countObj = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });
    const totalCount = countObj[0].totalCount;

    let query = `SELECT 
        ir.Id,
        sr.CveId,
        sr.IpAddress,
        ir.CpmAssetId,
        ir.Description,
        ir.AssetLocation,
        ir.PhysicalLocation,
        ir.AssetOwner,
        ir.DataCentreLocation,
        ir.ProbabilityOfOccurrence,
        ir.ClassificationLevel,
        ir.PrivilegesRequired,
        ir.UserInteraction,
        ir.HardwareOwnerEmail,
        ir.AssignedUserEmail,
        ir.Department,
        ir.OsCategory,
        ir.HardwareType,
        ir.SystemType,
        ir.LicenseType,
        ir.LicenseExpiryDate,
        ir.ComplianceStatus,
        ir.Barcode,
        ir.QrCode,
        ir.AcquisitionDate,
        ir.MaintenanceSchedule,
        ir.HardwareConfiguration,
        ir.SoftwareConfiguration,
        ir.WarrantExpiryDate,
        ir.VendorName,
        ir.ComplianceCategory,
        ir.BusinessUnits,
        ir.Environment,
        ir.SupplyChainCategory,
        ir.Classification,
        ir.isActive,
        ir.CreatedDate,
        ir.UpdatedDate,
        ir.AssetWeight,
        ir.AssetReachability,
        ir.AssetCriticality,
        ir.CompensatoryControl,
        ir.SeverityOfThreat,
        ir.ConfidentialityValue,
        ir.AvailabilityValue,
        ir.IntegrityValue,
        ir.ApiConfidentiality,
        ir.ApiIntegrity,
        ir.ApiAvailability,
        ir.DataAvailability,
        ir.DataIntegrity,
        ir.DataConfidentiality,
        ir.DbConfidentiality,
        ir.DbIntegrity,
        ir.DbAvailability,
        ir.IsException,
        ir.IpRiskAcceptanceUserId,
        ir.IpStartDate,
        ir.IpExpiryDate,
        ir.IpRiskAcceptanceCreationDate,
        ir.IpRiskAcceptanceReason,
        ir.IpRiskAcceptanceScannerId,
        am.MACAddress,
        rs.CytwinRiskScore AS CyTwinRiskScore,
        CAST(ROUND(AVG(sr.CvssV3BaseScore),1) AS CHAR(4)) AS ScannerScore,
        rs.VulDiscoveryScore AS VulDiscoveryScore, 
        env.EnvScore AS AssetScore,

       CASE
          WHEN sr.CveId IS NULL OR sr.CveId = '' THEN 'No'
          WHEN sr.CveId IN (SELECT cveID FROM vd_exploit_db_data) THEN 'Yes'
          ELSE 'No'
        END AS Exploitability,

        CASE
          WHEN sr.CveId IS NULL OR sr.CveId = '' THEN 'No'
          WHEN sr.CveId IN (SELECT cveID FROM vd_ransomware_data_cisa) THEN 'Yes'
          ELSE 'No'
        END AS Ransomware,

        CASE
          WHEN rs.CytwinRiskScore > :cytwinScoreThreshold THEN 'Yes'
          ELSE 'No'
        END AS Priority
      FROM ${assetInherentRisk} AS ir
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ir.CpmAssetId
      INNER JOIN ${scannerRecord} sr ON sr.CpmAssetId = am.CpmAssetId
      LEFT JOIN ${crvmVulScore} rs ON rs.CpmAssetId = sr.CpmAssetId
      LEFT JOIN ${crvmEnvScore} env ON env.CpmAssetId = sr.CpmAssetId 
      ${whereCondition}
      GROUP BY am.CpmAssetId
       ${sortQuery}
      LIMIT :limit OFFSET :offset`;

    const obj = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      result: obj,
      payloadCount: obj.length,
      totalCount: totalCount,
    });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError(
      "getAssetComplexityByType",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};

exports.getAssetHardwareType = async (req, res, next) => {
  let { zoneId, IpAddress, assetId, scannerId, pageNumber, pageSize } =
    req.query;
  let { type } = req.params;
  let whereCondition = "WHERE am.IsActive = 1";
  let replacements = {};

  if (zoneId) {
    whereCondition += " AND am.ZoneId = :zoneId";
    replacements.zoneId = zoneId;
  }
  if (scannerId) {
    whereCondition += " AND sr.scannerId = :scannerId";
    replacements.scannerId = scannerId;
  }
  if (IpAddress) {
    whereCondition += " AND am.IpAddress = :IpAddress";
    replacements.IpAddress = IpAddress;
  }
  if (assetId) {
    whereCondition += " AND am.CpmAssetId = :assetId";
    replacements.assetId = assetId;
  }
  if (type) {
    whereCondition += " AND ir.HardwareType = :type";
    replacements.type = type;
  }

  let paginationData = await paginationFunc(pageNumber, pageSize);
  replacements.limit = paginationData.limit;
  replacements.offset = paginationData.offset;

  try {
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    let cytwinScoreThreshold = await thresholdValue(scannerId);

    replacements.ScanRefNumber = ScanRefNumber;
    replacements.cytwinScoreThreshold = cytwinScoreThreshold;

    let countQuery = `SELECT COUNT(DISTINCT ir.CpmAssetId) as totalCount
                     FROM ${assetInherentRisk} AS ir
                     INNER JOIN ${assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
                     INNER JOIN ${scannerRecord} sr ON sr.CpmAssetId = am.CpmAssetId
                     ${whereCondition}`;

    const countObj = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });
    const totalCount = countObj[0].totalCount;

    let query = `SELECT 
        ir.Id,
        sr.IpAddress,
        ir.CpmAssetId,
        ir.Description,
        ir.AssetLocation,
        ir.PhysicalLocation,
        ir.AssetOwner,
        ir.DataCentreLocation,
        ir.ProbabilityOfOccurrence,
        ir.ClassificationLevel,
        ir.PrivilegesRequired,
        ir.UserInteraction,
        ir.HardwareOwnerEmail,
        ir.AssignedUserEmail,
        ir.Department,
        ir.OsCategory,
        ir.HardwareType,
        ir.SystemType,
        ir.LicenseType,
        ir.LicenseExpiryDate,
        ir.ComplianceStatus,
        ir.Barcode,
        ir.QrCode,
        ir.AcquisitionDate,
        ir.MaintenanceSchedule,
        ir.HardwareConfiguration,
        ir.SoftwareConfiguration,
        ir.WarrantExpiryDate,
        ir.VendorName,
        ir.ComplianceCategory,
        ir.BusinessUnits,
        ir.Environment,
        ir.SupplyChainCategory,
        ir.Classification,
        ir.isActive,
        ir.CreatedDate,
        ir.UpdatedDate,
        ir.AssetWeight,
        ir.AssetReachability,
        ir.AssetCriticality,
        ir.CompensatoryControl,
        ir.SeverityOfThreat,
        ir.ConfidentialityValue,
        ir.AvailabilityValue,
        ir.IntegrityValue,
        ir.ApiConfidentiality,
        ir.ApiIntegrity,
        ir.ApiAvailability,
        ir.DataAvailability,
        ir.DataIntegrity,
        ir.DataConfidentiality,
        ir.DbConfidentiality,
        ir.DbIntegrity,
        ir.DbAvailability,
        ir.IsException,
        ir.IpRiskAcceptanceUserId,
        ir.IpStartDate,
        ir.IpExpiryDate,
        ir.IpRiskAcceptanceCreationDate,
        ir.IpRiskAcceptanceReason,
        ir.IpRiskAcceptanceScannerId,
        rs.CytwinRiskScore AS CyTwinRiskScore,
        CAST(ROUND(AVG(sr.CvssV3BaseScore),1) AS CHAR(4)) AS ScannerScore,
        rs.VulDiscoveryScore AS VulDiscoveryScore, 
        env.EnvScore AS AssetScore,
        DATE_FORMAT(sr.CreatedDate, '%Y-%m-%d') AS OccurrenceDate,
        CASE
          WHEN sr.CveId IS NULL OR sr.CveId = '' THEN 'No'
          WHEN sr.CveId IN (SELECT cveID FROM vd_exploit_db_data) THEN 'Yes'
          ELSE 'No'
        END AS Exploitability,
        CASE
          WHEN sr.CveId IS NULL OR sr.CveId = '' THEN 'No'
          WHEN sr.CveId IN (SELECT cveID FROM vd_ransomware_data_cisa) THEN 'Yes'
          ELSE 'No'
        END AS Ransomware,
        CASE
          WHEN rs.CytwinRiskScore > :cytwinScoreThreshold THEN 'Yes'
          ELSE 'No'
        END AS Priority
      FROM ${assetInherentRisk} AS ir
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ir.CpmAssetId
      INNER JOIN ${scannerRecord} sr ON sr.CpmAssetId = am.CpmAssetId
      LEFT JOIN ${crvmVulScore} rs ON rs.CpmAssetId = sr.CpmAssetId
      LEFT JOIN ${crvmEnvScore} env ON env.CpmAssetId = sr.CpmAssetId 
      LEFT JOIN ${scannerMaster} sm ON sm.Id = sr.ScannerId
      ${whereCondition}
      GROUP BY am.CpmAssetId
      LIMIT :limit OFFSET :offset`;

    const obj = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      result: obj,
      payloadCount: obj.length,
      totalCount: totalCount,
    });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError(
      "getAssetComplexityByType",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};

exports.getAssetHardwareUserInteractionDetails = async (req, res, next) => {
  let {
    zoneId,
    IpAddress,
    assetId,
    scannerId,
    pageNumber,
    pageSize,
    sortOrder,
    sortField,
  } = req.query;
  let { type } = req.params;
  let whereCondition = "WHERE am.IsActive = 1";
  let replacements = {};

  if (zoneId) {
    whereCondition += " AND am.ZoneId = :zoneId";
    replacements.zoneId = zoneId;
  }
  if (scannerId) {
    whereCondition += " AND sr.scannerId = :scannerId";
    replacements.scannerId = scannerId;
  }
  if (IpAddress) {
    whereCondition += " AND am.IpAddress = :IpAddress";
    replacements.IpAddress = IpAddress;
  }
  if (assetId) {
    whereCondition += " AND am.CpmAssetId = :assetId";
    replacements.assetId = assetId;
  }
  if (type) {
    whereCondition += " AND ir.UserInteraction = :type";
    replacements.type = type;
  }

  let paginationData = await paginationFunc(pageNumber, pageSize);
  replacements.limit = paginationData.limit;
  replacements.offset = paginationData.offset;

  try {
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    replacements.ScanRefNumber = ScanRefNumber;
    let cytwinScoreThreshold = await thresholdValue(scannerId);
    replacements.cytwinScoreThreshold = cytwinScoreThreshold;

    let sortQuery = ``;
    if (sortOrder && sortField) {
      sortQuery = `\n ORDER BY ${sortField} ${sortOrder}`;
      if (sortField.toLowerCase() === "severity") {
        sortQuery = `\n ORDER BY  CASE Severity
          WHEN 'Critical' THEN 6
          WHEN 'High' THEN 5
          WHEN 'Medium' THEN 4
          WHEN 'Low' THEN 3
          WHEN 'None' THEN 2
          ELSE 1
          END ${sortOrder}`;
      }
      else if (sortField.toLowerCase() === "ipaddress"){
        sortQuery = `\n ORDER BY INET_ATON(am.IpAddress) ${sortOrder}`
      }
    
    }

    let countQuery = `SELECT COUNT(DISTINCT ir.CpmAssetId) as totalCount
                     FROM ${assetInherentRisk} AS ir
                     INNER JOIN ${assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
                     INNER JOIN ${scannerRecord} sr ON sr.CpmAssetId = am.CpmAssetId
                     ${whereCondition}`;

    const countObj = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });
    const totalCount = countObj[0].totalCount;

    let query = `SELECT 
        ir.Id,
        sr.IpAddress,
        ir.CpmAssetId,
        ir.Description,
        ir.AssetLocation,
        ir.PhysicalLocation,
        ir.AssetOwner,
        ir.DataCentreLocation,
        ir.ProbabilityOfOccurrence,
        ir.ClassificationLevel,
        ir.PrivilegesRequired,
        ir.UserInteraction,
        ir.HardwareOwnerEmail,
        ir.AssignedUserEmail,
        ir.Department,
        ir.OsCategory,
        ir.HardwareType,
        ir.SystemType,
        ir.LicenseType,
        ir.LicenseExpiryDate,
        ir.ComplianceStatus,
        ir.Barcode,
        ir.QrCode,
        ir.AcquisitionDate,
        ir.MaintenanceSchedule,
        ir.HardwareConfiguration,
        ir.SoftwareConfiguration,
        ir.WarrantExpiryDate,
        ir.VendorName,
        ir.ComplianceCategory,
        ir.BusinessUnits,
        ir.Environment,
        ir.SupplyChainCategory,
        ir.Classification,
        ir.isActive,
        ir.CreatedDate,
        ir.UpdatedDate,
        ir.AssetWeight,
        ir.AssetReachability,
        ir.AssetCriticality,
        ir.CompensatoryControl,
        ir.SeverityOfThreat,
        ir.ConfidentialityValue,
        ir.AvailabilityValue,
        ir.IntegrityValue,
        ir.ApiConfidentiality,
        ir.ApiIntegrity,
        ir.ApiAvailability,
        ir.DataAvailability,
        ir.DataIntegrity,
        ir.DataConfidentiality,
        ir.DbConfidentiality,
        ir.DbIntegrity,
        ir.DbAvailability,
        ir.IsException,
        ir.IpRiskAcceptanceUserId,
        ir.IpStartDate,
        ir.IpExpiryDate,
        ir.IpRiskAcceptanceCreationDate,
        ir.IpRiskAcceptanceReason,
        ir.IpRiskAcceptanceScannerId,
        am.MACAddress,
        rs.CytwinRiskScore AS CyTwinRiskScore,
        CAST(ROUND(AVG(sr.CvssV3BaseScore),1) AS CHAR(4)) AS ScannerScore,
        rs.VulDiscoveryScore AS VulDiscoveryScore, 
        env.EnvScore AS AssetScore,
        DATE_FORMAT(sr.CreatedDate, '%Y-%m-%d') AS OccurrenceDate,
        CASE
          WHEN sr.CveId IS NULL OR sr.CveId = '' THEN 'No'
          WHEN sr.CveId IN (SELECT cveID FROM vd_exploit_db_data) THEN 'Yes'
          ELSE 'No'
        END AS Exploitability,
        CASE
          WHEN sr.CveId IS NULL OR sr.CveId = '' THEN 'No'
          WHEN sr.CveId IN (SELECT cveID FROM vd_ransomware_data_cisa) THEN 'Yes'
          ELSE 'No'
        END AS Ransomware,
        CASE
          WHEN rs.CytwinRiskScore > :cytwinScoreThreshold THEN 'Yes'
          ELSE 'No'
        END AS Priority
      FROM ${assetInherentRisk} AS ir
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ir.CpmAssetId
      INNER JOIN ${scannerRecord} sr ON sr.CpmAssetId = am.CpmAssetId
      LEFT JOIN ${crvmVulScore} rs ON rs.CpmAssetId = sr.CpmAssetId
      LEFT JOIN ${crvmEnvScore} env ON env.CpmAssetId = sr.CpmAssetId 
      LEFT JOIN scanner_master sm ON sm.Id = sr.ScannerId
      ${whereCondition}
      GROUP BY am.CpmAssetId
      ${sortQuery}
      LIMIT :limit OFFSET :offset`;

    const obj = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      result: obj,
      payloadCount: obj.length,
      totalCount: totalCount,
    });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError(
      "getAssetComplexityByType",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};

exports.getRiskClassificationDetails = async (req, res, next) => {
  let {
    zoneId,
    IpAddress,
    assetId,
    scannerId,
    pageNumber,
    pageSize,
    sortOrder,
    sortField,
  } = req.query;
  let { type } = req.params;
  let whereCondition = "WHERE am.IsActive = 1";
  let cytwinScoreThreshold = await thresholdValue(scannerId);
  let replacements = {};

  if (zoneId) {
    whereCondition += " AND am.ZoneId = :zoneId";
    replacements.zoneId = zoneId;
  }
  if (scannerId) {
    whereCondition += " AND sr.scannerId = :scannerId";
    replacements.scannerId = scannerId;
  }
  if (IpAddress) {
    whereCondition += " AND am.IpAddress = :IpAddress";
    replacements.IpAddress = IpAddress;
  }
  if (assetId) {
    whereCondition += " AND am.CpmAssetId = :assetId";
    replacements.assetId = assetId;
  }
  if (type) {
    whereCondition += " AND ir.ClassificationLevel = :type";
    replacements.type = type;
  }

  let paginationData = await paginationFunc(pageNumber, pageSize);
  replacements.limit = paginationData.limit;
  replacements.offset = paginationData.offset;
  replacements.cytwinScoreThreshold = cytwinScoreThreshold;

  try {
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    replacements.ScanRefNumber = ScanRefNumber;

    let sortQuery = ``;
    if (sortOrder && sortField) {
      sortQuery = `\n ORDER BY ${sortField} ${sortOrder}`;
      if (sortField.toLowerCase() === "severity") {
        sortQuery = `\n ORDER BY  CASE Severity
          WHEN 'Critical' THEN 6
          WHEN 'High' THEN 5
          WHEN 'Medium' THEN 4
          WHEN 'Low' THEN 3
          WHEN 'None' THEN 2
          ELSE 1
          END ${sortOrder}`;
      }
      else if (sortField.toLowerCase() === "ipaddress"){
        sortQuery = `\n ORDER BY INET_ATON(am.IpAddress) ${sortOrder}`
      }
    
    }

    let countQuery = `SELECT COUNT(DISTINCT ir.CpmAssetId) as totalCount
                     FROM ${assetInherentRisk} AS ir
                     INNER JOIN ${assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
                     INNER JOIN ${scannerRecord} sr ON sr.CpmAssetId = am.CpmAssetId
                     ${whereCondition}`;

    const countObj = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });
    const totalCount = countObj[0].totalCount;

    let query = `SELECT 
        ir.Id,
        sr.cveID,
        sr.IpAddress,
        ir.CpmAssetId,
        ir.Description,
        ir.AssetLocation,
        ir.PhysicalLocation,
        ir.AssetOwner,
        ir.DataCentreLocation,
        ir.ProbabilityOfOccurrence,
        ir.ClassificationLevel,
        ir.PrivilegesRequired,
        ir.UserInteraction,
        ir.HardwareOwnerEmail,
        ir.AssignedUserEmail,
        ir.Department,
        ir.OsCategory,
        ir.HardwareType,
        ir.SystemType,
        ir.LicenseType,
        ir.LicenseExpiryDate,
        ir.ComplianceStatus,
        ir.Barcode,
        ir.QrCode,
        ir.AcquisitionDate,
        ir.MaintenanceSchedule,
        ir.HardwareConfiguration,
        ir.SoftwareConfiguration,
        ir.WarrantExpiryDate,
        ir.VendorName,
        ir.ComplianceCategory,
        ir.BusinessUnits,
        ir.Environment,
        ir.SupplyChainCategory,
        ir.Classification,
        ir.isActive,
        ir.CreatedDate,
        ir.UpdatedDate,
        ir.AssetWeight,
        ir.AssetReachability,
        ir.AssetCriticality,
        ir.CompensatoryControl,
        ir.SeverityOfThreat,
        ir.ConfidentialityValue,
        ir.AvailabilityValue,
        ir.IntegrityValue,
        ir.ApiConfidentiality,
        ir.ApiIntegrity,
        ir.ApiAvailability,
        ir.DataAvailability,
        ir.DataIntegrity,
        ir.DataConfidentiality,
        ir.DbConfidentiality,
        ir.DbIntegrity,
        ir.DbAvailability,
        ir.IsException,
        ir.IpRiskAcceptanceUserId,
        ir.IpStartDate,
        ir.IpExpiryDate,
        ir.IpRiskAcceptanceCreationDate,
        ir.IpRiskAcceptanceReason,
        ir.IpRiskAcceptanceScannerId,
        am.MACAddress,
        rs.CytwinRiskScore AS CyTwinRiskScore,
        CAST(ROUND(AVG(sr.CvssV3BaseScore),1) AS CHAR(4)) AS ScannerScore,
        rs.VulDiscoveryScore AS VulDiscoveryScore, 
        env.EnvScore AS AssetScore,
        CASE
		    WHEN sr.CveId IS NULL OR sr.CveId = '' THEN 'No'
		    WHEN sr.CveId IN (SELECT cveID FROM vd_exploit_db_data) THEN 'Yes'
		    ELSE 'No'
		    END AS Exploitability,
		    CASE
		    WHEN sr.CveId IS NULL OR sr.CveId = '' THEN 'No'
		    WHEN sr.CveId IN (SELECT cveID FROM vd_ransomware_data_cisa) THEN 'Yes'
		    ELSE 'No'
		    END AS Ransomware,
		    CASE
	      WHEN rs.CytwinRiskScore > :cytwinScoreThreshold THEN 'Yes'
	      ELSE 'No'
	      END AS Priority
      FROM ${assetInherentRisk} AS ir
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ir.CpmAssetId
      INNER JOIN ${scannerRecord} sr ON sr.CpmAssetId = am.CpmAssetId
      LEFT JOIN ${crvmVulScore} rs ON rs.CpmAssetId = sr.CpmAssetId
      LEFT JOIN ${crvmEnvScore} env ON env.CpmAssetId = sr.CpmAssetId 
      ${whereCondition}
      GROUP BY am.CpmAssetId
      ${sortQuery}
      LIMIT :limit OFFSET :offset`;

    const obj = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      result: obj,
      payloadCount: obj.length,
      totalCount: totalCount,
    });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError(
      "getAssetComplexityByType",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};

exports.getAssetDetails = async (req, res, next) => {
  try {
    let { zoneId, scannerId, pageNumber, pageSize, sortOrder, sortField } = req.query;
    let { type } = req.params;

    const paginationData = await paginationFunc(pageNumber, pageSize);
    const ScanRefNumber = await getLatestScanReferenceNumber(req);
    const cytwinScoreThreshold = await thresholdValue(scannerId);

    const replacements = {
      zoneId,
      scannerId,
      scanRefNumber: ScanRefNumber,
      cytwinScoreThreshold,
      limit: paginationData.limit,
      offset: paginationData.offset
    };

    let assetWhere = `am.IsActive = 1 AND am.ZoneId = :zoneId`;
    if (type) {
      assetWhere += ` AND am.IpAddress = :type`;
      replacements.type = type;
    }

    let sortQuery = `ORDER BY CyTwinRiskScore DESC`;
    if (sortOrder && sortField) {
      switch (sortField.toLowerCase()) {
        case "ipaddress":
          sortQuery = `ORDER BY INET_ATON(am.IpAddress) ${sortOrder}`;
          break;
        case "vulscore":
          sortQuery = `ORDER BY scannerVulnerabilityScore ${sortOrder}`;
          break;
        case "vuldiscoveryscore":
          sortQuery = `ORDER BY VulDiscoveryScore ${sortOrder}`;
          break;
        case "cytwinriskscore":
          sortQuery = `ORDER BY CyTwinRiskScore ${sortOrder}`;
          break;
      }
    }

    const query = `
      SELECT
        COUNT(1) OVER() AS totalCount,
        am.IpAddress,
        am.CpmAssetId,
        hwd.HardwareType,
        am.SerialNumber,
        am.MACAddress,
        hwd.Barcode,
        hwd.QRcode,
        hwd.Description,
        hwd.UserInteraction,
        hwd.PhysicalLocation,
        hwd.AssetLocation,
        hwd.PrivilegesRequired,
        hwd.SystemType,
        hwd.LicenseType AS LicenseInformation,
        hwd.ComplianceStatus,
        hwd.HardwareConfiguration,
        hwd.SoftwareConfiguration,
        hwd.Department,
        hwd.BusinessUnits,
        hwd.Environment,
        hwd.SupplyChainCategory,
        hwd.AssetOwner AS AssignedUser,
        hwd.WarrantExpiryDate,
        hwd.VendorName,

        env.AssetCIAScore AS AssetImpact,
        env.DataCIAScore AS DataImpact,
        env.DatabaseCIAScore AS DatabaseImpact,
        env.APICIAScore AS APIImpact,

        CASE
          WHEN vulAgg.CpmAssetId IS NULL THEN 'None'
          WHEN COALESCE(vulAgg.maxCytwin, assetAgg.CytwinRiskScore) >= 6.5 THEN 'Critical'
          WHEN COALESCE(vulAgg.maxCytwin, assetAgg.CytwinRiskScore) >= 5.5 THEN 'High'
          WHEN COALESCE(vulAgg.maxCytwin, assetAgg.CytwinRiskScore) >= 4 THEN 'Medium'
          ELSE 'Low'
        END AS Severity,

        ROUND(env.EnvScore,2) AS environmentScore,

        ROUND(COALESCE(vulAgg.VulScore, 0), 2) AS scannerVulnerabilityScore,
        ROUND(COALESCE(vulAgg.VulDiscoveryScore, 0), 2) AS VulDiscoveryScore,

        ROUND(
          COALESCE(vulAgg.CytwinRiskScore, assetAgg.CytwinRiskScore),
        2) AS CyTwinRiskScore,

        CASE
          WHEN COALESCE(vulAgg.CytwinRiskScore, assetAgg.CytwinRiskScore) > :cytwinScoreThreshold
          THEN 'Yes'
          ELSE 'No'
        END AS Priority

      FROM ${assetMaster} am
      INNER JOIN ${assetInherentRisk} hwd ON hwd.CpmAssetId = am.CpmAssetId
      INNER JOIN ${crvmEnvScore} env
        ON env.CpmAssetId = am.CpmAssetId
       AND env.IsActive = 1

      LEFT JOIN (
        SELECT
          t.CpmAssetId,
          ROUND(AVG(t.VulScore),2) AS VulScore,
          ROUND(AVG(t.VulDiscoveryScore),2) AS VulDiscoveryScore,
          ROUND(AVG(t.CytwinRiskScore),2) AS CytwinRiskScore,
          MAX(t.CytwinRiskScore) AS maxCytwin
        FROM (
          SELECT
            sr.CpmAssetId,
            sr.Name,
            vs.VulScore,
            vs.VulDiscoveryScore,
            vs.CytwinRiskScore
          FROM ${scannerResult} sr
          INNER JOIN ${crvmVulScore} vs
            ON vs.CpmAssetId = sr.CpmAssetId
           AND vs.Name = sr.Name
           AND vs.ScannerId = sr.ScannerId
           AND vs.ScanRefNumber = sr.ScanRefNumber
          WHERE sr.IsActive = 1
            AND sr.StatusId = 2
            AND sr.ScannerId = :scannerId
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

      WHERE ${assetWhere}
      ${sortQuery}
      LIMIT :limit OFFSET :offset
    `;

    const result = await sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements
    });

    return res.status(200).json({
      result,
      payloadCount: result.length,
      totalCount: result[0]?.totalCount || 0
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getAssetDetails",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};





exports.getDepartmentDetails = async (req, res, next) => {
  let { zoneId, IpAddress, assetId, scannerId, pageNumber, pageSize ,sortOrder, sortField } =
    req.query;
  let { type } = req.params;
  let whereCondition = "WHERE am.IsActive = 1";
  let replacements = {};

  if (zoneId) {
    whereCondition += " AND am.ZoneId = :zoneId";
    replacements.zoneId = zoneId;
  }
  if (scannerId) {
    whereCondition += " AND sr.scannerId = :scannerId";
    replacements.scannerId = scannerId;
  }
  if (IpAddress) {
    whereCondition += " AND am.IpAddress = :IpAddress";
    replacements.IpAddress = IpAddress;
  }
  if (assetId) {
    whereCondition += " AND am.CpmAssetId = :assetId";
    replacements.assetId = assetId;
  }
  if (type) {
    whereCondition += " AND ir.Department = :type";
    replacements.type = type;
  }

  let sortQuery = ``;
    if (sortOrder && sortField) {
      sortQuery = `\n ORDER BY ${sortField} ${sortOrder}`;
      if (sortField.toLowerCase() === "severity") {
        sortQuery = `\n ORDER BY  CASE Severity
          WHEN 'Critical' THEN 6
          WHEN 'High' THEN 5
          WHEN 'Medium' THEN 4
          WHEN 'Low' THEN 3
          WHEN 'None' THEN 2
          ELSE 1
          END ${sortOrder}`;
      }
      else if (sortField.toLowerCase() === "ipaddress"){
        sortQuery = `\n ORDER BY INET_ATON(am.IpAddress) ${sortOrder}`
      }
      else if (sortField.toLowerCase() === "vuldiscoveryscore"){
        sortQuery = `\n ORDER BY AVG(rs.VulDiscoveryScore) ${sortOrder}`
      }
      else if (sortField.toLowerCase() === "VulScore"){
        sortQuery = `\n ORDER BY AVG(rs.VulScore) ${sortOrder}`
      }
      else if (sortField.toLowerCase() === "CytwinRiskScore"){
        sortQuery = `\n ORDER BY  AVG(rs.CytwinRiskScore) ${sortOrder}`
      }
    
    }

  let paginationData = await paginationFunc(pageNumber, pageSize);
  replacements.limit = paginationData.limit;
  replacements.offset = paginationData.offset;

  try {
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    replacements.ScanRefNumber = ScanRefNumber;

    let countQuery = `SELECT COUNT(DISTINCT ir.CpmAssetId) as totalCount
                     FROM ${assetInherentRisk} AS ir
                     INNER JOIN ${assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
                     INNER JOIN ${scannerRecord} sr ON sr.CpmAssetId = am.CpmAssetId
                     ${whereCondition}`;

    const countObj = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT,
    });
    const totalCount = countObj[0].totalCount;

    let query = `SELECT 
        ir.Id,
        sr.IpAddress,
        ir.CpmAssetId,
        ir.Description,
        ir.AssetLocation,
        ir.PhysicalLocation,
        ir.AssetOwner,
        ir.DataCentreLocation,
        ir.ProbabilityOfOccurrence,
        ir.ClassificationLevel,
        ir.PrivilegesRequired,
        ir.UserInteraction,
        ir.HardwareOwnerEmail,
        ir.AssignedUserEmail,
        ir.Department,
        ir.OsCategory,
        ir.HardwareType,
        ir.SystemType,
        ir.LicenseType,
        ir.LicenseExpiryDate,
        ir.ComplianceStatus,
        ir.Barcode,
        ir.QrCode,
        ir.AcquisitionDate,
        ir.MaintenanceSchedule,
        ir.HardwareConfiguration,
        ir.SoftwareConfiguration,
        ir.WarrantExpiryDate,
        ir.VendorName,
        ir.ComplianceCategory,
        ir.BusinessUnits,
        ir.Environment,
        ir.SupplyChainCategory,
        ir.Classification,
        ir.isActive,
        ir.CreatedDate,
        ir.UpdatedDate,
        ir.AssetWeight,
        ir.AssetReachability,
        ir.AssetCriticality,
        ir.CompensatoryControl,
        ir.SeverityOfThreat,
        ir.ConfidentialityValue,
        ir.AvailabilityValue,
        ir.IntegrityValue,
        ir.ApiConfidentiality,
        ir.ApiIntegrity,
        ir.ApiAvailability,
        ir.DataAvailability,
        ir.DataIntegrity,
        ir.DataConfidentiality,
        ir.DbConfidentiality,
        ir.DbIntegrity,
        ir.DbAvailability,
        ir.IsException,
        ir.IpRiskAcceptanceUserId,
        ir.IpStartDate,
        ir.IpExpiryDate,
        ir.IpRiskAcceptanceCreationDate,
        ir.IpRiskAcceptanceReason,
        ir.IpRiskAcceptanceScannerId,
        rs.CytwinRiskScore AS CyTwinRiskScore,
        CAST(ROUND(AVG(sr.CvssV3BaseScore),1) AS CHAR(4)) AS ScannerScore,
        rs.VulDiscoveryScore AS VulDiscoveryScore, 
        env.EnvScore AS AssetScore
      FROM ${assetInherentRisk} AS ir
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ir.CpmAssetId
      INNER JOIN ${scannerRecord} sr ON sr.CpmAssetId = am.CpmAssetId
      INNER JOIN ${crvmVulScore} rs ON rs.CpmAssetId = sr.CpmAssetId
      INNER JOIN ${crvmEnvScore} env ON env.CpmAssetId = sr.CpmAssetId 
      ${whereCondition}
      GROUP BY am.CpmAssetId ${sortQuery}
      LIMIT :limit OFFSET :offset`;

    const obj = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      result: obj,
      payloadCount: obj.length,
      totalCount: totalCount,
    });
  } catch (error) {
    //console.log("Error is:", error);
    loggerObj.writeLogError(
      "getDepartmentDetails",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};
