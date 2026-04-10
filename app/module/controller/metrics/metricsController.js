const constant = require("../../../config/constant");
const loggerObj = require("../../../core/logger.js");
const bcrypt = require("bcryptjs");
const sequelize = require("../../../core/mysql-db.js");

const { QueryTypes } = require("sequelize");
const { Op } = require("sequelize");
const { roundOffValue } = require("../../../helper/ciaScoreCalculation.js");
const { score_cal } = require("../../../helper/ciaScoreCalculation.js");
const tableAlias = require("../../../config/tableAlias.js");
const { parse } = require("yamljs");
const assetMaster = tableAlias.assetMaster;
const cytwinRiskScore = tableAlias.assetCytwinScore;
const assetScoreRecord = tableAlias.envScore;
const hardwareTable = tableAlias.assetHardware;
const hardwareType = tableAlias.assetHardwareType;
const humanResource = tableAlias.assetHumanResource;
const humanResourceDepartment = tableAlias.assetHumanResourceDepartment;
const vulnerabilityDisoveryScore = tableAlias.vulnerabilityDiscoveryScore;
const ciaImpactScores = tableAlias.impactCiaScores;
const nessusRiskScore = tableAlias.assetCytwinScore;
const scannerRecord = tableAlias.scannerResult;
const assetTable = tableAlias.asset;
const classification = tableAlias.assetDataClassifiaction;
const software = tableAlias.assetSoftware;
const licenceType = tableAlias.assetLicenseType;
const data = tableAlias.assetData;
const database = tableAlias.assetDatabase;
const databaseType = tableAlias.assetDatabaseType;
const api = tableAlias.assetApi;
const averageCiaScores = tableAlias.averageCiaScores;
const assetInherentRisk = tableAlias.assetInherentRisk;
const crvmEnvScore = tableAlias.crvmEnvScore;
const getScanNumber = require("../../../helper/getScanNumber.js");
const thresholdCytwinRiskScore = constant.thresholdCytwinRiskScore;
/*get details */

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

