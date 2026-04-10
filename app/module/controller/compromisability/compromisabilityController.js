const constant = require("../../../config/constant.js");
const loggerObj = require("../../../core/logger.js");
const bcrypt = require("bcryptjs");
const sequelize = require("../../../core/mysql-db.js");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../../../config/tableAlias.js");
const { getLatestScanReferenceNumber } = require("../../../helper/getScanNumber.js");
const compRiskScore = tableAlias.compRiskScore;
const compAssetThreat = tableAlias.compAssetThreatDetails;
const compAssetVulnerability = tableAlias.compAssetVulnerability;
const compThreatNumbers = tableAlias.compThreatNumbers;
const CompAttackSurface = tableAlias.CompAttackSurface;
const assetMaster = tableAlias.assetMaster;
const scannerRecord = tableAlias.scannerResult;
const epssDataFirstOrg = tableAlias.epssDataFirstOrg;
const exploitDbData = tableAlias.exploitDbData;
const cveDataNvd = tableAlias.cveDataNvd;
const kevDataCisa = tableAlias.kevDataCisa;
const ransomwareDataCisa = tableAlias.ransomwareDataCisa;
const patchDetails = tableAlias.patchDetails;
const mispDetails = tableAlias.mispDetails;
const epssTrendingVul = tableAlias.epssTrendingVul;

let paginationFunc = async (pageNumber, pageSize) => {
  if (pageNumber == undefined || pageSize == undefined) {
    return {
      limit: Number(10),
      offset: Number(0),
    };
  }
  return {
    limit: Number(pageSize),
    offset: Number((pageNumber - 1) * pageSize),
  };
};

