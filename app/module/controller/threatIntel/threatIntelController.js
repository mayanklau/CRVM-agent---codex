const constant = require('../../../config/constant.js');
const axios = require('axios');
const tableAlias = require("../../../config/tableAlias.js");
const loggerObj = require("../../../core/logger.js");
const { object, result } = require("underscore");
const { QueryTypes } = require('sequelize');
const mongooseDb = require("../../../core/mongoDB");
const { key } = require("nconf");

const epssDataFirstOrg = tableAlias.epssDataFirstOrg
const hardwareTable = tableAlias.assetHardware;

const sequelize = require("../../../core/mysql-db.js");
const getScanNumber = require("../../../helper/getScanNumber.js")
//=============================================================================================================================================================================================
//DB-Aliases
//=============================================================================================================================================================================================
// Threat-Intel Context
const mispDataCollection = tableAlias.mispDataCollection

//Attack Path Context 
const assetMaster = tableAlias.assetMaster;
const scannerResult = tableAlias.scannerResult;
const attackTechniqueMapping = tableAlias.attackTechniqueTacticMapping;
const cveAttackMapping = tableAlias.cveAttackMapping;
const defendAttackTechnique = tableAlias.defendAttackTechnique
const exploitDbData = tableAlias.exploitDbData
const mttcScore = tableAlias.mttcScore


//=========================================================================================================
//Helper Functions
//=========================================================================================================
paginationFunc = async (pageNumber, pageSize) => {
    var limit, offset;
    if (pageNumber == undefined || pageSize == undefined) {
        return {
            limit: Number(20),
            offset: Number(0)
        }
    }
    return {
        limit: Number(pageSize),
        offset: Number((pageNumber - 1) * pageSize)
    }
}

//================================================================================================================================================================================
//MISP Continuous Data
//================================================================================================================================================================================

//================================================================================================================================================================================
//Global MTTC
//================================================================================================================================================================================
exports.getAverageMTTCForZone = async (req, res) => {
    try {
        const { zoneId, scannerId } = req.query;
        let replacements = { zoneId: zoneId, scannerId: scannerId };
        let whereCondition = ` WHERE am.ZoneId = :zoneId`;
        let query = `
            SELECT am.CpmAssetId AS CpmAssetId, am.IpAddress 
            FROM ${assetMaster} am
            ${whereCondition};
        `;

        const obj = await sequelize.query(query, {
            replacements: replacements,type: QueryTypes.SELECT,
        });

        if (!obj || obj.length === 0) {
            return res.status(200).json({
                success: "True",
                message: "No Data Found",
                payload: [],
            });
        }

        const hostIps = obj.map(asset => asset.IpAddress);
        let mttcQuery = `
            SELECT am.IpAddress, ms.MttcDays 
            FROM ${mttcScore} ms 
            INNER JOIN ${assetMaster} am on am.CpmAssetId = ms.CpmAssetId
            WHERE am.IpAddress IN (:hostIps);
        `;

        const mttcScores = await sequelize.query(mttcQuery, {
            type: QueryTypes.SELECT,
            replacements: { hostIps },
        });

        if (!mttcScores || mttcScores.length === 0) {
            return res.status(200).json({
                success: "True",
                message: "No Data Found",
                payload: [],
            });
        }

        const totalMttcDays = mttcScores.reduce((sum, row) => sum + parseFloat(row.MttcDays || 0), 0);
        const averageMttcDays = totalMttcDays / mttcScores.length * 10 * 24;

        return res.status(200).json({
            success: "True",
            message: "Found Average MTTC Data",
            payload: {
                averageMttcDays: parseFloat(averageMttcDays.toFixed(2))
            },
        });
    } catch (error) {
        //console.log("error is:" + error);
        let errorMessage = error.message != undefined ? error.message : "";
        let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        let errorStack = error.stack != undefined ? error.stack : "";

        // Write error in log file
        loggerObj.writeLogError(
            "getThreatDemography",
            errorMessage,
            errorStatusCode,
            errorStack
        );
        return res.status(500).json({
            error: error.message ? error.message : "",
        });
    }
};

