const loggerObj = require("../../../core/logger.js");
const tableAlias = require("../../../config/tableAlias.js")
const { QueryTypes } = require('sequelize');
const sequelize = require("../../../core/mysql-db");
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
const kevDataCisa = tableAlias.kevDataCisa
const cveDataNvd = tableAlias.cveDataNvd
const epssDataFirstOrg = tableAlias.epssDataFirstOrg
const exploitDbData = tableAlias.exploitDbData
const ransomwareDataCisa = tableAlias.ransomwareDataCisa
const cweDataMitre = tableAlias.cweDataMitre
const cveCweMappingDataNvd = tableAlias.CveCweMappingNvd
const owasptoptenData = tableAlias.owaspTopTen

colNameByScannerId = async (scannerId) => {
    let colName = "Name";
    if (scannerId == 2) { colName = "CveId"; }
    else if (scannerId == 3) { colName = "Title"; }
    return colName
}

//================================================================================================================================================================================
//MindMap
//================================================================================================================================================================================
exports.getCVERansPatchCountByIP = async (req, res, next) => {
    let { zoneId, scannerId, hostip, severity, vulTitle, cveid, startDate, endDate } = req.query;
    let colName = await colNameByScannerId(scannerId);
    let whereCondition = `WHERE sr.IsActive=1 AND sr.StatusId=2 AND sr.ScannerId= :scannerId AND am.ZoneId= :zoneId`
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let query = ``
    //if (startDate && endDate){ whereCondition += ` AND date_format(sr.CreatedDate, '%Y-%m-%d') BETWEEN date_format("${startDate}", '%Y-%m-%d') AND date_format("${endDate}",'%Y-%m-%d')`}
    let scannerRef = await getScanNumber.getLatestScanReferenceNumber(req);
    whereCondition += ` AND sr.ScanRefNumber = :scannerRef`;
    replacements.scannerRef = scannerRef;
    if (hostip) {
        hostip = hostip.toString();
        whereCondition += ` AND am.HostIP = :hostip`;
        replacements.hostip = hostip;
    }
    if (vulTitle) {
        vulTitle = vulTitle.toString();
        whereCondition += ` AND sr.name = :vulTitle`;
        replacements.vulTitle = vulTitle;
    }
    if (severity) {
        severity = severity.toString();
        whereCondition += ` AND sr.Severity = :severity`;
        replacements.severity = severity;
    }
    if (cveid) {
        cveid = cveid.toString();
        whereCondition += ` AND sr.CveId = :cveid`;
        replacements.cveid = cveid;
    }
    //var hostIPProvided = req.query.hostip;
    try {
        let cveCount = await sequelize.query(`SELECT COUNT(DISTINCT(CONCAT(sr.${colName},",",am.HostIP))) AS Count
            FROM ${scannerResult} sr
            INNER JOIN ${assetMaster} am ON am.Id = sr.AssetFkId
            ${whereCondition} AND am.HostIP = :hostip`,
            { replacements: replacements, type: QueryTypes.SELECT });

        let ransomewareCount = await sequelize.query(`SELECT COUNT(DISTINCT(CONCAT(sr.${colName},",",am.HostIP))) AS Count
            FROM ${scannerResult} sr
            INNER JOIN ${assetMaster} am ON am.Id = sr.AssetFkId
            INNER JOIN ${ransomwareDataCisa} rd ON rd.cveID = sr.cveID
            ${whereCondition} AND am.HostIP = :hostip`,
            { replacements: replacements, type: QueryTypes.SELECT });

        //PatchData we don't have right now
        //let patchCount = await sequelize.query(`SELECT COUNT(*) AS Count FROM ${hostVulnerabilityListGrype} vl WHERE vl.fixVersions IS NOT NULL AND vl.hostIP = "${hostIPProvided}"`, { type: QueryTypes.SELECT });
        var result = [
            { data: "cveCount", Count: cveCount[0]['Count'] },
            { data: "ransomewareCount", Count: ransomewareCount[0]['Count'] },
            //{data: "patchCount",Count: patchCount[0]['Count']},
            { data: "patchCount", Count: 0 },
        ]
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Detected CVE Count,Patch Count and Ransomware Count is provided for given hostIP",
                payload: result,
                payloadCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Detected CVE Count,Patch Count and Ransomware Count for given hostIP is not available",
                payload: [],
                payloadCount: 0,
            });
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getCVERansPatchCountByIP', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}