exports.CompRiskScore = async (req, res, next) => {
  try {
    let query = `Select * from ${compRiskScore}`;
    const obj = await sequelize.query(`${query}`, {
      type: QueryTypes.SELECT,
    });

    if (obj) {
      return res.status(200).json({
        success: "True",
        message: "Total Risk Score Data",
        payload: obj,
        payloadCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "Total Risk Score Data",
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
      "CompRiskScore",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.CompThreatDetails = async (req, res, next) => {
  try {
    let query = `Select * from ${compThreatNumbers}`;
    const obj = await sequelize.query(`${query}`, {
      type: QueryTypes.SELECT,
    });

    if (obj) {
      return res.status(200).json({
        success: "True",
        message: "Total Threat Data",
        payload: obj,
        payloadCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "Total Threat Data",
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
      "CompThreatDetails",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.CompAssetThreatDetails = async (req, res, next) => {
  try {
    let query = `Select * from ${compAssetThreat}`;
    const obj = await sequelize.query(`${query}`, {
      type: QueryTypes.SELECT,
    });

    if (obj) {
      return res.status(200).json({
        success: "True",
        message: "Total Asset with Threat Data",
        payload: obj,
        payloadCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "Total Asset with Threat Data",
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
      "CompAssetThreatDetails",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.CompAssetVulnerabilityDetails = async (req, res, next) => {
  try {
    let query = `Select * from ${compAssetVulnerability}`;
    const obj = await sequelize.query(`${query}`, {
      type: QueryTypes.SELECT,
    });

    if (obj) {
      return res.status(200).json({
        success: "True",
        message: "Total Asset with Vulnerability Data",
        payload: obj,
        payloadCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "Total Asset with Vulnerability Data",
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
      "CompAssetThreatDetails",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.CompAttackSurfaceDetails = async (req, res, next) => {
  try {
    let query = `Select * from ${CompAttackSurface}`;
    const obj = await sequelize.query(`${query}`, {
      type: QueryTypes.SELECT,
    });

    if (obj) {
      return res.status(200).json({
        success: "True",
        message: "Total Asset with Vulnerability Data",
        payload: obj,
        payloadCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "Total Asset with Vulnerability Data",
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
      "CompAssetThreatDetails",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};


exports.TrendingVul = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    replacements.ScanRefNumber = ScanRefNumber;
    let pageNumber = req.query.pageNumber;
    let pageSize = req.query.pageSize;
    //console.log("pagesize", pageSize);
    let paginationData = await paginationFunc(pageNumber, pageSize);
    //console.log("paginationData", paginationData);

    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);
    replacements.limit = limit;
    replacements.offset = offset;

    let query = `select COUNT(1) OVER() as TotalCount,sr.CveId, nvd.Description, (CASE when ed.Id is NULL then 'No' else 'Yes' End) as ExploitDbAvailability, group_concat(sr.IpAddress) as AffectedAssets from ${scannerRecord} sr inner join ${assetMaster} am on am.Id=sr.AssetFkId inner join ${cveDataNvd} nvd on nvd.CveId = sr.CveId inner join ${epssTrendingVul} ep on ep.cveID=sr.CveId left join ${exploitDbData} ed on ed.cveID=sr.CveId where am.ZoneId= :zoneId and sr.ScannerId= :scannerId and sr.ScanRefNumber= :ScanRefNumber and ep.EPSSPercentile>0.80 and ep.IsActive=1 group by CveId LIMIT :limit OFFSET :offset`;

    const obj = await sequelize.query(`${query}`, {
      replacements: replacements, type: QueryTypes.SELECT,
    });


    if (obj) {
      return res.status(200).json({
        success: "True",
        message: "Trending Vulnerabilities Data",
        totalCount: obj[0]["TotalCount"],
        payload: obj,
        payloadCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "Trending Vulnerabilities Data",
        totalCount: obj[0]["TotalCount"],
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
      "TrendingVul",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};

exports.TrendingVulInfo = async (req, res, next) => {
  try {
    let { zoneId, scannerId } = req.query;
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    replacements.ScanRefNumber = ScanRefNumber;
    let cve = req.params.cve ? req.params.cve : "";
    if (cve) {
      cve = cve.toString();
      replacements.cve = cve;
    }
    let query = `select ed.cveID as CveId, 
                  SUBSTR(SUBSTRING_INDEX(ed.cveID, '-', 2),5) as CveYear,
                  ed.title as Title, 
                  nvd.description as Description,
                  group_concat(sr.IpAddress) as AffectedAssets,
                  CAST(ed.exploitProgramCode as CHAR) as ExploitCode, 
                  ed.externalURL as ExploitDBWebsiteURL, 
                  ed.platform as Platform,
                  ed.exploitType as ExploitType,
                  ed.datePublished as PublishedDate,
                  kv.vendorProduct as VendorProduct,
                  kv.remediationAction as RemediationAction,
                  rw.ransomwareStatus as RansomwareStatus,
                  (case when pt.CveId is NULL then 'No' else 'Yes' End) as PatchAvailable,
                  pt.PkgName as PatchPackage,
                  pt.PkgVersion as PatchPackageVersion,
                  md.threat_level_id as ThreatLevel,
                  md.info as ThreatInfo,
                  md.type as ThreatType,
                  md.category as ThreatCategory,
                  md.date as ThreatPublishedDate,
                  md.orgName as ThreatReportedBy 
                  from ${exploitDbData} ed 
                  inner join ${scannerRecord} sr on sr.CveId=ed.cveID
                  inner join ${assetMaster} am on am.Id=sr.AssetFkId
                  left join ${kevDataCisa} kv on kv.cveID = ed.cveID
                  left join ${cveDataNvd} nvd on nvd.CveId=ed.cveID
                  left join ${ransomwareDataCisa} rw on rw.cveID=ed.cveID
                  left join ${patchDetails} pt on pt.CveId=ed.cveID
                  left join ${mispDetails} md on md.value=ed.cveID
                  where sr.ScannerId= :scannerId and sr.ScanRefNumber= :ScanRefNumber and am.ZoneId= :zoneId and ed.cveID= :cve
                  group by ed.cveID LIMIT 1`;

    const obj = await sequelize.query(`${query}`, {
      replacements: replacements, type: QueryTypes.SELECT,
    });


    if (obj) {
      return res.status(200).json({
        success: "True",
        message: "Trending Vulnerability Data",
        payload: obj,
        payloadCount: obj.length,
      });
    } else {
      return res.status(200).json({
        success: "True",
        message: "Trending Vulnerability Data",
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
      "TrendingVulInfo",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : "",
    });
  }
};