//================================================================================================================================================================================
//Attack Path
//================================================================================================================================================================================
exports.getAttackPath = async (req, res, next) => {
    let { hostIp, zoneId, scannerId } = req.query;
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let ScanRefNumber = await getScanNumber.getLatestScanReferenceNumber(req);
    replacements.ScanRefNumber = ScanRefNumber;
    if(hostIp){
        hostIp = hostIp.toString();
        replacements.hostIp = hostIp;
    }
    let whereCondition = `WHERE am.IpAddress = :hostIp AND am.ZoneId = :zoneId AND sr.scannerId = :scannerId AND sr.ScanRefNumber = :ScanRefNumber;`;

    try {
        const cveQuery = `
            SELECT sr.CveId, am.IpAddress, atmt.associatedTacticName, atmt.TechniqueId, 
                   dat.defendTechniqueID, dat.topLevelDefendTechniqueName,
                   ed.code AS exploitCode
            FROM ${scannerResult} sr
            INNER JOIN ${assetMaster} am ON sr.CpmAssetId = am.CpmAssetId
            INNER JOIN ${cveAttackMapping} cam ON sr.CveId = cam.CveId
            INNER JOIN ${attackTechniqueMapping} atmt ON cam.TechniqueId = atmt.TechniqueId
            INNER JOIN ${defendAttackTechnique} dat ON dat.attackTechniqueID = atmt.TechniqueId
            LEFT JOIN ${exploitDbData} ed ON sr.CveId = ed.CveId 
            ${whereCondition};
        `;

        const cveResults = await sequelize.query(cveQuery, {
            replacements: replacements,type: QueryTypes.SELECT
        });

        if (!cveResults.length) {
            return res.status(200).json({
                success: "False",
                message: "No CVEs found or the machine is not compromised.",
            });
        }

        const mttcQuery = `
             SELECT am.IpAddress, ms.MttcDays 
            FROM ${mttcScore} ms 
            INNER JOIN ${assetMaster} am on am.CpmAssetId = ms.CpmAssetId
            WHERE am.IpAddress = :hostIp;
        `;
        const mttcResults = await sequelize.query(mttcQuery, { replacements: replacements,type: QueryTypes.SELECT });

        //console.log("MTTC Results:", mttcResults);

        if (!mttcResults.length) {
            return res.status(200).json({
                success: "False",
                message: "No MTTC or CompProbScore data found for the specified host.",
            });
        }

        const totalMttcDays = mttcResults.reduce((sum, row) => sum + parseFloat(row.MttcDays || 0), 0);
        const totalCompProbScore = mttcResults.reduce((sum, row) => sum + parseFloat(row.CompProbScore || 0), 0);

        const meanMttcDays = totalMttcDays / mttcResults.length;
        const meanCompProbScore = totalCompProbScore / mttcResults.length;

        const adjustedMttcDays = meanMttcDays * 10 * 24;
        const adjustedCompProbScore = meanCompProbScore * 100;

        const tacticsMap = new Map();
        cveResults.forEach((row) => {
            if (!tacticsMap.has(row.associatedTacticName)) {
                tacticsMap.set(row.associatedTacticName, []);
            }
            const cves = tacticsMap.get(row.associatedTacticName);
            if (!cves.some(cve => cve.CveId === row.CveId)) {
                cves.push({
                    CveId: row.CveId,
                    HostIp: row.HostIp,
                    attackTacticName: row.associatedTacticName,
                    attackTechniqueId: row.TechniqueId,
                    DefendTacticName: row.topLevelDefendTechniqueName || "N/A",
                    DefendTechniqueId: row.defendTechniqueID || "N/A",
                    exploitCode: row.exploitCode || "None",
                });
            }
        });
        const mitreTactics = [
            "Reconnaissance", "Resource Development", "Initial Access", "Execution",
            "Persistence", "Privilege Escalation", "Defense Evasion", "Credential Access",
            "Discovery", "Lateral Movement", "Collection", "Command and Control",
            "Exfiltration", "Impact"
        ];
        const tacticCoverage = [];
        mitreTactics.forEach((tactic) => {
            const cvesForTactic = tacticsMap.get(tactic) || [];
            tacticCoverage.push({ tactic, cves: cvesForTactic });
        });
        const tacticsCoveredCount = tacticCoverage.filter(tactic => tactic.cves.length > 0).length;
        const nodes = [
            { id: "NodeZero", ip: "10.10.40.1", type: "Switch" },
            { id: "Router", ip: "10.10.40.100", type: "Router" },
            { id: "Firewall", ip: "10.10.40.53", type: "Firewall" },
        ];
        const links = [];
        const hostNodeId = `Host_${hostIp}`;
        nodes.push({
            id: hostNodeId,
            ip: hostIp,
            type: "Host",
            description: `${tacticsCoveredCount} out of ${mitreTactics.length} tactics covered`,
            TTPs: tacticCoverage,
            meanMttcDays: adjustedMttcDays.toFixed(2),
            meanCompProbScore: adjustedCompProbScore.toFixed(2),
        });
        links.push(
            { source: "NodeZero", target: "Router" },
            { source: "Router", target: "Firewall" },
            { source: "Firewall", target: hostNodeId }
        );
        return res.status(200).json({
            success: "True",
            data: {
                nodes,
                links,
            },
        });
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message !== undefined ? error.message : "";
        var errorStatusCode = error.statusCode !== undefined ? error.statusCode : "";
        var errorStack = error.stack !== undefined ? error.stack : "";

        // Write error in log file
        loggerObj.writeLogError(
            "getAttackPath", errorMessage, errorStatusCode, errorStack
        );
        return res.status(500).json({
            error: error.message ? error.message : "",
        });
    }
};