exports.getAssetRiskClassificationDetails = async (req, res, next) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  try {
    const obj = await sequelize.query(
      `select ir.ClassificationLevel, count( DISTINCT am.CpmAssetId) as Count from ${assetInherentRisk} ir
      Inner Join ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
      Inner Join ${scannerRecord} sr on sr.CpmAssetId = ir.CpmAssetId
      ${whereCondition}
      group by ir.ClassificationLevel
      ORDER BY FIELD
      (ir.ClassificationLevel , "PUBLIC", "Restricted","Sensitive","Confidential","Internal")`,
      { replacements: replacements, type: QueryTypes.SELECT }
    );
    let result = [];
    if (obj) {
      // Transforming the array into an object with systemType as keys
      const transformedObj = obj.map((item) => {
        return {
          key: item.ClassificationLevel,
          count: item.Count,
        };
      });
      return res.status(200).json({ result: transformedObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "getAssetRiskClassificationDetails",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

/*get details */

// asset system types
exports.getSystemType = async (req, res, next) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let { type } = req.params;
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  if (type) {
    type = type.toString();
    whereCondition += ` AND ir.SystemType = :type`;
    replacements.type = type;
  }
  try {
    const obj = await sequelize.query(
      `select ir.SystemType , COUNT(DISTINCT(am.CpmAssetId)) as Count 
      from ${assetInherentRisk} ir
      LEFT Join ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
      Inner Join ${scannerRecord} sr on sr.CpmAssetId = ir.CpmAssetId
      ${whereCondition}
      group by ir.SystemType ;`,
      { replacements: replacements, type: QueryTypes.SELECT }
    );

    if (obj) {
      const transformedObj = obj.map((item) => {
        return {
          key:
            item.SystemType && item.SystemType.trim() !== ""
              ? item.SystemType
              : "Others",
          count: item.Count,
        };
      });
      return res.status(200).json({ result: transformedObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getSystemType",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getHardwareType = async (req, res, next) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let { type } = req.params;
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  if (type) {
    type = type.toString();
    whereCondition += ` AND ir.HardwareType = :type`;
    replacements.type = type;
  }
  try {
    const obj = await sequelize.query(
      `select ir.HardwareType , COUNT(DISTINCT(am.CpmAssetId)) as Count 
      from ${assetInherentRisk} ir
      Inner Join ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
      Inner Join ${scannerRecord} sr on sr.CpmAssetId = ir.CpmAssetId
      ${whereCondition}
      group by ir.HardwareType ;`,
      { replacements: replacements, type: QueryTypes.SELECT }
    );

    if (obj) {
      const transformedObj = obj.map((item) => {
        return {
          key:
            item.HardwareType && item.HardwareType.trim() !== ""
              ? item.HardwareType
              : "Others",
          count: item.Count,
        };
      });
      return res.status(200).json({ result: transformedObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getHardwareType",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getAssetWeight = async (req, res, next) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  try {
    const obj = await sequelize.query(
      `select ir.AssetWeight, count(am.CpmAssetId) as Count 
      from ${assetInherentRisk} ir
      Inner Join ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
      Inner Join ${scannerRecord} sr on sr.CpmAssetId = ir.CpmAssetId
      ${whereCondition}
      group by ir.AssetWeight;`,
      { replacements: replacements, type: QueryTypes.SELECT }
    );

    if (obj) {
      // Transforming the array into an object with systemType as keys
      const transformedObj = obj.map((item) => {
        return {
          key: item.AssetWeight,
          count: item.Count,
        };
      });
      return res.status(200).json({ result: transformedObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "getAssetWeight",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

/*get details*/
exports.getSeverityDetails = async (req, res, next) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  try {
    const obj = await sequelize.query(
      `select ir.SeverityOfThreat, count(am.CpmAssetId) as Count 
      from ${assetInherentRisk} ir
      Inner Join ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
      Inner Join ${scannerRecord} sr on sr.CpmAssetId = ir.CpmAssetId
      ${whereCondition}
       group by ir.SeverityOfThreat;`,
      { replacements: replacements, type: QueryTypes.SELECT }
    );

    if (obj) {
      // Transforming the array into an object with systemType as keys
      const transformedObj = obj.map((item) => {
        return {
          key: item.SeverityOfThreat,
          count: item.Count,
        };
      });
      return res.status(200).json({ result: transformedObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "getSeverityDetails",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

//get asset_location counts
exports.getAssetLocationCount = async (req, res, next) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  try {
    const obj = await sequelize.query(
      `
          SELECT ir.assetLocation, 
          COUNT(DISTINCT am.CpmAssetId) as Count 
          FROM ${assetInherentRisk} ir
          Inner Join ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
          Inner Join ${scannerRecord} sr on sr.CpmAssetId = ir.CpmAssetId
          ${whereCondition}
          GROUP BY ir.assetLocation
      `,
      { replacements: replacements, type: QueryTypes.SELECT }
    );

    if (obj) {
      // Transforming the array into an object with systemType as keys
      const transformedObj = obj.map((item) => {
        return {
          key:
            item.assetLocation && item.assetLocation.trim() !== ""
              ? item.assetLocation
              : "Others",
          count: item.Count,
        };
      });

      return res.status(200).json({ result: transformedObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    //console.log("error is:" + error);
    let errorMessage = error.message != undefined ? error.message : "";
    let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    let errorStack = error.stack != undefined ? error.stack : "";

    // Write error in log file
    loggerObj.writeLogError(
      "getAssetLocationCount",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getAssetComplexityCounts = async (req, res) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }

  try {
    const obj = await sequelize.query(
      `
        WITH categories AS (
          SELECT 'High' AS AssetCriticality, 1 AS sortOrder
          UNION ALL SELECT 'Medium', 2
          UNION ALL SELECT 'Low', 3
          UNION ALL SELECT 'Others', 4
        )
        SELECT 
          c.AssetCriticality,
          COALESCE(t.Count, 0) AS Count
        FROM categories c
        LEFT JOIN (
          SELECT 
            CASE 
              WHEN ir.AssetCriticality IS NULL OR TRIM(ir.AssetCriticality) = '' 
                THEN 'Others' 
              ELSE ir.AssetCriticality 
            END AS AssetCriticality,
            COUNT(DISTINCT am.CpmAssetId) AS Count
          FROM ${assetInherentRisk} ir
          INNER JOIN ${assetMaster} am 
            ON am.CpmAssetId = ir.CpmAssetId
          Inner Join ${scannerRecord} sr on sr.CpmAssetId = ir.CpmAssetId  
          ${whereCondition}
          GROUP BY 
            CASE 
              WHEN ir.AssetCriticality IS NULL OR TRIM(ir.AssetCriticality) = '' 
                THEN 'Others' 
              ELSE ir.AssetCriticality 
            END
        ) t ON c.AssetCriticality = t.AssetCriticality
        ORDER BY c.sortOrder;
      `,
      { replacements: replacements, type: QueryTypes.SELECT }
    );

    const transformedObj = obj.map(item => ({
      key: item.AssetCriticality,
      count: item.Count
    }));

    return res.status(200).json({ result: transformedObj });
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getAssetComplexityCounts",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};


//get PrivilegesRequired counts
exports.getPrivilegesRequiredCounts = async (req, res) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  try {
    const obj = await sequelize.query(
      `
          SELECT ir.PrivilegesRequired, 
          COUNT(DISTINCT am.CpmAssetId) as Count 
          FROM ${assetInherentRisk} ir
          Inner Join ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
          Inner Join ${scannerRecord} sr on sr.CpmAssetId = ir.CpmAssetId
          ${whereCondition}
          GROUP BY ir.PrivilegesRequired
      `,
      { replacements: replacements, type: QueryTypes.SELECT }
    );

    if (obj) {
      // Transforming the array into an object with systemType as keys
      const transformedObj = obj.map((item) => {
        return {
          key: item.PrivilegesRequired,
          count: item.Count,
        };
      });

      return res.status(200).json({ result: transformedObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    //console.log("error is:" + error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "getPrivilegesRequiredCounts",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: errorMessage,
    });
  }
};

//get userInteractions counts
exports.getUserInteractionCounts = async (req, res) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  try {
    const obj = await sequelize.query(
      `
          SELECT ir.UserInteraction, 
          COUNT(DISTINCT am.CpmAssetId) as Count 
          FROM ${assetInherentRisk} ir
          Inner Join ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
          Inner Join ${scannerRecord} sr on sr.CpmAssetId = ir.CpmAssetId
          ${whereCondition}
          GROUP BY ir.UserInteraction
      `,
      { replacements: replacements, type: QueryTypes.SELECT }
    );

    if (obj) {
      // Transforming the array into an object with systemType as keys
      const transformedObj = obj.map((item) => {
        return {
          key: item.UserInteraction,
          count: item.Count,
        };
      });

      return res.status(200).json({ result: transformedObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in log file
    loggerObj.writeLogError(
      "getUserInteractionCounts",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getOSCategoryCounts = async (req, res) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  try {
    const obj = await sequelize.query(
      `
          SELECT ir.OSCategory, 
          COUNT(DISTINCT am.CpmAssetId) as Count 
          FROM ${assetInherentRisk} ir
          Inner Join ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
          Inner Join ${scannerRecord} sr on sr.CpmAssetId = ir.CpmAssetId
          ${whereCondition}
          GROUP BY ir.OSCategory
      `,
      { replacements: replacements, type: QueryTypes.SELECT }
    );

    if (obj) {
      // Transforming the array into an object with systemType as keys
      const transformedObj = obj.map((item) => {
        return {
          key:
            item.OSCategory && item.OSCategory.trim() !== ""
              ? item.OSCategory
              : "Others",
          count: item.Count,
        };
      });

      return res.status(200).json({ result: transformedObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in log file
    loggerObj.writeLogError(
      "getOSCategoryCounts",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};


exports.calculateGlobalCIAScrore = async () => {
  try {
    const tables = [data, software, api, hardwareTable, database];

    const scorePromises = tables.map((table) => calculateScore(table));
    const scores = await Promise.all(scorePromises);

    const sum = scores.reduce((acc, score) => acc + score, 0);
    const totalScore = (sum / (99 * tables.length)) * 100;
    const finalResult = roundOffValue(parseInt(totalScore));

    //console.log("calculateGlobalCIAScrore is", finalResult);

    return finalResult;
  } catch (error) {
    console.error("Error occurred:", error);

    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    loggerObj.writeLogError(
      "calculateGlobalCIAScrore",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    throw new Error(errorMessage);
  }
};





exports.getClassificationByType = async (req, res, next) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let { type } = req.params;
  if (type) {
    type = type.toString();
    replacements.type = type;
  }
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  if (type) {
    whereCondition += ` AND ir.ClassificationLevel = :type`;
  }
  try {
    const obj = await sequelize.query(
      `SELECT ir.ClassificationLevel, count(Distinct(am.CpmAssetId)) as count 
      from ${assetInherentRisk} ir
       INNER JOIN ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
       Inner Join ${scannerRecord} sr on sr.CpmAssetId = ir.CpmAssetId
       ${whereCondition}
       group by  ir.ClassificationLevel;`,
      { replacements: replacements, type: QueryTypes.SELECT }
    );
    if (obj) {
      const transformedObj = obj.map((item) => {
        return {
          key: item.ClassificationLevel,
          count: item.count,
        };
      });
      return res.status(200).json({ result: transformedObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getClassificationByType",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.getDepartmentByType = async (req, res, next) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let { type } = req.params;
  if (type) {
    type = type.toString();
    replacements.type = type;
  }
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  if (type) {
    whereCondition += ` AND ir.Department = :type`;
  }
  try {
    const obj = await sequelize.query(
      `SELECT ir.Department as Department, count(Distinct(ir.CpmAssetId)) as count 
       from ${assetInherentRisk}  ir
       INNER JOIN ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
       INNER JOIN ${scannerRecord} sr on sr.CpmAssetId = am.CpmAssetId
       ${whereCondition}
       group by ir.Department;`,
      { replacements: replacements, type: QueryTypes.SELECT }
    );
    if (obj) {
      const transformedObj = obj.map((item) => {
        return {
          key: item.Department,
          count: item.count,
        };
      });
      return res.status(200).json({ result: transformedObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getClassificationByType",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

/////////////////////////////////////////////////
exports.riskImpact = async (req, res, next) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  try {
    let query = `select avg(es.AvgCIAScore) as Score from ${crvmEnvScore} es
      Inner Join ${assetMaster} am on am.CpmAssetId = es.CpmAssetId ${whereCondition}`;
    let result = await sequelize.query(`${query}`, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    if (result) {
      return res.status(200).json({
        success: "True",
        message: `Risk Score Provided`,
        payload: {"score": roundOffValue(parseInt(result[0]["Score"]))},
        payloadCount: 0,
        netCount: 0,
      });
      } else {
      return res.status(200).json({
        success: "False",
        message: `Risk Score Provided`,
        payload: {},
        payloadCount: 0,
        netCount: 0
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "riskImpact",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

const calculateScore = async () => {
  const obj = await sequelize.query(
    `SELECT ConfidentialityValue, IntegrityValue, AvailabilityValue,ApiConfidentiality,ApiIntegrity,ApiAvailability,DataConfidentiality,DataAvailability,DataIntegrity,DbConfidentiality,DbIntegrity,DbAvailability FROM ${assetInherentRisk}`,{ type: QueryTypes.SELECT }
  );
  if (!obj || !obj.length) {return 0;}
  let assetSum = 0,apiSum=0,dataSum=0,databaseSum=0;
  for (const row of obj) {
    const { ConfidentialityValue, IntegrityValue, AvailabilityValue, ApiConfidentiality, ApiIntegrity, ApiAvailability,DataConfidentiality,DataAvailability,DataIntegrity,DbConfidentiality,DbIntegrity,DbAvailability } = row;
    assetSum += score_cal(ConfidentialityValue, IntegrityValue, AvailabilityValue);
    apiSum += score_cal(ApiConfidentiality, ApiIntegrity, ApiAvailability);
    dataSum += score_cal(DataConfidentiality,DataIntegrity,DataAvailability);
    databaseSum += score_cal(DbConfidentiality,DbIntegrity,DbAvailability);
  }
  return (assetSum+apiSum+dataSum+databaseSum) / (99 * obj.length) * 100;
};
exports.globalCIAScore = async (req, res, next) => {
  try {
    //let finalResult = await exports.calculateGlobalCIAScrore();
    let result = await calculateScore();
    if (result) {
      return res.status(200).json({
        success: "True",
        message: `Global CIA Score Provided`,
        payload: {"score": roundOffValue(parseInt(result))},
        payloadCount: 0,
        netCount: 0,
      });
      } else {
      return res.status(200).json({
        success: "False",
        message: `Global CIA Score Provided`,
        payload: {},
        payloadCount: 0,
        netCount: 0
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "globalCIAScore",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};
exports.globalEnvScore = async (req, res, next) => {
  let { zoneId } = req.query;
  let replacements = { zoneId: zoneId };
  let whereCondition = `WHERE am.IpAddress IS NOT NULL and es.IsActive = 1`;
  if (zoneId) {
    whereCondition += ` AND am.zoneId = :zoneId`;
  }
  try {
    let result = await sequelize.query(
      `select avg(es.EnvScore) as Score from ${crvmEnvScore} es
      Inner Join ${assetMaster} am on am.CpmAssetId = es.CpmAssetId
      ${whereCondition}`,
      { replacements: replacements, type: QueryTypes.SELECT }
    );

    let score = result[0]["Score"];
    if (score > 10) score = 10;
    return res.status(200).json({
      result: {
        envScore: parseFloat(score).toFixed(1),
      },
    });
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "riskImpact",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

const calculateValues = async (attribute_name, zone_id) => {
  if(attribute_name==="Database"){attribute_name="Db";}
  let obj;
  obj = await sequelize.query(
  `SELECT 
  avg(Case
   when ${attribute_name+"Confidentiality"}="Low" then 11
   when ${attribute_name+"Confidentiality"}="Medium" then 22
   when ${attribute_name+"Confidentiality"}="High" then 33
   else 0
   End)/(33)*100 as confidentialityScore,
   avg(Case
   when ${attribute_name+"Integrity"}="Low" then 11
   when ${attribute_name+"Integrity"}="Medium" then 22
   when ${attribute_name+"Integrity"}="High" then 33
   else 0
   End)/(33)*100 as integrityScore,
   avg(Case
   when ${attribute_name+"Availability"}="Low" then 11
   when ${attribute_name+"Availability"}="Medium" then 22
   when ${attribute_name+"Availability"}="High" then 33
   else 0
   End)/(33)*100 as availabilityScore
   from ${assetInherentRisk} ir 
   inner join ${assetMaster} am on am.CpmAssetId=ir.CpmAssetId where am.ZoneId=${zone_id};`,
    { type: QueryTypes.SELECT }
  );
  if (!obj) {
    return 0
  }
  obj[0]["confidentialityScore"] = roundOffValue(parseInt(obj[0]["confidentialityScore"]));
  obj[0]["integrityScore"] = roundOffValue(parseInt(obj[0]["integrityScore"]));
  obj[0]["availabilityScore"] = roundOffValue(parseInt(obj[0]["availabilityScore"]));
  return obj;
};
exports.getCIAMetrics = async (req, res) => {
  let { zoneId,type } = req.query;
  let replacements = { zoneId: zoneId };
  let whereCondition = `WHERE am.IpAddress IS NOT NULL`;
  if (zoneId) {whereCondition += ` AND am.zoneId = :zoneId`;}
  try {
    const obj = await sequelize.query(`select 
      (sum(ir.${type+"CIAScore"})/(99 * 17))*100 as CIAScore from ${crvmEnvScore} ir
      Inner Join ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
      ${whereCondition};`,
      { replacements: replacements, type: QueryTypes.SELECT }
    );
    let [ciaScores] = await calculateValues(type,zoneId);
    if (obj) {
      return res.status(200).json({
        success: "True",
        message: `CIA Score for ${type} Provided`,
        payload: {"score": roundOffValue(parseInt(obj[0]["CIAScore"])),...ciaScores},
        payloadCount: 0,
        netCount: 0,
      });
      } else {
      return res.status(200).json({
        success: "False",
        message: `CIA Score for ${type} Provided`,
        payload: {},
        payloadCount: 0,
        netCount: 0
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "getCIAMetrics",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};


exports.getPrioritisedAssetCount = async (req, res, next) => {
  try {
    const { zoneId, scannerId } = req.query;

    const scannerRef = await getScanNumber.getLatestScanReferenceNumber(req);
    const cytwinScoreThreshold = await thresholdValue(scannerId);

    const replacements = {
      zoneId,
      scannerId,
      scannerRef,
      cytwinScoreThreshold
    };

    const query = `
      SELECT COUNT(DISTINCT sr.CpmAssetId) AS count
      FROM ${scannerRecord} sr
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
      INNER JOIN ${assetInherentRisk} ah ON ah.CpmAssetId = sr.CpmAssetId
      INNER JOIN ${tableAlias.crvmVulScore} rsd ON rsd.CpmAssetId = sr.CpmAssetId
      LEFT JOIN ${tableAlias.ransomwareDataCisa} rw ON rw.cveID = sr.CveId
      LEFT JOIN ${tableAlias.exploitDbData} ed ON ed.cveId = sr.CveId
      WHERE sr.IsActive = 1
        AND sr.StatusId = 2
        AND sr.ScannerId = :scannerId
        AND sr.ScanRefNumber = :scannerRef
        AND sr.CveId IS NOT NULL
        AND am.ZoneId = :zoneId
        AND rsd.ScannerId = :scannerId
        AND rsd.ScanRefNumber = :scannerRef
        AND ah.IsException = 0
        AND (
          rsd.CytwinRiskScore >= :cytwinScoreThreshold
          OR rw.cveID IS NOT NULL
          OR ed.cveId IS NOT NULL
        )
        AND sr.CpmAssetId NOT IN (
          SELECT ah2.CpmAssetId
          FROM ${assetInherentRisk} ah2
          WHERE ah2.IsException = 1
            AND ah2.IpRiskAcceptanceScannerId = :scannerId
            AND CURDATE() BETWEEN DATE(ah2.IpStartDate) AND DATE(ah2.IpExpiryDate)
        );
    `;

    const result = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT
    });

    if (result && result.length > 0) {
      return res.status(200).json({
        success: "True",
        message: `Data Fetched Successfully`,
        payload: result,
      });
    }

    return res.status(200).json({
      success: "True",
      message: `Data Fetched Successfully`,
      payload: 0,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getPrioritisedAssetCount",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error"
    });
  }
};
