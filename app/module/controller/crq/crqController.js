const constant = require("../../../config/constant.js");
const loggerObj = require("../../../core/logger.js");
const bcrypt = require("bcryptjs");
const sequelize = require("../../../core/mysql-db.js");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../../../config/tableAlias.js");
const { getLatestScanReferenceNumber } = require("../../../helper/getScanNumber.js");
const crqMainDetails = require("../../models/crqAssetData.js");
const assetCrq = tableAlias.assetCrq;
const assetMaster = tableAlias.assetMaster;
const zScore = tableAlias.zScore;
const assetHardware = tableAlias.assetHardware;
const scannerResult = tableAlias.scannerResult;
const crqAssetCriticality = tableAlias.crqAssetCriticality;
const crqAssetCriticalityTypes = tableAlias.crqAssetCriticalityTypes;
const crqAssetReachability = tableAlias.crqAssetReachability;
const crqAssetReachabilityType = tableAlias.crqAssetReachabilityType;
const crqAssetWeight = tableAlias.crqAssetWeight;
const crqAssetWeightType = tableAlias.crqAssetWeightType;
const crqControlThreat = tableAlias.crqControlThreat;
const crqControlThreatType = tableAlias.crqControlThreatType;
const crqThreatExposure = tableAlias.crqThreatExposure;
const crqThreatExposureType = tableAlias.crqThreatExposureType;
const crqAssetData = tableAlias.crqAssetData
const crqSecurityDomainScore = tableAlias.crqSecurityDomainScore
const envScoreCal = tableAlias.envScoreCal
const vulScoreDiscoveryCal = tableAlias.vulScoreDiscoveryCal
const crqFormula = require("../../../helper/crqFormulaCalculation.js")
const crvmEnvScore = tableAlias.crvmEnvScore;
const crvmVulScore = tableAlias.crvmVulScore;
const crqFormulaTable = tableAlias.crqFormula;
const getScanNumber = require("../../../helper/getScanNumber.js")
const crqWeightedCybersecurityRisk = tableAlias.crqWeightedCybersecurityRisk;
const crqMaster = tableAlias.crqMasterResult;
const crqMasterInput = tableAlias.crqMaster
const { Op } = require("sequelize");
const assetFinance = tableAlias.assetFinance
const crqAssetOverview = tableAlias.crqAssetOverview
const threatTable = tableAlias.threat;
const controlTable = tableAlias.control;
const crqAssetOverviewTotal = tableAlias.crqAssetOverviewTotal
const crqAssumption = require("../../models/crqAssumption.js")
const crqAssumptionTable = tableAlias.crqAssumption
const crqCategoryModel = require("../../models/crqCategory.js")
const crqMasterModel = require("../../models/crqMaster.js")
function getSeverity(score) {
  const val = Number(score);
  if (isNaN(val)) return null;
  if (val < 3) return 'Low';
  if (val < 6) return 'Medium';
  if (val <= 8) return 'High';
  return 'Critical';
}

exports.AssetCrq = async (req, res, next) => {
  let { hostIp, zoneId, scannerId } = req.query;
  let ScanRefNumber = await getLatestScanReferenceNumber(req);
  let replacements = { scannerId, zoneId, ScanRefNumber };
  let whereCondition = `WHERE sr.IsActive = 1 AND sr.StatusId=2 AND sr.ScannerId = :scannerId AND am.ZoneId = :zoneId AND sr.ScanRefNumber = :ScanRefNumber`;
  
  if (hostIp) {
    whereCondition += ` AND am.HostIP = :hostIp`;
    replacements.hostIp = hostIp;
  }
  
  try {
    let query = `SELECT am.AssetId, am.HostIP, ac.LossMaginitude 
                 FROM ${assetCrq} ac 
                 INNER JOIN ${assetMaster} am ON am.Id = ac.AssetFkId
                 INNER JOIN ${scannerResult} sr ON sr.AssetFkId = am.Id
                 ${whereCondition}
                 GROUP BY am.HostIP`;
    
    const obj = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });
    
    return res.status(200).json({
      success: obj.length > 0,
      message: obj.length > 0 ? "Data fetched successfully" : "Data fetched unsuccessfully",
      payload: obj,
      payloadCount: obj.length,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      error: error.message || "Unknown error",
    });
  }
};


exports.getcrqAssetCriticality = async (req, res, next) => {
  try {
    const { categoryId } = req.query;
    let result = [];
    let query;
    let replacements = {};

    if (categoryId) {
      query = `SELECT COUNT(1) OVER() AS totalCount, act.Id, act.AssetCriticalityId, ac.Category, act.AssetType, act.BusinessImpactLevel, act.Justification  
               FROM ${crqAssetCriticalityTypes} act
               INNER JOIN ${crqAssetCriticality} ac ON ac.Id = act.AssetCriticalityId
               WHERE ac.Id = :categoryId AND ac.IsActive = 1`;

      replacements.categoryId = categoryId;
    } else {
      query = `SELECT COUNT(1) OVER() AS totalCount, Id, Category, CreatedDate, UpdatedDate 
               FROM ${crqAssetCriticality} 
               WHERE IsActive = 1`;
    }

    result = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      payload: result,
      totalCount: result.length
    });

  } catch (error) {
    console.error("Error in getcrqAssetCriticality:", error.message, error.stack);
    loggerObj.writeLogError(
      "getcrqAssetCriticality",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
};



exports.getcrqAssetReachability = async (req, res, next) => {
  try {
    const { categoryId } = req.query;
    let result = [];
    let query;
    let replacements = {};

    if (categoryId) {
      query = `SELECT COUNT(1) OVER() AS totalCount, art.Id, art.AssetReachabilityId, ar.Category, art.AssetType, art.RiskScore  
               FROM ${crqAssetReachabilityType} art
               INNER JOIN ${crqAssetReachability} ar ON ar.Id = art.AssetReachabilityId
               WHERE ar.Id = :categoryId AND ar.IsActive = 1`;

      replacements.categoryId = categoryId;
    } else {
      query = `SELECT COUNT(1) OVER() AS totalCount, Id, Category, CreatedDate, UpdatedDate 
               FROM ${crqAssetReachability} 
               WHERE IsActive = 1`;
    }

    result = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      payload: result,
      totalCount: result.length,
    });

  } catch (error) {
    console.error("Error in getcrqAssetReachability:", error.message, error.stack);
    loggerObj.writeLogError(
      "getcrqAssetReachability",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
};



exports.getcrqAssetWeight = async (req, res, next) => {
  try {
    const { categoryId } = req.query;
    let result = [];
    let query;
    let replacements = {};

    if (categoryId) {
      query = `SELECT COUNT(1) OVER() AS totalCount, awt.Id, awt.AssetWeightId, aw.Category, awt.AssetType, 
                      awt.SeverityImpactLevel, awt.Justification  
               FROM ${crqAssetWeightType} awt
               INNER JOIN ${crqAssetWeight} aw ON aw.Id = awt.AssetWeightId
               WHERE aw.Id = :categoryId AND aw.IsActive = 1`;

      replacements.categoryId = categoryId;
    } else {
      query = `SELECT COUNT(1) OVER() AS totalCount, Id, Category, CreatedDate, UpdatedDate 
               FROM ${crqAssetWeight} WHERE IsActive = 1`;
    }

    result = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      payload: result,
      totalCount: result.length,
    });

  } catch (error) {
    console.error("Error in getcrqAssetWeight:", error.message, error.stack);
    loggerObj.writeLogError(
      "getcrqAssetWeight",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
};



exports.getcrqControlThreat = async (req, res, next) => {
  try {
    const { categoryId } = req.query;
    let result = [];
    let query;
    let replacements = {};

    if (categoryId) {
      query = `SELECT COUNT(1) OVER() AS totalCount, ctt.Id, ctt.ControlThreatId, ct.Category, ctt.ControlName, 
                      ctt.FinalScore, ctt.Justification  
               FROM ${crqControlThreatType} ctt
               INNER JOIN ${crqControlThreat} ct ON ct.Id = ctt.ControlThreatId
               WHERE ct.Id = :categoryId AND ct.IsActive = 1`;

      replacements.categoryId = categoryId;
    } else {
      query = `SELECT COUNT(1) OVER() AS totalCount, Id, Category, CreatedDate, UpdatedDate 
               FROM ${crqControlThreat} WHERE IsActive = 1`;
    }

    result = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      payload: result,
      totalCount: result.length,
    });

  } catch (error) {
    console.error("Error in getcrqControlThreat:", error.message, error.stack);
    loggerObj.writeLogError(
      "getcrqControlThreat",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
};


exports.getcrqThreatExposure = async (req, res, next) => {
  try {
    const { categoryId } = req.query;
    let result = [];
    let query;
    let replacements = {};

    if (categoryId) {
      query = `SELECT cte.Id, cte.Category, ctet.AttackType, ctet.RiskScore, ctet.Justification
               FROM ${crqThreatExposureType} ctet
               INNER JOIN ${crqThreatExposure} cte ON cte.Id = ctet.ThreatExposureId
               WHERE cte.Id = :categoryId AND cte.IsActive = 1`;

      replacements.categoryId = categoryId;
    } else {
      query = `SELECT Id, Category, CreatedDate, UpdatedDate 
               FROM ${crqThreatExposure} 
               WHERE IsActive = 1`;
    }

    result = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      payload: result,
      totalCount: result.length,
    });
  } catch (error) {
    console.error("Error in getcrqThreatExposure:", error.message, error.stack);
    loggerObj.writeLogError(
      "getcrqThreatExposure",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
};



exports.getCrqDetails = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let ScanRefNumber = await getLatestScanReferenceNumber(req);

    let query = `SELECT DISTINCT cmt.AssetFkId, cmt.Id, cmt.SecurityDomainId, cmt.AssetValue, 
                 cmt.CompensatoryControl, cmt.CompensatoryControlAmount,  
                 cmt.TotalCompensatoryControlNumbers, cmt.ALE_b, cmt.ALE_a, cmt.CapitalSecurity, 
                 cmt.ActualLossMagnitude, cmt.ExpectedLossMagnitude, cmt.TotalYear, 
                 cmt.Depreciation, cmt.EconomicCapital, cmt.NumberOfPastIncidents, 
                 cmt.TotalObservedPeriod, cmt.ThreatExposure, cmt.AssetReachability, 
                 cmt.AssetWeight, cmt.AssetCriticality, cmt.SecurityCost, 
                 cmt.EstimatedLossPerEvent 
                 FROM ${assetFinance} cmt
                 INNER JOIN ${assetMaster} am ON am.Id = cmt.AssetFkId
                 INNER JOIN ${scannerResult} sr ON sr.AssetFkId = cmt.AssetFkId
                 WHERE sr.ScannerId = :scannerId 
                 AND am.ZoneId = :zoneId 
                 AND sr.ScanRefNumber = :ScanRefNumber`;

    const obj = await sequelize.query(query, {
      replacements: { scannerId, zoneId, ScanRefNumber },
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: obj.length > 0,
      message: obj.length > 0 ? "Details fetched for CRQ" : "Data unable to fetch",
      payload: obj,
      payloadCount: obj.length,
    });

  } catch (error) {
    console.error("Error in getCrqDetails:", error.message, error.stack);
    loggerObj.writeLogError(
      "getCrqDetails",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};


exports.globalCpre = async (req, res, next) => {
  try {
    let { zoneId } = req.query;

    let query = `
          SELECT SUM(ad.ALE_b) as ALE_b, SUM(ad.ALE_a) as ALE_a, 
                 SUM(ad.CompensatoryControlAmount) as CompensatoryControlAmount
          FROM ${assetFinance} ad
          INNER JOIN (
            SELECT DISTINCT Id FROM ${assetMaster} WHERE ZoneId = :zoneId
          ) am ON ad.AssetFkId = am.Id;`;

    const [result] = await sequelize.query(query, {
      replacements: { zoneId },
      type: QueryTypes.SELECT,
    });

    if (!result || result.ALE_b === null || result.ALE_a === null || result.CompensatoryControlAmount === null) {
      return res.status(200).json({
        success: false,
        message: "No data available for CPRE calculation",
        payload: null,
      });
    }

    const riskReduction = result.ALE_b - result.ALE_a;
    const CPREResult =
      result.CompensatoryControlAmount !== 0
        ? parseFloat((riskReduction / result.CompensatoryControlAmount).toFixed(2))
        : 0;

    return res.status(200).json({
      success: true,
      message: "Global CPRE fetched successfully",
      payload: CPREResult,
    });

  } catch (error) {
    console.error("Error in globalCpre:", error.message, error.stack);
    loggerObj.writeLogError("globalCpre", error.message, error.statusCode || 500, error.stack || "");
    return res.status(500).json({ error: "Internal Server Error" });
  }
};



exports.updateCrqDetails = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let { 
      Id, AssetValue, CompensatoryControl, CompensatoryControlAmount, TotalCompensatoryControlNumbers,
      ALE_b, ALE_a, CapitalSecurity, ActualLossMagnitude, ExpectedLossMagnitude, TotalYear, Depreciation,
      EconomicCapital, NumberOfPastIncidents, TotalObservedPeriod, ThreatExposure, AssetReachability,
      AssetWeight, AssetCriticality, SecurityCost, EstimatedLossPerEvent 
    } = req.body;

    if (!Id || isNaN(Id) || Id <= 0) {
      return res.status(422).json({
        message: "Validation error.",
        errors: { message: "Valid Id is mandatory" },
      });
    }

    let query = `
      SELECT cmt.Id 
      FROM ${assetFinance} cmt
      INNER JOIN ${assetMaster} am ON am.Id = cmt.AssetFkId
      INNER JOIN ${scannerResult} sr ON sr.AssetFkId = cmt.AssetFkId
      WHERE am.zoneId = :zoneId AND sr.scannerId = :scannerId AND cmt.Id = :Id;
    `;

    const Crqobj = await sequelize.query(query, {
      replacements: { zoneId, scannerId, Id },
      type: QueryTypes.SELECT,
    });

    if (!Crqobj || !Array.isArray(Crqobj) || Crqobj.length === 0) {
      return res.status(422).json({
        message: "Validation error.",
        errors: { message: "Details provided are incorrect or do not exist." },
      });
    }

    const crqDetails = {
      AssetValue, 
      CompensatoryControl, 
      CompensatoryControlAmount, 
      TotalCompensatoryControlNumbers,
      ALE_b, ALE_a, 
      CapitalSecurity, 
      ActualLossMagnitude, 
      ExpectedLossMagnitude, 
      TotalYear, 
      Depreciation,
      EconomicCapital, 
      NumberOfPastIncidents, 
      TotalObservedPeriod, 
      ThreatExposure, 
      AssetReachability,
      AssetWeight, 
      AssetCriticality, 
      SecurityCost, 
      EstimatedLossPerEvent,
      UpdatedDate: new Date(),
    };

    const [updated] = await crqMainDetails.update(crqDetails, {
      where: { Id: { [Op.eq]: Id } },
    });

    if (updated) {
      return res.status(200).json({ message: "Details updated successfully" });
    } else {
      return res.status(500).json({ message: "Update failed, no changes made." });
    }

  } catch (error) {
    console.error("Error in updateCrqDetails:", error.message, error.stack);
    loggerObj.writeLogError(
      "updateCrqDetails",
      error.message,
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};



exports.acrsScore = async (req, res, next) => {
  try {
    let { zoneId, securityDomain } = req.query;

    let whereCondition = `WHERE am.ZoneId = :zoneId`;
    let replacements = { zoneId };

    if (securityDomain) {
      let securityDomainArray = Array.isArray(securityDomain) ? securityDomain : securityDomain.split(",");
      securityDomainArray = securityDomainArray.filter(id => !isNaN(id)); // Remove invalid IDs

      if (securityDomainArray.length > 0) {
        whereCondition += ` AND sc.Id IN (:securityDomain)`;
        replacements.securityDomain = securityDomainArray;
      }
    }

    let query = `
      SELECT COALESCE(SUM(sc.WeightedScore), 0) as acrsScore
      FROM ${crqSecurityDomainScore} sc
      INNER JOIN ${assetFinance} ad ON ad.SecurityDomainId = sc.Id
      INNER JOIN ${assetMaster} am ON am.Id = ad.AssetFkId
      ${whereCondition};
    `;

    const [result] = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const acrsValue = result?.acrsScore || 0;

    const classifyAcrs = (value) => {
      if (value > 80) return "Strong cybersecurity resilience.";
      if (value >= 50) return "Moderate resilience, needs improvements.";
      return "High cyber risk exposure, needs urgent action.";
    };

    return res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      payload: {
        ACRS: {
          Value: acrsValue,
          Description: classifyAcrs(acrsValue),
        },
      },
    });

  } catch (error) {
    console.error("Error in acrsScore:", error.message, error.stack);
    loggerObj.writeLogError(
      "acrsScore",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};



exports.acrsList = async (req, res, next) => {
  try {
    let { zoneId } = req.query;
    let { securityDomain } = req.body;
    let whereCondition = `WHERE am.ZoneId = :zoneId`;
    let replacements = { zoneId };

    if (securityDomain && Array.isArray(securityDomain) && securityDomain.length > 0) {
      let validSecurityDomains = securityDomain.filter(id => !isNaN(id)); 

      if (validSecurityDomains.length > 0) {
        whereCondition += ` AND sc.Id IN (:securityDomain)`;
        replacements.securityDomain = validSecurityDomains;
      }
    }

    let query = `
      SELECT Id, SecurityDomain, WeightedScore AS acrsScore
      FROM ${crqSecurityDomainScore} sc
      ${whereCondition};
    `;

    const result = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      payload: result,
      payloadCount: result.length,
    });

  } catch (error) {
    console.error("Error in acrsList:", error.message, error.stack);
    loggerObj.writeLogError(
      "acrsList",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};


exports.wcrScore = async (req, res, next) => {
  try {
    let { zoneId, riskTypeId } = req.query;

    let whereCondition = `WHERE am.ZoneId = :zoneId`;
    let replacements = { zoneId };
    if (riskTypeId) {
      let riskTypeArray = Array.isArray(riskTypeId) ? riskTypeId : riskTypeId.split(",");
      let validRiskTypes = riskTypeArray.filter(id => !isNaN(id));
      if (validRiskTypes.length > 0) {
        whereCondition += ` AND wcr.Id IN (:riskTypeId)`;
        replacements.riskTypeId = validRiskTypes;
      }
    }
    let query = `
      SELECT COALESCE(SUM(wcr.WeightedRisk), 0) as wcrScore
      FROM ${crqWeightedCybersecurityRisk} wcr
      INNER JOIN ${assetFinance} ad ON ad.SecurityDomainId = wcr.Id
      INNER JOIN ${assetMaster} am ON am.Id = ad.AssetFkId
      ${whereCondition};
    `;
    const [result] = await sequelize.query(query, { replacements, type: QueryTypes.SELECT });
    return res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      payload: result.wcrScore
    });
  } catch (error) {
    loggerObj.writeLogError(
      "wcrScore",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};


exports.listWcr = async (req, res, next) => {
  try {
    let { zoneId } = req.query;
    let query = `
      SELECT Id, RiskType, WeightedRisk as wcrScore
      FROM ${crqWeightedCybersecurityRisk}
      WHERE ZoneId = :zoneId;
    `;

    const result = await sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements: { zoneId }
    });

    return res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      payload: result,
      payloadCount: result.length || 0
    });

  } catch (error) {
    loggerObj.writeLogError(
      "listWcr",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({ error: error.message || "Server error" });
  }
};