//================================================================================================================================================================================
//Threat Demography
//================================================================================================================================================================================
exports.getThreatDemography = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    let replacements = { zoneId: zoneId, scannerId: scannerId };

    let scannerRef = await getScanNumber.getLatestScanReferenceNumber(req);
    replacements.scannerRef = scannerRef;
    let whereCondition = ` WHERE sr.ScannerId = :scannerId AND am.ZoneId = :zoneId AND sr.ScanRefNumber = :scannerRef`;
    try {
        let query = `
        select am.HostIP ,ah.GeographicalCoordinates , count(sr.CveId) as vulnerabilityCount 
        from ${scannerResult} sr 
        INNER JOIN ${assetMaster} am ON am.Id = sr.AssetFkId
        INNER JOIN ${hardwareTable} ah ON ah.AssetFkId = sr.AssetFkId
        ${whereCondition}
        GROUP BY am.HostIP;
        `;

        const obj = await sequelize.query(query, {
            replacements: replacements,type: QueryTypes.SELECT,
        });

        if (obj && obj.length > 0) {
            return res.status(200).json({
                success: "True",
                message: "Found Threat Demography Data ",
                payload: obj,
                payloadCount: obj.length,
                totalCount: obj[0].totalCount
            })
        } else {
            return res.status(200).json({
                success: "True",
                message: "No Data Found",
                payload: 0,
                payloadCount: 0,
                totalCount: 0
            })
        };
    } catch (error) {
        //console.log("error is:" + error);
        let errorMessage = error.message != undefined ? error.message : "";
        let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        let errorStack = error.stack != undefined ? error.stack : "";

        // Write error in log file
        loggerObj.writeLogError(
            "getThreatDemography",
            errorMessage,
            errorStatusCode,
            errorStack
        );
        return res.status(500).json({
            error: error.message ? error.message : "",
        });
    }
};


