const constant = require("../../../config/constant");
const dbAliases = require("../../../config/tableAlias.js")
const { QueryTypes } = require('sequelize');
const sequelizeDb = require("../../../core/mysql-db");
const { calculateAssetScore } = require("../../../helper/envScoreCalculation");
const { setVulDisoveryScore } = require("../../../helper/vulDiscoveryScoreCal.js");
const { setRiskScore } = require("../../../helper/riskScoreCal.js");
const { setVulScore } = require("../../../helper/vulScoreCal.js");
const { scoreCalculation } = require("../../../helper/impactCiaScoreCalculation.js");
const loggerObj = require("../../../core/logger.js");
const { getLatestScanReferenceNumber } = require("../../../helper/getScanNumber.js");

//=============================================================================================================================================================================================
//DB-Aliases
//=============================================================================================================================================================================================
const attackTechniqueCVEMapData = dbAliases.attackTechniqueCve;
const attackTacticData = dbAliases.attackTaticDataMitre;
const attackTechniqueData = dbAliases.attackTechniqueDataMitre;
const attackTechniqueTacticMapData = dbAliases.attackTechniqueTacticMapping;
const defendTechniqueTacticData = dbAliases.defendTechniqueTactic;
const defendattackTechniqueMapping = dbAliases.defendAttackTechnique;
const defendArtifactTechniqueMapping = dbAliases.defendTechniqueArtifact;
//const hostVulnerabilityListGrype = dbAliases.assetHost.hostVulnerabilityListGrype
//const nessusScanningResult = dbAliases.assetHost.nessusScanningResult
const atlasTacticData = dbAliases.atlasTaticDataMitre;
const atlasTechniqueData = dbAliases.atlasTechniqueDataMitre;
const scannerRecord = dbAliases.scannerResult;
const assetMaster = dbAliases.assetMaster;
const vulnerabilityScore = dbAliases.vulnerabilityScore
const workflowAssetDetails = dbAliases.workflowAssetDetails
const workflowTicketDetails = dbAliases.workflowTicketDetails
const mttcScore = dbAliases.mttcScore
const crvmVulScore = dbAliases.crvmVulScore


exports.allOrganizationalScores = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    replacements.ScanRefNumber = ScanRefNumber;
    //let paginationData = await paginationFunc(pageNumber, pageSize)
    let whereCondition = `WHERE am.ZoneId= :zoneId and vullist.ScannerId= :scannerId and vullist.ScanRefNumber= :ScanRefNumber  AND cs.ScanRefNumber = :ScanRefNumber AND cs.ScannerId= :scannerId`;
    //if (hostip) { whereCondition += ` AND am.HostIP = "${hostip}"` }
    try {
        const result = await sequelizeDb.query(`SELECT
        ROUND(AVG(DATEDIFF(DATE(wtd.UpdatedDate), DATE(wtd.CreatedDate))),1) AS MTTR,
        ROUND(AVG(cs.CytwinRiskScore),1) AS cytwinRiskScore
        FROM ${scannerRecord} vullist
        INNER JOIN ${assetMaster} am ON am.CpmAssetId=vullist.CpmAssetId
        LEFT JOIN ${workflowAssetDetails} wad ON wad.CpmAssetId = vullist.CpmAssetId
        LEFT JOIN ${workflowTicketDetails} wtd ON wtd.Id = wad.TicketId AND (wtd.StatusId=3 || wtd.StatusId=5)
        LEFT JOIN ${crvmVulScore} cs ON cs.CpmAssetId = vullist.CpmAssetId
        ${whereCondition}`,
            { replacements: replacements, type: QueryTypes.SELECT });
        const mttcCompProbScoreResult = await sequelizeDb.query(`SELECT
            ROUND(AVG(mttcs.CompProbScore),4) AS compromisibilityProbabilityScore,
            ROUND(AVG(mttcs.MttcDays),4) AS MTTCDays
            FROM ${mttcScore} mttcs
            INNER JOIN ${assetMaster} am ON am.CpmAssetId=mttcs.CpmAssetId
            WHERE mttcs.IsActive=1`);
        result[0]["compromisibilityProbabilityScore"] = mttcCompProbScoreResult[0][0]["compromisibilityProbabilityScore"];
        result[0]["MTTCDays"] = mttcCompProbScoreResult[0][0]["MTTCDays"];
        result[0]["compromisibilityProbabilityPercentage"] = mttcCompProbScoreResult[0][0]["compromisibilityProbabilityScore"] * 100;
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "List of all Organizational scores",
                payload: result,
                payloadCount: result.length,
                netCount: 0
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "List of all Organizational scores not available.",
                payload: [],
                payloadCount: 0,
                netCount: 0
            });
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('allOrganizationalScores', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
};