exports.getSecurityDomain = async (req, res, next) => {
  try {
    let { zoneId } = req.query;
    let query = `
      SELECT DISTINCT sd.Id, sd.SecurityDomain, sd.Score, sd.Weight, sd.WeightedScore
      FROM ${crqSecurityDomainScore} sd
      INNER JOIN ${assetFinance} ad ON ad.SecurityDomainId = sd.Id
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ad.CpmAssetId
      WHERE am.ZoneId = :zoneId;
    `;

    const result = await sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements: { zoneId }
    });

    return res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      payload: result,
      totalCount: result.length || 0
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getSecurityDomain",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );
    return res.status(500).json({ error: error.message || "Server error" });
  }
};


exports.globalCcei = async (req, res, next) => {
  try {
    let { zoneId } = req.query;
    let query = `
      SELECT 
        SUM(ad.ALE_b) AS ALE_b, 
        SUM(ad.ALE_a) AS ALE_a, 
        SUM(ad.SecurityCost) AS TotalSecurityCost
      FROM ${assetFinance} ad
      INNER JOIN (
          SELECT DISTINCT Id FROM ${assetMaster} WHERE ZoneId = :zoneId
      ) am ON ad.CpmAssetId = am.CpmAssetId;
    `;

    const [obj] = await sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements: { zoneId }
    });

    if (!obj || obj.ALE_b === null || obj.ALE_a === null || obj.TotalSecurityCost === null) {
      return res.status(200).json({
        success: false,
        message: "No data found",
        payload: [],
        payloadCount: 0,
      });
    }

    const riskReduction = obj.ALE_b - obj.ALE_a;
    const CCEIResult = obj.TotalSecurityCost !== 0 
      ? parseFloat((riskReduction / obj.TotalSecurityCost).toFixed(2)) 
      : 0;

    const evaluateMetric = (value, descriptions) => ({
      Value: value,
      Description: value > 1 ? descriptions.high : descriptions.low,
    });

    return res.status(200).json({
      success: true,
      message: "Data fetched and calculation done successfully",
      payload: {
        Ccei: evaluateMetric(CCEIResult, {
          high: "High cost efficiency",
          low: "Low cost efficiency",
        }),
      },
      payloadCount: 1,
    });

  } catch (error) {
    loggerObj.writeLogError(
      "globalCcei",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Server error",
    });
  }
};


exports.globalResilencyScore = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;

    if (!zoneId || isNaN(zoneId) || !scannerId || isNaN(scannerId)) {
      return res.status(400).json({ error: "Invalid or missing zoneId or scannerId" });
    }

    let scannerRef = await getScanNumber.getLatestScanReferenceNumber(req);

    let query1 = `
      SELECT SUM(AssetWeight) AS AssetWeight, SUM(AssetReachability) AS AssetReachability, 
             SUM(AssetCriticality) AS AssetCriticality, SUM(ThreatScore) AS ThreatScore 
      FROM ${envScoreCal} es 
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = es.CpmAssetId 
      WHERE am.ZoneId = :zoneId
    `;

    let query2 = `
      SELECT SUM(CVSSScore) AS CVSSScore, SUM(KEVScore) AS KEVScore, SUM(RansomwareScore) AS RansomwareScore, 
             SUM(OWSAPTopTenScore) AS OWSAPTopTenScore, SUM(EPSSScore) AS EPSSScore, 
             SUM(ExploitDbScore) AS ExploitDbScore, SUM(CWEScore) AS CWEScore 
      FROM ${vulScoreDiscoveryCal} vs 
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = vs.CpmAssetId 
      WHERE am.ZoneId = :zoneId AND vs.ScannerId = :scannerId AND vs.ScanRefNumber = :scannerRef
    `;

    let query3 = `
      SELECT DISTINCT(ah.CompensatoryControl) 
      FROM ${assetHardware} ah 
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = ah.CpmAssetId  
      WHERE am.ZoneId = :zoneId
    `;

    const [result1] = await sequelize.query(query1, {
      type: QueryTypes.SELECT,
      replacements: { zoneId }
    });

    const [result2] = await sequelize.query(query2, {
      type: QueryTypes.SELECT,
      replacements: { zoneId, scannerId, scannerRef }
    });

    const result3 = await sequelize.query(query3, {
      type: QueryTypes.SELECT,
      replacements: { zoneId }
    });

    const { AssetWeight = 0, AssetReachability = 0, AssetCriticality = 0, ThreatScore = 0 } = result1 || {};
    const ars = (AssetWeight + AssetReachability + AssetCriticality) / 3;

    const { CVSSScore = 0, KEVScore = 0, RansomwareScore = 0, OWSAPTopTenScore = 0, EPSSScore = 0, ExploitDbScore = 0, CWEScore = 0 } = result2 || {};
    const vrs = (CVSSScore + KEVScore + RansomwareScore + OWSAPTopTenScore + EPSSScore + ExploitDbScore + CWEScore) / 7;

    let compensatoryValues = {
      "Internet": 0.0625,
      "Firewall": 0.1875,
      "AV/EDR/XDR": 0.3125,
      "Microsegment": 0.4375
    };

    let compensatoryScore = result3.reduce((sum, row) => sum + (compensatoryValues[row.CompensatoryControl] || 0), 0);
    let baseScore = (0.4 * vrs) + (0.3 * ars) + (0.3 * ThreatScore);
    let resilencyScore = baseScore * (1 - compensatoryScore);
    let scaledResilencyScore = parseFloat(resilencyScore * 0.1).toFixed(2);

    return res.status(200).json({
      success: true,
      message: "Global Resiliency Score fetched successfully",
      resilencyScore: scaledResilencyScore
    });

  } catch (error) {
    loggerObj.writeLogError("globalResilencyScore", error.message || "Unknown error", error.statusCode || 500, error.stack || "No stack trace available");

    return res.status(500).json({
      error: error.message || "Server error",
    });
  }
};