//================================================================================================================================================================================
// Active Vulnerabilities
//================================================================================================================================================================================
exports.getEpssActiveVulnerabilities = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let scannerRef = await getScanNumber.getLatestScanReferenceNumber(req);
    replacements.scannerRef = scannerRef;
    let whereCondition = ` WHERE sr.ScannerId = :scannerId AND am.ZoneId = :zoneId AND sr.ScanRefNumber = :scannerRef`;
    try {
        let query = `
        select sr.CveId  ,count(DISTINCT(sr.IpAddress))  as hostCount
        from ${scannerResult} sr 
        INNER JOIN ${epssDataFirstOrg} vd ON vd.cveID = sr.CveId 
        INNER JOIN ${assetMaster} am ON am.Id = sr.AssetFkId
        ${whereCondition}
        Group BY sr.CveId;
        `;

        const obj = await sequelize.query(query, {
            replacements: replacements,type: QueryTypes.SELECT,
        });

        if (obj && obj.length > 0) {
            return res.status(200).json({
                success: "True",
                message: "Found Active Vulnerabilities",
                payload: obj,
                payloadCount: obj.length,
                totalCount: obj[0].totalCount
            })
        } else {
            return res.status(200).json({
                success: "True",
                message: "No ACtive Vulnerabilities Found",
                payload: 0,
                payloadCount: 0,
                totalCount: 0
            })
        };
    } catch (error) {
        //console.log("error is:" + error);
        let errorMessage = error.message != undefined ? error.message : "";
        let errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        let errorStack = error.stack != undefined ? error.stack : "";

        // Write error in log file
        loggerObj.writeLogError(
            "getEpssActiveVulnerabilities",
            errorMessage,
            errorStatusCode,
            errorStack
        );
        return res.status(500).json({
            error: error.message ? error.message : "",
        });
    }
};



exports.getDistinctCveCount = async (req, res, next) => {
  try {
    const {
      zoneId,
      scannerId,
      severity,
      startDate,
      endDate,
      pageNumber,
      pageSize
    } = req.query;

    const paginationData = await paginationFunc(pageNumber, pageSize);
    const scannerRef = await getScanNumber.getLatestScanReferenceNumber(req);

    let replacements = {
      scannerId,
      scannerRef,
      limit: paginationData.limit,
      offset: paginationData.offset
    };

    let whereCondition = `
      sr.IsActive = 1
      AND sr.StatusId = 2
      AND sr.CveId IS NOT NULL
      AND sr.CveId <> ''
      AND sr.ScannerId = :scannerId
      AND sr.ScanRefNumber = :scannerRef
    `;

    if (zoneId) {
      whereCondition += ` AND am.ZoneId = :zoneId`;
      replacements.zoneId = zoneId;
    }

    if (severity) {
      whereCondition += ` AND sr.Severity = :severity`;
      replacements.severity = severity;
    }

    if (startDate && endDate) {
      whereCondition += `
        AND DATE(sr.CreatedDate) BETWEEN :startDate AND :endDate
      `;
      replacements.startDate = startDate;
      replacements.endDate = endDate;
    }

    const countQuery = `
      SELECT COUNT(DISTINCT sr.CveId) AS totalCount
      FROM ${scannerResult} sr
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
      INNER JOIN ${epssDataFirstOrg} ep on ep.cveID = sr.CveId
      WHERE ${whereCondition} AND ep.EPSSValue > 0.9
    `;

    const countResult = await sequelize.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT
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
        sr.CveId AS cveId,
        COUNT(1) AS count
      FROM ${scannerResult} sr
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
      WHERE ${whereCondition}
      GROUP BY sr.CveId
      ORDER BY count DESC
      LIMIT :limit OFFSET :offset
    `;

    const result = await sequelize.query(dataQuery, {
      replacements,
      type: QueryTypes.SELECT
    });

    return res.status(200).json({
      result,
      payloadCount: result.length,
      totalCount
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getDistinctCveCount",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({
      error: error.message || "Internal Server Error"
    });
  }
};