exports.getThreatExposureDetails = async (req, res, next) => {
  try {
    let { categoryId, threatExposureId } = req.query;

    let whereConditions = [];
    let replacements = {};

    if (categoryId) {
      whereConditions.push("tx.Id = :categoryId");
      replacements.categoryId = categoryId;
    }

    if (threatExposureId) {
      whereConditions.push("txt.ThreatExposureId = :threatExposureId");
      replacements.threatExposureId = threatExposureId;
    }

    let whereClause = whereConditions.length ? `WHERE ${whereConditions.join(" AND ")}` : "";

    let query = `
      SELECT tx.Id, tx.Category, txt.ThreatExposureId, txt.AttackType, txt.Impact, txt.RiskScore
      FROM ${crqThreatExposure} tx 
      INNER JOIN ${crqThreatExposureType} txt ON txt.ThreatExposureId = tx.Id
      ${whereClause}
    `;

    const result = await sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements,
    });

    let formattedData = {};

    result.forEach(row => {
      if (!formattedData[row.Category]) {
        formattedData[row.Category] = {};
      }

      formattedData[row.Category][row.AttackType] = {
        Impact: parseInt(row.Impact, 10) || 0,
        RiskScore: parseInt(row.RiskScore, 10) || 0
      };
    });

    return res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      payload: formattedData,
      payloadCount: result.length,
      totalCount: result.length
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getThreatExposureDetails",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({ error: error.message || "Server error" });
  }
};




exports.listAssetCrqValues = async (req, res, next) => {
  try {
    let { hostIp, zoneId, scannerId } = req.query;
    let ScanRefNumber = await getLatestScanReferenceNumber(req);

    let whereConditions = ["am.IsActive = 1", "am.zoneId = :zoneId"];
    let replacements = { zoneId };

    if (hostIp) {
      whereConditions.push("am.HostIP = :hostIp");
      replacements.hostIp = hostIp;
    }

    let whereClause = whereConditions.length ? `WHERE ${whereConditions.join(" AND ")}` : "";

    let query = `
      SELECT DISTINCT am.HostIp, cf.RosiAgainstInitialInvestment, cf.RosiAgainstExpectedLoss, 
                      cf.RaRosi, cf.Raroc, cf.CyRaroc, cf.TotalNpv, cf.CyVar, cf.Scoi, cf.Ccsr 
      FROM ${assetMaster} am
      INNER JOIN ${crqFormulaTable} cf ON cf.CpmAssetId = am.CpmAssetId
      ${whereClause}
    `;

    const obj = await sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements,
    });

    if (!obj || obj.length === 0) {
      return res.status(200).json({
        success: false,
        message: "No data found",
        payload: [],
        payloadCount: 0,
      });
    }

    const evaluateMetric = (value, descriptions) => ({
      Value: value || 0,
      Description: value > 1 ? descriptions.high : descriptions.low,
    });

    const result = obj.map((item) => ({
      HostIp: item.HostIp || "N/A",
      CyVaR: evaluateMetric(item.CyVar, {
        high: "Higher Cyber Risk",
        low: "Lower Cyber Risk",
      }),
      CCSR: evaluateMetric(item.Ccsr, {
        high: "High cost savings",
        low: "Low cost savings",
      }),
      CPRE: evaluateMetric(item.RosiAgainstExpectedLoss, {
        high: "Efficient investment",
        low: "Inefficient investment",
      }),
      CCEI: evaluateMetric(item.Raroc, {
        high: "High cost efficiency",
        low: "Low cost efficiency",
      }),
      SCOI: evaluateMetric(item.Scoi, {
        high: "More cost-efficient security control",
        low: "Less cost-efficient control",
      }),
      CyRAROC: evaluateMetric(item.CyRaroc, {
        high: "Strong cybersecurity investment efficiency",
        low: "Inefficient investment",
      }),
      RaROSI: evaluateMetric(item.RaRosi, {
        high: "Investment performs well in high-risk environments.",
        low: "Investment is less effective when adjusted for risk probability.",
      }),
      ROSI_Against_Expected_Loss: evaluateMetric(item.RosiAgainstExpectedLoss, {
        high: "Security Investment is Profitable.",
        low: "Security Investment is Not Justified.",
      }),
      ROSI_Against_Initial_Investment: evaluateMetric(item.RosiAgainstInitialInvestment, {
        high: "The security investment yields substantial financial benefits.",
        low: "The security investment is not cost-effective.",
      }),
      NPV_Final_Result_3_Years: evaluateMetric(item.TotalNpv, {
        high: "Profitable Investment",
        low: "Loss-Making Investment",
      }),
      RAROC: evaluateMetric(item.Raroc, {
        high: "Better risk-adjusted return",
        low: "Poor risk-adjusted return",
      }),
    }));

    return res.status(200).json({
      success: true,
      message: "Data fetched and calculation done successfully",
      payload: result,
      payloadCount: result.length,
    });

  } catch (error) {
    loggerObj.writeLogError(
      "AssetCrqFormulaCalculation",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace available"
    );

    return res.status(500).json({
      error: error.message || "Server error",
    });
  }
};

exports.getCrqInfo = async (req, res, next) => {
  try {
    let { zoneId, scannerId, hostIp } = req.query;
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    let whereCondition = `WHERE sr.ScannerId = :scannerId AND am.ZoneId = :zoneId AND sr.ScanRefNumber = :ScanRefNumber AND am.HostIP = :hostIp`;

    let query = `SELECT distinct cad.CpmAssetId, cf.Rosi, cad.AssetValue, cad.CompensatoryControlAmount , cad.TotalCompensatoryControlNumbers,
                 cad.CapitalSecurity, cad.ActualLossMagnitude, cad.ExpectedLossMagnitude, cad.ALE_b, cad.ALE_a, cad.TotalYear,
                 cad.EconomicCapital, cad.NumberOfPastIncidents, cad.TotalObservedPeriod, cad.SecurityCost , cad.CreatedDate
                 FROM ${assetFinance} cad
                 INNER JOIN ${crqMaster} cf on cad.CpmAssetId = cf.CpmAssetId
                 INNER JOIN ${assetMaster} am ON am.CpmAssetId = cad.CpmAssetId
                 INNER JOIN ${scannerResult} sr ON sr.CpmAssetId = cad.CpmAssetId
                 ${whereCondition}`;

    const obj = await sequelize.query(query, {
      replacements: { scannerId, zoneId, ScanRefNumber, hostIp },
      type: QueryTypes.SELECT,
    });
    if (obj && obj.length) {
      return res.status(200).json({
          success: "True",
          message: "Details fetched for CRQ",
          payload: obj,
          payloadCount: obj.length,
      });
    }
    else {
      return res.status(200).json({
          success: "False",
          message: "Data unable to fetch",
          payload: [],
          payloadCount: 0,
      });
   }
  } catch (error) {
    console.error("Error in getCrqInfo:", error.message, error.stack);
    loggerObj.writeLogError(
      "getCrqInfo",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.getCrqAllAssetsInfo = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let ScanRefNumber = await getLatestScanReferenceNumber(req);  

    let query = `SELECT count(CpmAssetId) as "TotalAsset", sum(Rosi)as "Rosi", sum(AssetValue) as "AssetValue", sum(CompensatoryControlAmount) as "CompensatoryControlAmount",
                 sum(TotalCompensatoryControlNumbers) as "TotalCompensatoryControlNumbers", sum(CapitalSecurity) as "CapitalSecurity", sum(ActualLossMagnitude) as "ActualLossMagnitude",
                 sum(ExpectedLossMagnitude) as "ExpectedLossMagnitude", sum(ALE_b) as "ALE_b", sum(ALE_a) as "ALE_a", AVG(TotalYear) AS "TotalYear",
                 AVG(TotalObservedPeriod) AS "TotalObservedPeriod",
                 sum(EconomicCapital) as "EconomicCapital", sum(NumberOfPastIncidents) as "NumberOfPastIncidents",
                 sum(SecurityCost) as "SecurityCost" from (SELECT  distinct cad.CpmAssetId, cf.Rosi, cad.AssetValue, cad.CompensatoryControlAmount, cad.TotalCompensatoryControlNumbers,
                 cad.CapitalSecurity, cad.ActualLossMagnitude, cad.ExpectedLossMagnitude, cad.ALE_b, cad.ALE_a, cad.TotalYear,
                 cad.EconomicCapital, cad.NumberOfPastIncidents, cad.TotalObservedPeriod, cad.SecurityCost , cad.CreatedDate
                 FROM ${assetFinance} cad
                 INNER JOIN ${crqMaster} cf on cad.CpmAssetId = cf.CpmAssetId
                 INNER JOIN ${assetMaster} am ON am.CpmAssetId = cad.CpmAssetId
                 INNER JOIN ${scannerResult} sr ON sr.CpmAssetId = cad.CpmAssetId
                 order by cad.CpmAssetId) as a;`;

    const obj = await sequelize.query(query, {
      replacements: { scannerId, zoneId, ScanRefNumber },
      type: QueryTypes.SELECT,
    });
    if (obj && obj.length) {
      return res.status(200).json({
          success: "True",
          message: "Details fetched for CRQ",
          payload: obj,
          payloadCount: obj.length,
      });
    }
    else {
      return res.status(200).json({
          success: "False",
          message: "Data unable to fetch",
          payload: [],
          payloadCount: 0,
      });
   }
  } catch (error) {
    console.error("Error in getCrqAllAssetsInfo:", error.message, error.stack);
    loggerObj.writeLogError(
      "getCrqAllAssetsInfo",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.getCompensatoryControlNumbers = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let ScanRefNumber = await getLatestScanReferenceNumber(req);

    let query = `SELECT COUNT(cad.TotalCompensatoryControlNumbers) as totalCompensatoryControlNumbers from crq_asset_data cad;`;

    const obj = await sequelize.query(query, {
      replacements: { scannerId, zoneId, ScanRefNumber },
      type: QueryTypes.SELECT,
    });
    if (obj && obj.length) {
      return res.status(200).json({
          success: "True",
          message: "Details fetched for CRQ Compenstaory Control Numbers",
          payload: obj,
          payloadCount: obj.length,
      });
    }
    else {
      return res.status(200).json({
          success: "False",
          message: "Data unable to fetch",
          payload: [],
          payloadCount: 0,
      });
   }
  } catch (error) {
    console.error("Error in getCompensatoryControlNumbers:", error.message, error.stack);
    loggerObj.writeLogError(
      "getCompensatoryControlNumbers",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.getBusinessUnitData = async (req, res, next) => {
  try {
    let whereCondition = ` WHERE ad.IsActive = 1`
    const query = `
      SELECT 
        ad.BusinessUnit AS businessUnit,
        Count(ad.cpmAssetId) AS asset,
        ROUND(AVG(ao.Score),2) AS riskScore,
        ROUND(AVG(ao.Resilience),2) AS resilienceScore,
        AVG(ad.RTO) AS RTO,
        ROUND(AVG(ao.OperationalImpact),2) AS operationalImpact
      FROM ${assetFinance} ad
      INNER JOIN ${crqAssetOverview} ao ON ad.cpmAssetId = ao.cpmAssetId
      ${whereCondition}
      GROUP BY ad.BusinessUnit;
    `;

    const result = await sequelize.query(query, { type: QueryTypes.SELECT });

    if (!result || result.length === 0) {
      return res.status(200).json({
        success: false,
        message: "No data found",
        payload: [],
      });
    }

   
    return res.status(200).json({
      success: true,
      message: "Business Unit  data fetched successfully",
      payload: result,
      netCount: result.length 
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getBusinessUnitCceiData",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace"
    );

    return res.status(500).json({
      error: error.message || "Server error",
    });
  }
};

exports.getRiskAdjustedComparision = async (req, res, next) => {
  try {
    const query = `
      SELECT 
        ad.BusinessUnit,
        ROUND(AVG(cf.ROSI), 2) AS Avg_ROSI,
        ROUND(AVG(cf.RAROSI), 2) AS Avg_RAROSI,
        ROUND(AVG(cf.RAROC), 2) AS Avg_RAROC,
        ROUND(AVG(cf.CyrAROC), 2) AS Avg_CyrAROC
      FROM ${assetFinance} ad
      INNER JOIN ${crqMaster} cf ON ad.CpmAssetId = cf.CpmAssetId
      GROUP BY ad.BusinessUnit;
    `;

    const result = await sequelize.query(query, { type: QueryTypes.SELECT });

    if (!result || result.length === 0) {
      return res.status(200).json({
        success: false,
        message: "No data found",
        payload: [],
      });
    }

    const businessUnit = result.map(row => row.BusinessUnit);
    const data = result.map(row => ({
      BusinessUnit: row.BusinessUnit,
      Avg_ROSI: row.Avg_ROSI,
      Avg_RAROSI: row.Avg_RAROSI,
      RAROC: row.Avg_RAROC,
      CyrAROC: row.Avg_CyrAROC,
    }));

    return res.status(200).json({
      success: true,
      message: "Business Unit data fetched successfully",
      payload: {
        businessUnit,
        data,
      },
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getBusinessUnitData",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace"
    );

    return res.status(500).json({
      error: error.message || "Server error",
    });
  }
};

exports.getBusinessUnitScoi = async (req, res, next) => {
  try {
    const query = `
      SELECT 
        ad.BusinessUnit,
        ROUND(AVG(cf.Scoi), 2) AS Avg_Scoi
      FROM ${crqMaster} cf
      INNER JOIN ${assetFinance} ad ON cf.CpmAssetId = ad.CpmAssetId
      GROUP BY ad.BusinessUnit;
    `;

    const result = await sequelize.query(query, { type: QueryTypes.SELECT });

    if (!result || result.length === 0) {
      return res.status(200).json({
        success: false,
        message: "No data found",
        payload: [],
      });
    }

    const businessUnits = result.map(row => row.BusinessUnit);
    const data = result.map(row => ({
      BusinessUnit: row.BusinessUnit,
      Avg_Scoi: row.Avg_Scoi,
    }));

    return res.status(200).json({
      success: true,
      message: "Business Unit SCOI data fetched successfully",
      payload: {
        businessUnits,
        data,
      },
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getBusinessUnitScoi",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace"
    );

    return res.status(500).json({
      error: error.message || "Server error",
    });
  }
};

// exports.getDashboardData = async (req, res, next) => {
//   try {
//     let { zoneId, scannerId ,hostIp} = req.query;
//     let ScanRefNumber = await getLatestScanReferenceNumber(req);  
//     let whereCondition = `WHERE ao.IsActive = 1 AND am.ZoneId = :zoneId AND sr.ScannerId = :scannerId AND sr.ScanRefNumber = :ScanRefNumber `

//     let hostIpCondition = ` WHERE IsActive = 1`

//     if(hostIp){
//       whereCondition += ` AND sr.IpAddress = :hostIp`
//       hostIpCondition += ` AND sr.IpAddress = :hostIp`
//     }

//     let query =  `WITH Summary AS (
//           SELECT 
//             COUNT( DISTINCT ao.CpmAssetId) AS totalAsset,
//             SUM(ad.AssetValue) AS TotalAssetValue,
//             AVG(en.EnvScore) AS environmentScore,
//             AVG(cs.VulScore) AS vulDiscoveryScore,
//             AVG(ao.WeightedCyberRisk) AS weightedCyberRiskScore,
//             AVG(ao.ReducedRiskScore) AS protectionScore,
//             AVG(cs.CytwinRiskScore) AS cpmScore,
//             AVG(ao.Score) AS riskScore,
//             AVG(ao.ProbabilityScore) AS likelyHood,
//             AVG(ao.ProbabilityScore) AS probabilityScore,
//             AVG(ao.ImpactScore) AS impactScore,
//             AVG(ao.CybersecurityBreachProbability) AS CybersecurityBreachProbability,
//             AVG(ao.CybersecuritySavingRatio) AS CybersecuritySavingRatio,
//             AVG(ao.SLE) AS sleValue,
//             AVG(ao.SLEA) AS sleaValue,
//             AVG(ao.ARO) AS aroScore,
//             AVG(ao.ALE) AS aleValue,
//             AVG(ao.ALEA) AS aleAValue,
//             AVG(ao.ROSI) AS rosiScore,
//             AVG(ao.RaROSI) AS raRosiScore,
//             AVG(ao.CPRE) AS cpreScore,
//             AVG(ao.CyVaRBefore) AS cyVarBefore,
//             AVG(ao.CyVaRAfter) AS cyvarAfter,
//             AVG(ao.NPV) AS npvValue,
//             AVG(ao.RAROC) AS raRocScore,
//             AVG(ao.BreachRiskLevel) AS breachRiskLevel,
//             AVG(ao.OperationalImpact) AS operationalImpact,
//             AVG(ao.ResistanceStrength) AS resistanceStrength,
//             AVG(ao.Resilience) AS resilienceScore
//           FROM ${assetMaster} am
//           INNER JOIN ${crqAssetOverview} ao ON ao.CpmAssetId = am.CpmAssetId
//             INNER JOIN ${crvmVulScore} cs ON cs.CpmAssetId = ao.CpmAssetId
//             INNER JOIN ${crvmEnvScore} en ON en.CpmAssetId = ao.CpmAssetId
//             INNER JOIn ${assetFinance} ad  ON ad.CpmAssetId = ao.CpmAssetId
//             INNER JOIN ${scannerResult} sr ON sr.CpmAssetId = am.CpmAssetId
//             ${whereCondition}
//         )
//         SELECT s.*,
//         (SELECT ScoreInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.Score - s.riskScore) LIMIT 1) AS ScoreInterpretation,
//         (SELECT ScoreRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.Score - s.riskScore) LIMIT 1) AS ScoreRecommendation,

//         (SELECT SLEInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.SLE - s.sleValue) LIMIT 1) AS SLEInterpretation,
//         (SELECT SLERecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.SLE - s.sleValue) LIMIT 1) AS SLERecommendation,

//         (SELECT SLEAInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.SLEA - s.sleaValue) LIMIT 1) AS SLEAInterpretation,
//         (SELECT SLEARecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.SLEA - s.sleaValue) LIMIT 1) AS SLEARecommendation,

//         (SELECT AROInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ARO - s.aroScore) LIMIT 1) AS AROInterpretation,
//         (SELECT ARORecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ARO - s.aroScore) LIMIT 1) AS ARORecommendation,

//         (SELECT ALEInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ALE - s.aleValue) LIMIT 1) AS ALEInterpretation,
//         (SELECT ALERecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ALE - s.aleValue) LIMIT 1) AS ALERecommendation,

//         (SELECT ALEAInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ALEA - s.aleAValue) LIMIT 1) AS ALEAInterpretation,
//         (SELECT ALEARecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ALEA - s.aleAValue) LIMIT 1) AS ALEARecommendation,

//         (SELECT ROSIInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ROSI - s.rosiScore) LIMIT 1) AS ROSIInterpretation,
//         (SELECT ROSIRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ROSI - s.rosiScore) LIMIT 1) AS ROSIRecommendation,

//         (SELECT RaROSIInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.RaROSI - s.raRosiScore) LIMIT 1) AS RaROSIInterpretation,
//         (SELECT RaROSIRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.RaROSI - s.raRosiScore) LIMIT 1) AS RaROSIRecommendation,

//         (SELECT CPREInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CPRE - s.cpreScore) LIMIT 1) AS CPREInterpretation,
//         (SELECT CPRERecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CPRE - s.cpreScore) LIMIT 1) AS CPRERecommendation,

      
//         (SELECT CyVaRBeforeInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CyVaRBefore - s.cyVarBefore) LIMIT 1) AS CyVaRBeforeInterpretation,
//         (SELECT CyVaRBeforeRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CyVaRBefore - s.cyVarBefore) LIMIT 1) AS CyVaRBeforeRecommendation,

//         (SELECT CyVaRAfterInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CyVaRAfter - s.cyvarAfter) LIMIT 1) AS CyVaRAfterInterpretation,
//         (SELECT CyVaRAfterRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CyVaRAfter - s.cyvarAfter) LIMIT 1) AS CyVaRAfterRecommendation,

//         (SELECT NPVInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.NPV - s.npvValue) LIMIT 1) AS NPVInterpretation,
//         (SELECT NPVRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.NPV - s.npvValue) LIMIT 1) AS NPVRecommendation,

//         (SELECT RAROCInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.RAROC - s.raRocScore) LIMIT 1) AS RAROCInterpretation,
//         (SELECT RAROCRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.RAROC - s.raRocScore) LIMIT 1) AS RAROCRecommendation,

     
//         (SELECT BreachInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.BreachRiskLevel - s.breachRiskLevel) LIMIT 1) AS BreachInterpretation,
//         (SELECT BreachRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.BreachRiskLevel - s.breachRiskLevel) LIMIT 1) AS BreachRecommendation,

//         (SELECT OperationalInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.OperationalImpact - s.operationalImpact) LIMIT 1) AS OperationalInterpretation,
//         (SELECT OperationalRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.OperationalImpact - s.operationalImpact) LIMIT 1) AS OperationalRecommendation,

//         (SELECT ResistanceInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ResistanceStrength - s.resistanceStrength) LIMIT 1) AS ResistanceInterpretation,
//         (SELECT ResistanceRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ResistanceStrength - s.resistanceStrength) LIMIT 1) AS ResistanceRecommendation,

//         (SELECT ResilienceInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.Resilience - s.resilienceScore) LIMIT 1) AS ResilienceInterpretation,
//         (SELECT ResilienceRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.Resilience - s.resilienceScore) LIMIT 1) AS ResilienceRecommendation

//         FROM Summary s;`;

//     const obj = await sequelize.query(query, {
//       replacements: { scannerId, zoneId, ScanRefNumber ,hostIp},
//       type: QueryTypes.SELECT,
//     });

//     const  ThreatQuery = `
//     SELECT COUNT(1) OVER() AS threatCount 
//     FROM ${threatTable} WHERE IsActive = 1;`;

//     const threatObj = await sequelize.query(ThreatQuery, {
//       type: QueryTypes.SELECT,
//     });

//     const controlQuery = `
//     SELECT COUNT(1) OVER() AS controlCount
//     FROM ${controlTable} WHERE IsActive = 1;`;

//     const controlObj = await sequelize.query(controlQuery, {
//       type: QueryTypes.SELECT,
//     });

//     const assetQuery = `
//     SELECT SUM(AssetValue) AS totalAssetValue, SUM(CompensatoryControlAmount) AS totalCompensatoryControlAmount, SUM(EconomicCapital) AS totalEconomicCapital, SUM(SecurityControlsCost) AS totalSecurityCost
//     FROM ${assetFinance}  ${hostIpCondition};`

//     const assetObj = await sequelize.query(assetQuery, {
//       replacements: { scannerId, zoneId, ScanRefNumber ,hostIp},
//       type: QueryTypes.SELECT,
//     });

//     if (obj && obj.length && threatObj && controlObj && assetObj) {
//   const data = obj[0];
//   const threatData = threatObj[0];
//   const controlData = controlObj[0];
//   const assetData = assetObj[0];
//   const formatScore = (value) => parseFloat(value).toFixed(2);

//     const payload = {
//       totalAsset: { Count: parseInt(data.totalAsset) },

//       riskScore: {
//         score: formatScore(data.riskScore),
//         interpretation: data.ScoreInterpretation,
//         recommendation: data.ScoreRecommendation,
//       },
//       sle: {
//         score: formatScore(data.sleValue),
//         interpretation: data.SLEInterpretation,
//         recommendation: data.SLERecommendation,
//       },
//       slea: {
//         score: formatScore(data.sleaValue),
//         interpretation: data.SLEAInterpretation,
//         recommendation: data.SLEARecommendation,
//       },
//       aro: {
//         score: formatScore(data.aroScore),
//         interpretation: data.AROInterpretation,
//         recommendation: data.ARORecommendation,
//       },
//       ale: {
//         score: formatScore(data.aleValue),
//         interpretation: data.ALEInterpretation,
//         recommendation: data.ALERecommendation,
//       },
//       alea: {
//         score: formatScore(data.aleAValue),
//         interpretation: data.ALEAInterpretation,
//         recommendation: data.ALEARecommendation,
//       },
//       rosi: {
//         score: formatScore(data.rosiScore),
//         interpretation: data.ROSIInterpretation,
//         recommendation: data.ROSIRecommendation,
//       },
//       raRosi: {
//         score: formatScore(data.raRosiScore),
//         interpretation: data.RaROSIInterpretation,
//         recommendation: data.RaROSIRecommendation,
//       },
//       // cyRaRoc: {
//       //   score: formatScore(data.cyRaRocScore),
//       //   interpretation: data.CyRAROCInterpretation,
//       //   recommendation: data.CyRAROCRecommendation,
//       // },
//       cpre: {
//         score: formatScore(data.cpreScore),
//         interpretation: data.CPREInterpretation,
//         recommendation: data.CPRERecommendation,
//       },
//       // ccei: {
//       //   score: formatScore(data.cceiValue),
//       //   interpretation: data.CCEIInterpretation,
//       //   recommendation: data.CCEIRecommendation,
//       // },
//       cyVarBefore: {
//         score: formatScore(data.cyVarBefore),
//         interpretation: data.CyVaRBeforeInterpretation,
//         recommendation: data.CyVaRBeforeRecommendation,
//       },
//       cyVarAfter: {
//         score: formatScore(data.cyvarAfter),
//         interpretation: data.CyVaRAfterInterpretation,
//         recommendation: data.CyVaRAfterRecommendation,
//       },
//       npv: {
//         score: formatScore(data.npvValue),
//         interpretation: data.NPVInterpretation,
//         recommendation: data.NPVRecommendation,
//       },
//       raRoc: {
//         score: formatScore(data.raRocScore),
//         interpretation: data.RAROCInterpretation,
//         recommendation: data.RAROCRecommendation,
//       },
//       // soci: {
//       //   score: formatScore(data.soci),
//       //   interpretation: data.SCOIInterpretation,
//       //   recommendation: data.SCOIRecommendation,
//       // },
//       cybersecurityBreachProbability: {
//         score: formatScore(data.CybersecurityBreachProbability),
//         interpretation: data.BreachInterpretation,
//         recommendation: data.BreachRecommendation,
//       },
//       operationalImpact: {
//         score: formatScore(data.operationalImpact),
//         interpretation: data.OperationalInterpretation,
//         recommendation: data.OperationalRecommendation,
//       },
//       resistanceStrength: {
//         score: formatScore(data.resistanceStrength),
//         interpretation: data.ResistanceInterpretation,
//         recommendation: data.ResistanceRecommendation,
//       },
//       resilience: {
//         score: formatScore(data.resilienceScore),
//         interpretation: data.ResilienceInterpretation,
//         recommendation: data.ResilienceRecommendation,
//       },
//       controlThreat: {
//         totalThreat: threatData.threatCount,
//         totalControl: controlData.controlCount,
//       },

//       assetValue: {
//         totalAssetValue: assetData.totalAssetValue,
//         totalCompensatoryControlAmount: assetData.totalCompensatoryControlAmount,
//         totalEconomicCapital: assetData.totalEconomicCapital,
//         totalSecurityCost: assetData.totalSecurityCost,
//       },

//       // Scores without interpretation:
//       environmentScore: { score: formatScore(data.environmentScore) },
//       vulDiscoveryScore: { score: formatScore(data.vulDiscoveryScore) },
//       weightedCyberRiskScore: { score: formatScore(data.weightedCyberRiskScore) },
//       protectionScore: { score: formatScore(data.protectionScore) },
//       cpmScore: { score: formatScore(data.cpmScore) },
//       likelyHood: { score: formatScore(data.likelyHood) },
//       probabilityScore: { score: formatScore(data.probabilityScore) },
//       impactScore: { score: formatScore(data.impactScore) },
//       cybersecuritySavingRatio: { score: formatScore(data.CybersecuritySavingRatio) }
//     };

//   return res.status(200).json({
//           success: "True",
//           message: "Details fetched for CRQ",
//           payload,
//           payloadCount: obj.length,
//       });
//     }
//     else {
//       return res.status(200).json({
//           success: "False",
//           message: "Data unable to fetch",
//           payload: [],
//           payloadCount: 0,
//       });
// }
//   } catch (error) {
//     console.error("Error in getDashboardData:", error.message, error.stack);
//     loggerObj.writeLogError(
//       "getDashboardData",
//       error.message,
//       error.statusCode || 500,
//       error.stack || ""
//     );
//     return res.status(500).json({ error: "Internal Server Error" });
//   }
// };

exports.getDashboardData = async (req, res, next) => {
  try {
    let { zoneId, scannerId ,hostIp,bu} = req.query;
    let ScanRefNumber = await getLatestScanReferenceNumber(req);  
    let whereCondition = `WHERE ao.IsActive = 1 AND am.ZoneId = :zoneId `

    let hostIpCondition = ` WHERE IsActive = 1`

    if(hostIp){
      whereCondition += ` AND am.IpAddress = :hostIp`
      hostIpCondition += ` AND am.IpAddress = :hostIp`
    }

    if (bu){
      whereCondition += ` AND ad.BusinessUnit = :bu`
    }

    let query =  `WITH Summary AS (
          SELECT 
            COUNT( DISTINCT ao.CpmAssetId) AS totalAsset,
            SUM(ad.AssetValue) AS TotalAssetValue,
            AVG(ao.WeightedCyberRisk) AS weightedCyberRiskScore,
            AVG(ao.ReducedRiskScore) AS protectionScore,
            AVG(ao.Score) AS riskScore,
            AVG(ao.ProbabilityScore) AS likelyHood,
            AVG(ao.ProbabilityScore) AS probabilityScore,
            AVG(ao.ImpactScore) AS impactScore,
            AVG(ao.CybersecurityBreachProbability) AS CybersecurityBreachProbability,
            AVG(ao.CybersecuritySavingRatio) AS CybersecuritySavingRatio,
            SUM(ao.SLE) AS sleValue,
            SUM(ao.SLEA) AS sleaValue,
            AVG(ao.ARO) AS aroScore,
            SUM(ao.ALE) AS aleValue,
            SUM(ao.ALEA) AS aleAValue,
            AVG(ao.ROSI) AS rosiScore,
            AVG(ao.RaROSI) AS raRosiScore,
            SUM(ao.CPRE) AS cpreScore,
            SUM(ao.CyVaRBefore) AS cyVarBefore,
            SUM(ao.CyVaRAfter) AS cyvarAfter,
            SUM(ao.NPV) AS npvValue,
            AVG(ao.RAROC) AS raRocScore,
            AVG(ao.BreachRiskLevel) AS breachRiskLevel,
            SUM(ao.OperationalImpact) AS operationalImpact,
            AVG(ao.ResistanceStrength) AS resistanceStrength,
            AVG(ao.Resilience) AS resilienceScore
          FROM ${assetMaster} am
          INNER JOIN ${crqAssetOverview} ao ON ao.CpmAssetId = am.CpmAssetId
          INNER JOIn ${assetFinance} ad  ON ad.CpmAssetId = ao.CpmAssetId
          ${whereCondition}
        )
        SELECT s.*,
        (SELECT ScoreInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.Score - s.riskScore) LIMIT 1) AS ScoreInterpretation,
        (SELECT ScoreRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.Score - s.riskScore) LIMIT 1) AS ScoreRecommendation,

        (SELECT SLEInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.SLE - s.sleValue) LIMIT 1) AS SLEInterpretation,
        (SELECT SLERecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.SLE - s.sleValue) LIMIT 1) AS SLERecommendation,

        (SELECT SLEAInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.SLEA - s.sleaValue) LIMIT 1) AS SLEAInterpretation,
        (SELECT SLEARecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.SLEA - s.sleaValue) LIMIT 1) AS SLEARecommendation,

        (SELECT AROInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ARO - s.aroScore) LIMIT 1) AS AROInterpretation,
        (SELECT ARORecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ARO - s.aroScore) LIMIT 1) AS ARORecommendation,

        (SELECT ALEInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ALE - s.aleValue) LIMIT 1) AS ALEInterpretation,
        (SELECT ALERecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ALE - s.aleValue) LIMIT 1) AS ALERecommendation,

        (SELECT ALEAInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ALEA - s.aleAValue) LIMIT 1) AS ALEAInterpretation,
        (SELECT ALEARecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ALEA - s.aleAValue) LIMIT 1) AS ALEARecommendation,

        (SELECT ROSIInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ROSI - s.rosiScore) LIMIT 1) AS ROSIInterpretation,
        (SELECT ROSIRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ROSI - s.rosiScore) LIMIT 1) AS ROSIRecommendation,

        (SELECT RaROSIInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.RaROSI - s.raRosiScore) LIMIT 1) AS RaROSIInterpretation,
        (SELECT RaROSIRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.RaROSI - s.raRosiScore) LIMIT 1) AS RaROSIRecommendation,

        (SELECT CPREInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CPRE - s.cpreScore) LIMIT 1) AS CPREInterpretation,
        (SELECT CPRERecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CPRE - s.cpreScore) LIMIT 1) AS CPRERecommendation,

      
        (SELECT CyVaRBeforeInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CyVaRBefore - s.cyVarBefore) LIMIT 1) AS CyVaRBeforeInterpretation,
        (SELECT CyVaRBeforeRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CyVaRBefore - s.cyVarBefore) LIMIT 1) AS CyVaRBeforeRecommendation,

        (SELECT CyVaRAfterInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CyVaRAfter - s.cyvarAfter) LIMIT 1) AS CyVaRAfterInterpretation,
        (SELECT CyVaRAfterRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.CyVaRAfter - s.cyvarAfter) LIMIT 1) AS CyVaRAfterRecommendation,

        (SELECT NPVInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.NPV - s.npvValue) LIMIT 1) AS NPVInterpretation,
        (SELECT NPVRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.NPV - s.npvValue) LIMIT 1) AS NPVRecommendation,

        (SELECT RAROCInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.RAROC - s.raRocScore) LIMIT 1) AS RAROCInterpretation,
        (SELECT RAROCRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.RAROC - s.raRocScore) LIMIT 1) AS RAROCRecommendation,

     
        (SELECT BreachInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.BreachRiskLevel - s.breachRiskLevel) LIMIT 1) AS BreachInterpretation,
        (SELECT BreachRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.BreachRiskLevel - s.breachRiskLevel) LIMIT 1) AS BreachRecommendation,

        (SELECT OperationalInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.OperationalImpact - s.operationalImpact) LIMIT 1) AS OperationalInterpretation,
        (SELECT OperationalRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.OperationalImpact - s.operationalImpact) LIMIT 1) AS OperationalRecommendation,

        (SELECT ResistanceInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ResistanceStrength - s.resistanceStrength) LIMIT 1) AS ResistanceInterpretation,
        (SELECT ResistanceRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.ResistanceStrength - s.resistanceStrength) LIMIT 1) AS ResistanceRecommendation,

        (SELECT ResilienceInterpretation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.Resilience - s.resilienceScore) LIMIT 1) AS ResilienceInterpretation,
        (SELECT ResilienceRecommendation FROM ${crqAssetOverview} ao ORDER BY ABS(ao.Resilience - s.resilienceScore) LIMIT 1) AS ResilienceRecommendation

        FROM Summary s;`;

    const obj = await sequelize.query(query, {
      replacements: { scannerId, zoneId, ScanRefNumber ,hostIp , bu},
      type: QueryTypes.SELECT,
    });

    const  ScoreQuery = `
    SELECT 
    AVG(en.EnvScore) AS environmentScore,
    AVG(cs.VulScore) AS vulDiscoveryScore,
    AVG(cs.CytwinRiskScore) AS cpmScore
    FROM ${crvmEnvScore} en 
    INNER JOIN ${crvmVulScore} cs on cs.CpmAssetId = en.CpmAssetId 
    INNER JOIN ${scannerResult} sr on sr.CpmAssetId = cs.CpmAssetId
    WHERE sr.IsActive = 1 AND sr.ScannerId = :scannerId AND sr.ScanRefNumber = :ScanRefNumber;`;

    const scoreObj = await sequelize.query(ScoreQuery, {
      type: QueryTypes.SELECT,
      replacements: { scannerId, zoneId, ScanRefNumber ,hostIp},
    });

    const  ThreatQuery = `
    SELECT COUNT(1) OVER() AS threatCount 
    FROM ${threatTable} WHERE IsActive = 1;`;

    const threatObj = await sequelize.query(ThreatQuery, {
      type: QueryTypes.SELECT,
    });

    const controlQuery = `
    SELECT COUNT(1) OVER() AS controlCount
    FROM ${controlTable} WHERE IsActive = 1;`;

    const controlObj = await sequelize.query(controlQuery, {
      type: QueryTypes.SELECT,
    });

    const assetQuery = `
    SELECT SUM(AssetValue) AS totalAssetValue, SUM(CompensatoryControlAmount) AS totalCompensatoryControlAmount, SUM(EconomicCapital) AS totalEconomicCapital, SUM(SecurityControlsCost) AS totalSecurityCost
    FROM ${assetFinance}  ${hostIpCondition};`

    const assetObj = await sequelize.query(assetQuery, {
      replacements: { scannerId, zoneId, ScanRefNumber ,hostIp},
      type: QueryTypes.SELECT,
    });

    if (obj && obj.length && threatObj && controlObj && assetObj && scoreObj) {
  const data = obj[0];
  const threatData = threatObj[0];
  const controlData = controlObj[0];
  const assetData = assetObj[0];
  const scoredate = scoreObj[0];
  const formatScore = (value) => parseFloat(value).toFixed(4);

    const payload = {
      totalAsset: { Count: parseInt(data.totalAsset) },

      riskScore: {
        score: formatScore(data.riskScore),
        interpretation: data.ScoreInterpretation,
        recommendation: data.ScoreRecommendation,
      },
      sle: {
        score: formatScore(data.sleValue),
        interpretation: data.SLEInterpretation,
        recommendation: data.SLERecommendation,
      },
      slea: {
        score: formatScore(data.sleaValue),
        interpretation: data.SLEAInterpretation,
        recommendation: data.SLEARecommendation,
      },
      aro: {
        score: formatScore(data.aroScore),
        interpretation: data.AROInterpretation,
        recommendation: data.ARORecommendation,
      },
      ale: {
        score: formatScore(data.aleValue),
        interpretation: data.ALEInterpretation,
        recommendation: data.ALERecommendation,
      },
      alea: {
        score: formatScore(data.aleAValue),
        interpretation: data.ALEAInterpretation,
        recommendation: data.ALEARecommendation,
      },
      rosi: {
        score: formatScore(data.rosiScore),
        interpretation: data.ROSIInterpretation,
        recommendation: data.ROSIRecommendation,
      },
      raRosi: {
        score: formatScore(data.raRosiScore),
        interpretation: data.RaROSIInterpretation,
        recommendation: data.RaROSIRecommendation,
      },
      // cyRaRoc: {
      //   score: formatScore(data.cyRaRocScore),
      //   interpretation: data.CyRAROCInterpretation,
      //   recommendation: data.CyRAROCRecommendation,
      // },
      cpre: {
        score: formatScore(data.cpreScore),
        interpretation: data.CPREInterpretation,
        recommendation: data.CPRERecommendation,
      },
      // ccei: {
      //   score: formatScore(data.cceiValue),
      //   interpretation: data.CCEIInterpretation,
      //   recommendation: data.CCEIRecommendation,
      // },
      cyVarBefore: {
        score: formatScore(data.cyVarBefore),
        interpretation: data.CyVaRBeforeInterpretation,
        recommendation: data.CyVaRBeforeRecommendation,
      },
      cyVarAfter: {
        score: formatScore(data.cyvarAfter),
        interpretation: data.CyVaRAfterInterpretation,
        recommendation: data.CyVaRAfterRecommendation,
      },
      npv: {
        score: formatScore(data.npvValue),
        interpretation: data.NPVInterpretation,
        recommendation: data.NPVRecommendation,
      },
      raRoc: {
        score: formatScore(data.raRocScore),
        interpretation: data.RAROCInterpretation,
        recommendation: data.RAROCRecommendation,
      },
      // soci: {
      //   score: formatScore(data.soci),
      //   interpretation: data.SCOIInterpretation,
      //   recommendation: data.SCOIRecommendation,
      // },
      cybersecurityBreachProbability: {
        score: formatScore(data.CybersecurityBreachProbability),
        interpretation: data.BreachInterpretation,
        recommendation: data.BreachRecommendation,
      },
      operationalImpact: {
        score: data.operationalImpact,
        interpretation: data.OperationalInterpretation,
        recommendation: data.OperationalRecommendation,
      },
      resistanceStrength: {
        score: formatScore(data.resistanceStrength),
        interpretation: data.ResistanceInterpretation,
        recommendation: data.ResistanceRecommendation,
      },
      resilience: {
        score: formatScore(data.resilienceScore),
        interpretation: data.ResilienceInterpretation,
        recommendation: data.ResilienceRecommendation,
      },
      controlThreat: {
        totalThreat: threatData.threatCount,
        totalControl: controlData.controlCount,
      },

      assetValue: {
        totalAssetValue: assetData.totalAssetValue,
        totalCompensatoryControlAmount: assetData.totalCompensatoryControlAmount,
        totalEconomicCapital: assetData.totalEconomicCapital,
        totalSecurityCost: assetData.totalSecurityCost,
      },

      // Scores without interpretation:
      environmentScore: { score: formatScore(scoredate.environmentScore) },
      vulDiscoveryScore: { score: formatScore(scoredate.vulDiscoveryScore) },
      weightedCyberRiskScore: { score: formatScore(data.weightedCyberRiskScore) },
      protectionScore: { score: formatScore(data.protectionScore) },
      cpmScore: { score: formatScore(scoredate.cpmScore) },
      likelyHood: { score: formatScore(data.likelyHood) },
      probabilityScore: {
        score: formatScore(data.probabilityScore),
        severity: getSeverity(data.probabilityScore)
      },
      impactScore: {
        score: formatScore(data.impactScore),
        severity: getSeverity(data.impactScore)
      },
      cybersecuritySavingRatio: { score: formatScore(data.CybersecuritySavingRatio) }
    };

  return res.status(200).json({
          success: "True",
          message: "Details fetched for CRQ",
          payload,
          payloadCount: obj.length,
      });
    }
    else {
      return res.status(200).json({
          success: "False",
          message: "Data unable to fetch",
          payload: [],
          payloadCount: 0,
      });
}
  } catch (error) {
    console.error("Error in getDashboardData:", error.message, error.stack);
    loggerObj.writeLogError(
      "getDashboardData",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
exports.getAssetRiskAndReducedRiskScoreBySeverity = async (req, res, next) => {
  try {
    let whereCondition = ` WHERE ad.IsActive = 1`;
    const query = `
      SELECT 
        ad.CpmAssetId AS AssetId,
        ao.Score AS riskScore,
        ao.ReducedRiskScore AS reducedRiskScore
      FROM ${assetFinance} ad
      INNER JOIN ${crqAssetOverview} ao ON ad.CpmAssetId = ao.CpmAssetId
      ${whereCondition}
      GROUP BY ad.CpmAssetId;
    `;

    const result = await sequelize.query(query, { type: QueryTypes.SELECT });

    if (!result || result.length === 0) {
      return res.status(200).json({
        success: false,
        message: "No data found",
        payload: [],
      });
    }

    const severityBuckets = () => ({
      critical: { asset: 0 },
      high: { asset: 0 },
      medium: { asset: 0 },
      low: { asset: 0 },
    });

    const preControl = severityBuckets();
    const postControl = severityBuckets();

    const getSeverity = (score) => {
      if (score <= 0.3) return 'low';
      else if (score <= 0.6) return 'medium';
      else if (score <= 0.8) return 'high';
      else return 'critical';
    };

    result.forEach(({ riskScore, reducedRiskScore }) => {
      const preSeverity = getSeverity(riskScore);
      const postSeverity = getSeverity(reducedRiskScore);

      preControl[preSeverity].asset += 1;
      postControl[postSeverity].asset += 1;
    });

    return res.status(200).json({
      success: true,
      message: "Risk data by severity fetched successfully",
      payload: {
        preControl,
        postControl
      },
      netCount: result.length
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getAssetRiskAndReducedRiskScoreBySeverity",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace"
    );

    return res.status(500).json({
      error: error.message || "Server error",
    });
  }
};


// exports.getThreatWiseData = async (req, res, next) => {
//   try {
//     let whereCondition = ` WHERE aot.IsActive = 1`;

//     const query = `
//       SELECT 
//         t.ThreatCategory,
//         t.ThreatName,
//         t.Id AS ThreatId,
//         AVG(aot.Score) AS riskScore,
//         AVG(aot.ProbabilityScore) AS probabilityScore,
//         AVG(aot.ImpactScore) AS impactScore,
//         AVG(aot.ARO) AS aroScore,
//         AVG(aot.WeightedCyberRisk) AS weightedCyberRisk,
//         AVG(aot.CybersecurityBreachProbability) AS cybersecurityBreachProbability,
//         SUM(aot.ALE) AS aleBefore,
//         SUM(SLEA) AS financialLoss
//       FROM ${crqAssetOverviewTotal} aot
//       INNER JOIN ${threatTable} t ON aot.ThreatId = t.Id
//       ${whereCondition}
//       GROUP BY t.ThreatName, t.ThreatCategory, t.Id
//       ORDER BY t.ThreatName;
//     `;

//     const result = await sequelize.query(query, { type: QueryTypes.SELECT });

//     if (!result.length) {
//       return res.status(200).json({
//         success: false,
//         message: "No data found",
//         payload: [],
//       });
//     }

//     const groupedData = result.reduce((acc, row) => {
//       let category = acc.find(c => c.ThreatCategory === row.ThreatCategory);
//       const threatObj = {
//         ThreatId: row.ThreatId,
//         ThreatName: row.ThreatName,
//         RiskScore: parseFloat(row.riskScore).toFixed(2),
//         ARO: parseFloat(row.aroScore).toFixed(2),
//         WCR: parseFloat(row.weightedCyberRisk).toFixed(2),
//         Probability: getSeverity(row.probabilityScore),
//         Impact: getSeverity(row.impactScore),
//         BreachProbability: parseFloat(row.cybersecurityBreachProbability).toFixed(2),
//         ALEBefore: parseFloat(row.aleBefore).toFixed(2),
//         FinancialLoss: parseInt(row.financialLoss).toFixed(2)
//       };

//       if (category) {
//         category.Threats.push(threatObj);
//       } else {
//         acc.push({
//           ThreatCategory: row.ThreatCategory,
//           Threats: [threatObj]
//         });
//       }

//       return acc;
//     }, []);

//     return res.status(200).json({
//       success: true,
//       message: "Threat-wise data fetched successfully",
//       payload: groupedData,
//       netCount: groupedData.length
//     });

//   } catch (error) {
//     loggerObj.writeLogError(
//       "getThreatWiseData",
//       error.message || "Unknown error",
//       error.statusCode || 500,
//       error.stack || "No stack trace"
//     );

//     return res.status(500).json({
//       error: error.message || "Server error",
//     });
//   }
// };

exports.getThreatWiseData = async (req, res, next) => {
  try {
    let whereCondition = ` WHERE aot.IsActive = 1`;

    const query = `
      SELECT 
        t.ThreatCategory,
        t.ThreatName,
        aot.ControlId,
        t.Id AS ThreatId,
        c.ControlName,
        AVG(aot.Score) AS riskScore,
        AVG(aot.ProbabilityScore) AS probabilityScore,
        AVG(aot.ImpactScore) AS impactScore,
        AVG(aot.ARO) AS aroScore,
        AVG(aot.WeightedCyberRisk) AS weightedCyberRisk,
        AVG(aot.CybersecurityBreachProbability) AS cybersecurityBreachProbability,
        SUM(aot.ALE) AS aleBefore,
        SUM(SLEA) AS financialLoss
      FROM ${crqAssetOverviewTotal} aot
      INNER JOIN ${threatTable} t ON aot.ThreatId = t.Id
      INNER JOIN ${controlTable} c ON c.Id = aot.ControlId
      ${whereCondition}
      GROUP BY t.ThreatName, t.ThreatCategory, t.Id, c.ControlName
      ORDER BY t.ThreatName;
    `;

    const result = await sequelize.query(query, { type: QueryTypes.SELECT });

    if (!result.length) {
      return res.status(200).json({
        success: false,
        message: "No data found",
        payload: [],
      });
    }

    const grouped = {};

    result.forEach(row => {
      if (!grouped[row.ThreatId]) {
        grouped[row.ThreatId] = {
          ThreatId: row.ThreatId,
          ThreatName: row.ThreatName,
          RiskScore: parseFloat(row.riskScore).toFixed(2),
          ARO: parseFloat(row.aroScore).toFixed(2),
          WCR: parseFloat(row.weightedCyberRisk).toFixed(2),
          Probability: getSeverity(row.probabilityScore),
          Impact: getSeverity(row.impactScore),
          BreachProbability: parseFloat(row.cybersecurityBreachProbability).toFixed(4),
          ALEBefore: parseFloat(row.aleBefore).toFixed(2),
          FinancialLoss: parseFloat(row.financialLoss).toFixed(2),
          Controls: []
        };
      }

      grouped[row.ThreatId].Controls.push(row.ControlName);
    });

    const payload = Object.values(grouped);

    return res.status(200).json({
      success: true,
      message: "Threat-wise data fetched successfully",
      payload,
      netCount: payload.length
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getThreatWiseData",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace"
    );

    return res.status(500).json({
      error: error.message || "Server error",
    });
  }
};


exports.getBusinessTopThreatData = async (req, res, next) => {
  try {
    const query = `
      SELECT 
        ad.BusinessUnit AS businessUnit,
        t.ThreatName,
        ROUND(AVG(aot.Score), 2) AS riskScore
      FROM ${crqAssetOverviewTotal} aot
      INNER JOIN ${threatTable} t ON t.Id = aot.ThreatId
      INNER JOIN ${assetFinance} ad ON ad.CpmAssetId = aot.CpmAssetId
      WHERE aot.IsActive = 1
      GROUP BY ad.BusinessUnit, t.ThreatName
      ORDER BY ad.BusinessUnit, riskScore DESC
    `;

    const result = await sequelize.query(query, { type: QueryTypes.SELECT });

    if (!result || !result.length) {
      return res.status(200).json({
        success: false,
        message: "No data found",
        payload: {}
      });
    }

    const payload = {};
    result.forEach(row => {
      if (!payload[row.businessUnit]) {
        payload[row.businessUnit] = [];
      }
      payload[row.businessUnit].push({
        threatName: row.ThreatName,
        riskScore: row.riskScore
      });
    });

    Object.keys(payload).forEach(bu => {
      payload[bu] = payload[bu]
        .sort((a, b) => b.riskScore - a.riskScore)
        .slice(0, 10)
        .reduce((acc, cur) => {
          acc[cur.threatName] = cur.riskScore;
          return acc;
        }, {});
    });

    return res.status(200).json({
      success: true,
      message: "Business Unit data fetched successfully",
      payload,
      netCount: Object.keys(payload).length
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getBusinessTopThreatData",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace"
    );

    return res.status(500).json({
      error: error.message || "Server error"
    });
  }
};

exports.addAssumption = async (req, res, next) => {
  const { id, fieldName, fieldValue, action } = req.body;

  try {
    if (action === 'delete') {
      if (!id) {
        return res.status(400).json({ message: "ID is required for delete" });
      }

      const assumption = await crqAssumption.findByPk(id);
      if (!assumption) {
        return res.status(404).json({ message: "Assumption not found" });
      }

      assumption.IsActive = 0;
      await assumption.save();

      return res.status(200).json({
        success: true,
        message: `Assumption with ID ${id} deleted successfully`,
      });
    }

    if (!fieldName || !fieldValue) {
      return res.status(400).json({
        message: "fieldName and fieldValue are mandatory",
      });
    }

    const normalizedFieldName = fieldName.trim().toLowerCase();

    let assumption = await crqAssumption.findOne({
      where: {
        FieldName: normalizedFieldName,
        IsActive: 1,
      },
    });

    if (assumption) {
      assumption.FieldValue = fieldValue;
      assumption.UpdatedDate = new Date();
      await assumption.save();

      return res.status(200).json({
        success: true,
        message: "Assumption updated successfully",
        payload: assumption,
      });
    } else {
      const newAssumption = await crqAssumption.create({
        FieldName: normalizedFieldName,
        FieldValue: fieldValue,
        CreatedDate: new Date(),
        IsActive: 1,
      });

      return res.status(200).json({
        success: true,
        message: "Assumption created successfully",
        payload: newAssumption,
      });
    }
  } catch (error) {
    loggerObj.writeLogError(
      "manageAssumption",
      error.message || "Unknown error",
      error.statusCode || 500,
      error.stack || "No stack trace"
    );

    return res.status(500).json({
      error: error.message || "Server error",
    });
  }
};
 



exports.getCrqAssetUserData = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let ScanRefNumber = await getLatestScanReferenceNumber(req);  

    let query = `SELECT 
                COUNT(CpmAssetId) AS totalAsset,
                SUM(AssetValue) AS assetValue,
                SUM(CompensatoryControlAmount) AS compensatoryControlAmount,
                ROUND(AVG(CompensatoryControlCount), 6) AS compensatoryControlCount,
                ROUND(AVG(TotalYear), 6) AS totalYear,
                ROUND(AVG(Depreciation), 6) AS depreciation,
                ROUND(AVG(AssetReachability), 6) AS assetReachability,
                ROUND(AVG(AssetWeight), 6) AS assetWeight,
                ROUND(AVG(NumberOfPastIncidents), 6) AS numberOfPastIncidents,
                ROUND(AVG(TotalObservedPeriod), 6) AS totalObservedPeriod,
                SUM(EconomicCapital) AS economicCapital,
                ROUND(AVG(AssetCriticality), 6) AS assetCriticality,
                ROUND(AVG(RPO), 6) AS RPO,
                ROUND(AVG(RTO), 6) AS RTO,
                SUM(SecurityControlsCost) AS securityControlsCost,
                (SELECT ROUND(AVG(ThreatWeight), 6) 
                FROM ${tableAlias.threat} 
                WHERE IsActive = 1) AS threatWeight,

                (SELECT ROUND(AVG(Score), 6) 
                FROM ${tableAlias.heatmap} 
                WHERE IsActive = 1) AS threatProtectionLevel,

                (SELECT ROUND(AVG(CytwinRiskScore),6)
                FROM ${crqAssetOverview}
                WHERE IsActive = 1) AS cytwinRiskScore,

                2 AS probability,
                2 AS impact
                
            FROM ${assetFinance} cad;
            `;
      const obj = await sequelize.query(query, {
      replacements: { scannerId, zoneId, ScanRefNumber },
      type: QueryTypes.SELECT,
    });
    if (obj && obj.length) {
      return res.status(200).json({
          success: "True",
          message: "Details fetched for CRQ",
          payload: obj,
          payloadCount: obj.length,
      });
    }
    else {
      return res.status(200).json({
          success: "False",
          message: "Data unable to fetch",
          payload: [],
          payloadCount: 0,
      });
   }
  } catch (error) {
    console.error("Error in getCrqAllAssetsInfo:", error.message, error.stack);
    loggerObj.writeLogError(
      "getCrqAllAssetsInfo",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};


exports.getCrqAssumptionData = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let ScanRefNumber = await getLatestScanReferenceNumber(req);  

    let query = `SELECT 
                Id , FieldName , FieldValue
                FROM ${crqAssumptionTable} 
                WHERE IsActive = 1;
                `;
      const obj = await sequelize.query(query, {
      replacements: { scannerId, zoneId, ScanRefNumber },
      type: QueryTypes.SELECT,
    });
    if (obj && obj.length) {
      return res.status(200).json({
          success: "True",
          message: "Details fetched for CRQ",
          payload: obj,
          payloadCount: obj.length,
      });
    }
    else {
      return res.status(200).json({
          success: "False",
          message: "Data unable to fetch",
          payload: [],
          payloadCount: 0,
      });
   }
  } catch (error) {
    console.error("Error in getCrqAllAssetsInfo:", error.message, error.stack);
    loggerObj.writeLogError(
      "getCrqAllAssetsInfo",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};


exports.getOrganizationResult = async (req, res, next) => {
  try {
    let ScanRefNumber = await getLatestScanReferenceNumber(req);  
    const { zoneId, scannerId,category } = req.query;

    let whereCondition = '';
    const replacements = {};

    if (category) {
      replacements.category = category.split(',').map(c => c.trim());
      whereCondition = ` WHERE Category IN (:category) `;
    }

    const query = `
      SELECT

        Id,
        Category,

        RiskScore,
        ScoreInterpretation,
        ScoreRecommendation,

        ReducedRiskScore,
        WeightedCyberRisk,

        SLE,
        SLEInterpretation,
        SLERecommendation,

        SLE_A  AS SLEA,
        SLEAInterpretation,
        SLEARecommendation,

        ARO,
        AROInterpretation,
        ARORecommendation,

        ALE,
        ALEInterpretation,
        ALERecommendation,

        ALE_A     AS ALEA,
        ALEAInterpretation,
        ALEARecommendation,

        ROSI,
        ROSIInterpretation,
        ROSIRecommendation,

        RaROSI,
        RaROSIInterpretation,
        RaROSIRecommendation,

        RAROC,
        RAROCInterpretation,
        RAROCRecommendation,

        CPRE,
        CPREInterpretation,
        CPRERecommendation,

        CyVaR,
        CyVaRBeforeInterpretation,
        CyVaRBeforeRecommendation,

        CSR AS cybersecuritySavingRatio,
        CSRInterpretation,
        CSRRecommendation,

        CyVAR_A   AS CyVaRAfter,
        CyVaRAfterInterpretation,
        CyVaRAfterRecommendation,

        CybersecurityBreachProbability,
        BreachInterpretation,
        BreachRecommendation,

        NPV,
        NPVInterpretation,
        NPVRecommendation,

        OperationalImpact,
        OperationalInterpretation,
        OperationalRecommendation,

        ResistanceStrength,
        ResistanceInterpretation,
        ResistanceRecommendation,

        ResilienceScore,
        ResilienceInterpretation,
        ResilienceRecommendation,

        ProbabilityScore,
        ImpactScore

      FROM ${tableAlias.crqMasterResult}
      ${whereCondition}
      ORDER BY Id DESC;
    `;

    const data = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });
    const  ScoreQuery = `
    SELECT 
    COUNT( DISTINCT en.CpmAssetId) AS totalAsset,
    AVG(en.EnvScore) AS environmentScore,
    AVG(cs.VulScore) AS vulDiscoveryScore,
    AVG(cs.CytwinRiskScore) AS cpmScore
    FROM ${crvmEnvScore} en 
    INNER JOIN ${crvmVulScore} cs on cs.CpmAssetId = en.CpmAssetId 
    INNER JOIN ${scannerResult} sr on sr.CpmAssetId = cs.CpmAssetId
    WHERE sr.IsActive = 1 AND sr.ScannerId = :scannerId AND sr.ScanRefNumber = :ScanRefNumber;`;

    const scoreObj = await sequelize.query(ScoreQuery, {
      type: QueryTypes.SELECT,
      replacements: { scannerId, zoneId, ScanRefNumber },
    });

    
    const assetQuery = `
    SELECT
      MAX(CASE WHEN FieldName = 'TotalAssetCost'
              THEN FieldValue END) AS totalAssetValue,

      MAX(CASE WHEN FieldName = 'CompensatoryControlAmount'
              THEN FieldValue END) AS totalCompensatoryControlAmount,

      MAX(CASE WHEN FieldName = 'EconomicCapital'
              THEN FieldValue END) AS totalEconomicCapital,

      MAX(CASE WHEN FieldName = 'SecurityControlsCost'
              THEN FieldValue END) AS totalSecurityCost

    FROM ${crqAssumptionTable};
    `

    const assetObj = await sequelize.query(assetQuery, {
      replacements: { scannerId, zoneId, ScanRefNumber },
      type: QueryTypes.SELECT,
    });

    const ThreatQuery = `
      SELECT 
          (
              SELECT COUNT(DISTINCT ct2.ThreatId)
              FROM ${tableAlias.heatmap} ct2
              WHERE ct2.IsActive = 1 AND ct2.Score > 0
          ) AS threatCount
      FROM DUAL;
  `;

    const threatObj = await sequelize.query(ThreatQuery, {
      type: QueryTypes.SELECT,
    });

   const controlQuery = `
        SELECT 
            (
                SELECT COUNT(DISTINCT ct2.ControlId)
                FROM ${tableAlias.heatmap} ct2
                WHERE ct2.IsActive = 1 
                  AND ct2.Score > 0
            ) AS controlCount
        FROM DUAL;
    `;


    const controlObj = await sequelize.query(controlQuery, {
      type: QueryTypes.SELECT,
    });

    if (!data || !data.length) {
      return res.status(200).json({
        success: "False",
        message: "No data found",
        payload: [],
        payloadCount: 0
      });
    }
    const threatData = threatObj[0];
    const controlData = controlObj[0];
    const scoredate = scoreObj[0];
    const assetData = assetObj[0];
    const formatScore = v =>
      v === null || v === undefined ? null : Number(v);

    const mapMetric = (score, interpretation, recommendation) => ({
      score: score,
      interpretation: interpretation || null,
      recommendation: recommendation || null
    });

    const row = data[0];

    const payload = {

      riskScore: mapMetric(
        row.RiskScore,
        row.ScoreInterpretation,
        row.ScoreRecommendation
      ),

      sle: mapMetric(
        row.SLE,
        row.SLEInterpretation,
        row.SLERecommendation
      ),

      slea: mapMetric(
        row.SLEA,
        row.SLEAInterpretation,
        row.SLEARecommendation
      ),

      aro: mapMetric(
        row.ARO,
        row.AROInterpretation,
        row.ARORecommendation
      ),

      ale: mapMetric(
        row.ALE,
        row.ALEInterpretation,
        row.ALERecommendation
      ),

      alea: mapMetric(
        row.ALEA,
        row.ALEAInterpretation,
        row.ALEARecommendation
      ),

      rosi: mapMetric(
        row.ROSI,
        row.ROSIInterpretation,
        row.ROSIRecommendation
      ),

      raRosi: mapMetric(
        row.RaROSI,
        row.RaROSIInterpretation,
        row.RaROSIRecommendation
      ),

      cpre: mapMetric(
        row.CPRE,
        row.CPREInterpretation,
        row.CPRERecommendation
      ),

      cyVarBefore: mapMetric(
        row.CyVaR,
        row.CyVaRBeforeInterpretation,
        row.CyVaRBeforeRecommendation
      ),

      cyVarAfter: mapMetric(
        row.CyVaRAfter,
        row.CyVaRAfterInterpretation,
        row.CyVaRAfterRecommendation
      ),

      npv: mapMetric(
        row.NPV,
        row.NPVInterpretation,
        row.NPVRecommendation
      ),

      raRoc: mapMetric(
        row.RAROC,
        row.RAROCInterpretation,
        row.RAROCRecommendation
      ),

      cybersecurityBreachProbability: mapMetric(
        row.CybersecurityBreachProbability,
        row.BreachInterpretation,
        row.BreachRecommendation
      ),

      operationalImpact: {
        score: row.OperationalImpact || null,
        interpretation: row.OperationalInterpretation || null,
        recommendation: row.OperationalRecommendation || null
      },

      resistanceStrength: mapMetric(
        row.ResistanceStrength,
        row.ResistanceInterpretation,
        row.ResistanceRecommendation
      ),

      resilience: mapMetric(
        row.ResilienceScore,
        row.ResilienceInterpretation,
        row.ResilienceRecommendation
      ),
      cybersecuritySavingRatio: mapMetric(
        row.cybersecuritySavingRatio,
        row.CSRInterpretation,
        row.CSRRecommendation
      ),

      probabilityScore: {
      score: row.ProbabilityScore,
      severity: getSeverity(row.ProbabilityScore)
    },

    impactScore: {
      score: row.ImpactScore,
      severity: getSeverity(row.ImpactScore)
    },

    weightedCyberRiskScore: {
      score: row.WeightedCyberRisk
    },
      controlThreat: {
        totalThreat: threatData.threatCount,
        totalControl: controlData.controlCount,
      },
      assetValue: {
        totalAssetValue: assetData.totalAssetValue,
        totalCompensatoryControlAmount: assetData.totalCompensatoryControlAmount,
        totalEconomicCapital: assetData.totalEconomicCapital,
        totalSecurityCost: assetData.totalSecurityCost,
      },
      totalAsset: {count : scoredate.totalAsset},
      environmentScore: { score: formatScore(scoredate.environmentScore) },
      vulDiscoveryScore: { score: formatScore(scoredate.vulDiscoveryScore) },
      cpmScore: { score: formatScore(scoredate.cpmScore) },

    };


    return res.status(200).json({
      success: "True",
      message: "Organization result fetched successfully",
      payload,
      payloadCount: payload.length
    });

  } catch (error) {
    console.error("Error in getOrganizationResult:", error);

    loggerObj.writeLogError(
      "getOrganizationResult",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({ error: "Internal Server Error" });
  }
};


exports.getOrganizationCategory = async (req, res, next) => {
  try {

    let replacements = {};

    let query = `
        SELECT
            Category AS category
        FROM ${tableAlias.crqMasterResult}
        GROUP BY Category;
    `;

    const data = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    if (data && data.length) {
      return res.status(200).json({
        success: "True",
        message: "Organization result fetched successfully",
        payload: data,
        payloadCount: data.length,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: "No data found",
        payload: [],
        payloadCount: 0,
      });
    }

  } catch (error) {
    console.error("Error in getOrganizationResult:", error.message, error.stack);

    loggerObj.writeLogError(
      "getOrganizationResult",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({ error: "Internal Server Error" });
  }
};


exports.getCrqExecutiveDashboardData = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let ScanRefNumber = await getLatestScanReferenceNumber(req);

    const q1 = `
      SELECT
        MAX(CASE WHEN FieldName = 'OrganizationNetRevenue' THEN FieldValue END) AS organizationNetRevenue,
        MAX(CASE WHEN FieldName = 'OperatingExpense' THEN FieldValue END) AS totalOperatingExpense,
        MAX(CASE WHEN FieldName = 'InfraSecCost' THEN FieldValue END) AS totalInfraSecCost,
        MAX(CASE WHEN FieldName = 'OrganizationNetRevenue' THEN FieldValue END) AS netIncome,
        MAX(CASE WHEN FieldName = 'OrganizationNetProfit' THEN FieldValue END) AS growthNetIncome,
        MAX(CASE WHEN FieldName = 'Depreciation' THEN FieldValue END) AS depreciation,
        MAX(CASE WHEN FieldName = 'NumberOfPastIncidents' THEN FieldValue END) AS numberOfPastIncidents,
        MAX(CASE WHEN FieldName = 'CPMScore' THEN FieldValue END) AS cpmScore,
        MAX(CASE WHEN FieldName = 'CompensatoryControlAmount' THEN FieldValue END) AS compensatoryControlAmount
      FROM ${crqAssumptionTable};
    `;

    const q2 = `
      SELECT COUNT(DISTINCT am.CpmAssetId) AS totalAsset
      FROM ${assetMaster} am
      WHERE am.ZoneId = :zoneId;
    `;

    const q3 = `
      SELECT COUNT(DISTINCT sr.CpmAssetId) AS mappedAsset
      FROM ${scannerResult} sr
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
      WHERE am.ZoneId = :zoneId AND sr.ScannerId = :scannerId AND sr.ScanRefNumber = :ScanRefNumber;
    `;

    const q4 = `
      SELECT COUNT(DISTINCT am.CpmAssetId) AS unmappedAsset
      FROM ${assetMaster} am
      WHERE am.ZoneId = :zoneId
        AND am.CpmAssetId NOT IN (
          SELECT sr.CpmAssetId FROM ${scannerResult} sr
          WHERE sr.ScannerId = :scannerId AND sr.ScanRefNumber = :ScanRefNumber
        );
    `;

    const q5 = `
      SELECT ROUND(AVG(ThreatProtectionLevel), 6) AS avgThreatProtectionLevel
      FROM ${tableAlias.heatmap}
      WHERE IsActive = 1 AND Score > 0;
    `;

    const q6 = `
      SELECT COUNT(DISTINCT ThreatId) AS threatCount
      FROM ${tableAlias.heatmap}
      WHERE IsActive = 1 AND Score > 0;
    `;

    const q7 = `
      SELECT COUNT(DISTINCT ControlId) AS controlCount
      FROM ${tableAlias.heatmap}
      WHERE IsActive = 1 AND Score > 0;
    `;

    const q8 = `
      SELECT 
        ReducedRiskScore AS reducedRiskScore,
        SLE AS sleBefore,
        SLE_A AS sleAfter,
        ARO AS aro,
        ALE AS aleBefore,
        ALE_A AS aleAfter,
        ROSI AS rosi,
        RaROSI AS rarosi,
        CyVaR AS cyvarBefore,
        CyVAR_A AS cyvarAfter
      FROM ${tableAlias.crqMasterResult}
      WHERE Category = "ORG"
      ORDER BY Id DESC
      LIMIT 1;
    `;

    const q_inherent = `
      SELECT 
        ROUND(AVG(
          CASE 
            WHEN AssetWeight = 'Critical' THEN 10
            WHEN AssetWeight = 'High' THEN 7.5
            WHEN AssetWeight = 'Medium' THEN 5
            WHEN AssetWeight = 'Low' THEN 2.5
            ELSE 0
          END
        ), 6) AS assetWeight,

        ROUND(AVG(
          CASE 
            WHEN AssetCriticality = 'Critical' THEN 10
            WHEN AssetCriticality = 'High' THEN 7.5
            WHEN AssetCriticality = 'Medium' THEN 5
            WHEN AssetCriticality = 'Low' THEN 2.5
            ELSE 0
          END
        ), 6) AS assetCriticality,

        ROUND(AVG(
          CASE 
            WHEN AssetReachability = 'Internet' THEN 10
            WHEN AssetReachability = 'Intranet' THEN 7.5
            WHEN AssetReachability = 'Adjacent' THEN 5
            WHEN AssetReachability = 'Physical' THEN 2.5
            ELSE 0
          END
        ), 6) AS assetReachability
      FROM ${tableAlias.assetInherentRisk} ir
      INNER JOIN  ${assetMaster} am on am.CpmAssetId = ir.CpmAssetId
      WHERE am.ZoneId = :zoneId;
    `;

    const assumption = (await sequelize.query(q1, { type: QueryTypes.SELECT }))[0];
    const totalAsset = (await sequelize.query(q2, { replacements: { zoneId }, type: QueryTypes.SELECT }))[0];
    const mappedAsset = (await sequelize.query(q3, { replacements: { zoneId, scannerId, ScanRefNumber }, type: QueryTypes.SELECT }))[0];
    const unmappedAsset = (await sequelize.query(q4, { replacements: { zoneId, scannerId, ScanRefNumber }, type: QueryTypes.SELECT }))[0];
    const avgTPL = (await sequelize.query(q5, { type: QueryTypes.SELECT }))[0];
    const threatCount = (await sequelize.query(q6, { type: QueryTypes.SELECT }))[0];
    const controlCount = (await sequelize.query(q7, { type: QueryTypes.SELECT }))[0];
    const riskData = (await sequelize.query(q8, { type: QueryTypes.SELECT }))[0];
    const inherent = (await sequelize.query(q_inherent, { replacements: { zoneId }, type: QueryTypes.SELECT }))[0];

    return res.status(200).json({
      success: "True",
      message: "Details fetched for CRQ",
      payload: {
        assumption,
        assetData: {
          totalAsset: totalAsset.totalAsset || 0,
          mappedAsset: mappedAsset.mappedAsset || 0,
          unmappedAsset: unmappedAsset.unmappedAsset || 0
        },
        avgThreatProtectionLevel: avgTPL.avgThreatProtectionLevel,
        threatCount: threatCount.threatCount,
        controlCount: controlCount.controlCount,

        assetCriticality: inherent.assetCriticality,
        assetWeight: inherent.assetWeight,
        assetReachability: inherent.assetReachability,

        ...riskData
      },
      payloadCount: 1
    });

  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
};


exports.addCategory = async (req,res,next) => {
  try{
    let { categoryName} = req.body

    if (!categoryName) {
      return res.status(400).json({
        success: false,
        message: "categoryName is required",
      });
    }

    const existing = await crqCategoryModel.findOne({
      where: { Name: categoryName , IsActive: 1}
    })

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "categoryName already exists",
      });
    }
    

    const obj = {
      Name: categoryName
    }
    const result = await crqCategoryModel.create(obj)

    loggerObj.writeLogInfo(`add category ${obj.Name}`)
    
    if(result){
      return res.status(201).json({
        success: true,
        message: `successfully created ${obj.Name} category`
      })
    }
    loggerObj.writeLogInfo("add category")
  }
  catch(error){
 console.error("Error in addCategory:", error.message, error.stack);

    loggerObj.writeLogError(
      "addCategory",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({ error: "Internal Server Error" });
  }
}

exports.deleteCategory = async (req, res, next) => {
  try {
    let { categoryName } = req.body;

    if (!categoryName) {
      return res.status(400).json({
        success: false,
        message: "categoryName is required",
      });
    }

    const category = await crqCategoryModel.findOne({
      where: { Name: categoryName, IsActive: 1 },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "categoryName not found or already deleted",
      });
    }

    await crqCategoryModel.update(
      { IsActive: 0 },
      { where: { Name: categoryName } }
    );

    loggerObj.writeLogInfo(`delete category ${categoryName}`);

    return res.status(200).json({
      success: true,
      message: `successfully deleted ${categoryName} category`,
    });
  } catch (error) {
    console.error("Error in deleteCategory:", error.message, error.stack);

    loggerObj.writeLogError(
      "deleteCategory",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({ error: "Internal Server Error" });
  }
};


exports.saveCrqValuesByCategory = async (req, res) => {
  try {
    const { CategoryId, action, field, fields, ...payload } = req.body;

    if (!CategoryId || isNaN(CategoryId)) {
      return res.status(400).json({
        success: false,
        message: "Valid CategoryId is required",
      });
    }

    const allowedFields = Object.keys(crqMasterModel.rawAttributes);

    const cleanPayload = Object.fromEntries(
      Object.entries(payload).filter(
        ([key, value]) =>
          allowedFields.includes(key) && value !== undefined
      )
    );

    const existing = await crqMasterModel.findOne({
      where: { CategoryId },
    });

    if (action === "delete") {
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: "CRQ record not found for this category",
        });
      }

      const fieldsToDelete = field
        ? [field]
        : Array.isArray(fields)
        ? fields
        : [];

      if (!fieldsToDelete.length) {
        return res.status(400).json({
          success: false,
          message: "No fields provided to delete",
        });
      }

      const deletePayload = {};
      for (const f of fieldsToDelete) {
        if (!allowedFields.includes(f)) {
          return res.status(400).json({
            success: false,
            message: `Invalid field: ${f}`,
          });
        }
        deletePayload[f] = null;
      }

      await existing.update(deletePayload);

      return res.status(200).json({
        success: true,
        message: "Field(s) cleared successfully",
      });
    }

    if (existing) {
      await existing.update(cleanPayload);

      return res.status(200).json({
        success: true,
        message: "CRQ values updated successfully",
      });
    }

    await crqMasterModel.create({
      CategoryId,
      ...cleanPayload,
    });

    return res.status(201).json({
      success: true,
      message: "CRQ values created successfully",
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "CRQ values already exist for this category",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};



exports.getCrqValuesByCategory = async (req, res) => {
  try {
    const { categoryId } = req.query;

    if (!categoryId || isNaN(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Valid categoryId is required",
      });
    }

    const data = await crqMasterModel.findAll({
      where: {
        CategoryId: categoryId,
        IsActive: 1,
      },
    });

   if (data && data.length) {
      return res.status(200).json({
        success: "True",
        message: "result fetched successfully",
        payload: data,
        payloadCount: data.length,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: "No data found",
        payload: [],
        payloadCount: 0,
      });
    }

  } catch (error) {
    console.error("Error in getCrqValuesByCategory:", error.message, error.stack);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


exports.getCrqCategory = async (req, res) => {
  try {

    const data = await crqCategoryModel.findAll({
      where: {
        IsActive: 1,
      },
    });

    return res.status(200).json({
      success: true,
      data: data || null,
    });
  } catch (error) {
    console.error("Error in getCrqCategory:", error.message, error.stack);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


exports.getThreatAndControlCount = async (req, res, next) => {
  try {
    const threatQuery = `
      SELECT COUNT(DISTINCT ThreatId) AS threatCount
      FROM ${tableAlias.heatmap}
      WHERE IsActive = 1 AND Score > 0
    `;

    const controlQuery = `
      SELECT COUNT(DISTINCT ControlId) AS controlCount
      FROM ${tableAlias.heatmap}
      WHERE IsActive = 1 AND Score > 0
    `;

    const threatObj = await sequelize.query(threatQuery, {
      type: QueryTypes.SELECT,
    });

    const controlObj = await sequelize.query(controlQuery, {
      type: QueryTypes.SELECT,
    });

    const threatCount = threatObj[0]?.threatCount || 0;
    const controlCount = controlObj[0]?.controlCount || 0;

    return res.status(200).json({
      threatCount,
      controlCount,
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
};
