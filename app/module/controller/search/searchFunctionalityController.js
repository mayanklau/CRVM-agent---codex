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
const attackTechniqueDataMitre = tableAlias.attackTechniqueDataMitre
const defendTechniqueTactic = tableAlias.defendTechniqueTactic
const attackTechniqueCve = tableAlias.attackTechniqueCve
const patchDetails = tableAlias.patchDetails
const cveDataNvd = tableAlias.cveDataNvd

colNameByScannerId = async (scannerId) => {
    let colName = "Name";
    if (scannerId == 2) { colName = "CveId"; }
    else if (scannerId == 3) { colName = "Title"; }
    return colName;
}

//================================================================================================================================================================================
//Mapping Provided For CVEID to HostIP and ViceVersa
//================================================================================================================================================================================
/*
exports.executeSearchOnCVEIDHostIP = async (req, res, next) => {
    var searchPhrase = req.params.searchPhrase,severityProvided = req.params.severity
    try {
        var reqData = null;
        if(searchPhrase.toLowerCase().includes("cve")){
            if(severityProvided){reqData = await HostVulnerabilityGrypeList.findAll({attributes: HostVulnerabilityGrypeListAttributes,where:{cveID:searchPhrase,severity:severityProvided}});}
            else{reqData = await HostVulnerabilityGrypeList.findAll({attributes: HostVulnerabilityGrypeListAttributes,where:{cveID:searchPhrase}});}
        }
        else if(searchPhrase.split(".").length == 4){
            if(severityProvided){reqData = await HostVulnerabilityGrypeList.findAll({attributes: HostVulnerabilityGrypeListAttributes,where:{hostIP:searchPhrase,severity:severityProvided}});}
            else{reqData = await HostVulnerabilityGrypeList.findAll({attributes: HostVulnerabilityGrypeListAttributes,where:{hostIP:searchPhrase}});}
        }
        else{
            reqData = "Provided Field is NOT Appropriate for Search"
        }
        if (reqData) {return res.status(200).json({ searchedData : reqData })}
        else {return res.status(200).json({ searchedData: {} })}
    } catch (error) {
        console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getHostVulnerabilityCountDataGrype', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
*/
//================================================================================================================================================================================
//Mapping Provided For CVEID to HostIP Details
//================================================================================================================================================================================
exports.executeSearchOnCVEID = async (req, res, next) => {
    let { zoneId, scannerId, hostip, severity, vulTitle, cveid, startDate, endDate, pageNumber, pageSize } = req.query;

    let paginationData = await paginationFunc(pageNumber, pageSize)
    let colName = await colNameByScannerId(scannerId);

    let whereCondition = `WHERE sr.IsActive=1 AND sr.StatusId=2 AND sr.ScannerId=:scannerId AND am.ZoneId=:zoneId`;
    let replacements = { scannerId: scannerId, zoneId: zoneId };

    let query = ``;
    //if (startDate && endDate){ whereCondition += ` AND date_format(sr.CreatedDate, '%Y-%m-%d') BETWEEN date_format("${startDate}", '%Y-%m-%d') AND date_format("${endDate}",'%Y-%m-%d')`}
    let scannerRef = await getScanNumber.getLatestScanReferenceNumber(req);
    whereCondition += ` AND sr.ScanRefNumber = :scannerRef`;
    replacements.scannerRef = scannerRef;
    if (hostip) {
        hostip = hostip.toString();
        whereCondition += ` AND am.IpAddress = :hostip`;
        replacements.hostip = hostip;
    }
    if (vulTitle) {
        vulTitle = vulTitle.toString();
        whereCondition += ` AND sr.Name = :vulTitle`
        replacements.vulTitle = vulTitle;
    }
    if (severity) {
        severity = severity.toString();
        whereCondition += ` AND sr.Severity = :severity`
        replacements.severity = severity;
    }
    //if (cveid) {cveid = cveid.toString();}
    replacements.cveid = cveid.toString();
    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);
    replacements.limit = limit;
    replacements.offset = offset;
    try {
        query = `SELECT COUNT(1) over() totalCount,
        sr.CpmAssetId AS Id,
        am.IpAddress AS IpAddress,
        am.CpmAssetId AS AssetId,
        sr.Description AS description,
        sr.Severity AS severity,
        sr.Name AS name,
        date_format(sr.CreatedDate, '%Y-%m-%d') AS OccurrenceDate
        FROM ${scannerResult} sr
        INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
        ${whereCondition} AND sr.CveId = :cveid 
        LIMIT :limit OFFSET :offset`;
        const result = await sequelize.query(query, { replacements: replacements, type: QueryTypes.SELECT });
        //console.log(result.length)
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Providing the CVE Details For the Requested CVEID",
                payload: result,
                payloadCount: result.length,
                netCount: result[0]["totalCount"]
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "CVE Details Not Found for the Requested CVEID",
                payload: [],
                payloadCount: 0,
                netCount: 0
            })
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('executeSearchOnCVEID', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//================================================================================================================================================================================
//Mapping Provided For HostIP to Associated CVE Details
//================================================================================================================================================================================
exports.executeSearchOnHostIP = async (req, res, next) => {
    let { zoneId, scannerId, hostip, severity, vulTitle, cveid, startDate, endDate, pageNumber, pageSize } = req.query
    let paginationData = await paginationFunc(pageNumber, pageSize);
    let colName = await colNameByScannerId(scannerId);
    let whereCondition = `WHERE sr.IsActive=1 AND sr.StatusId=2 AND sr.ScannerId=:scannerId AND am.ZoneId=:zoneId`
    let replacements = { scannerId: scannerId, zoneId: zoneId };
    let query = ``;
    //if (startDate && endDate){ whereCondition += ` AND date_format(sr.CreatedDate, '%Y-%m-%d') BETWEEN date_format("${startDate}", '%Y-%m-%d') AND date_format("${endDate}",'%Y-%m-%d')`}
    let scannerRef = await getScanNumber.getLatestScanReferenceNumber(req);
    replacements.scannerRef = scannerRef;
    whereCondition += ` AND sr.ScanRefNumber = ${scannerRef}`

    //if (hostip) { whereCondition += ` AND am.HostIP = "${hostip}"` }
    if (vulTitle) {
        whereCondition += ` AND sr.Name = :vulTitle`
        replacements.vulTitle = vulTitle.toString();
    }
    if (severity) {
        whereCondition += ` AND sr.Severity = :severity`
        replacements.severity = severity.toString();
    }
    if (cveid) {
        whereCondition += ` AND sr.CveId = :cveid`;
        replacements.cveid = cveid.toString();
    }
    replacements.hostip = hostip.toString();
    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);
    replacements.limit = limit;
    replacements.offset = offset;
    try {
        query = `SELECT COUNT(1) over() totalCount,
        sr.CpmAssetId AS Id,
        am.IpAddress AS IpAddress,
        am.CpmAssetId AS AssetId,
        sr.Description AS description,
        sr.Severity AS severity,
        sr.Name AS name,
        date_format(sr.CreatedDate, '%Y-%m-%d') AS OccurrenceDate
        FROM ${scannerResult} sr
        INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
        ${whereCondition} AND am.IpAddress = :hostip
        LIMIT :limit OFFSET :offset`
        let result = await sequelize.query(query, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Providing the CVE Details For the Requested HostIP",
                payload: result,
                payloadCount: result.length,
                netCount: result[0]["totalCount"]
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "CVE Details Not Found for the Requested HostIP",
                payload: [],
                payloadCount: 0,
                netCount: 0
            })
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('executeSearchOnCVEID', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//================================================================================================================================================================================
//Mapping Provided For PackageName to Associated Patch Details(if available)
//================================================================================================================================================================================
exports.executeSearchOnPatches = async (req, res, next) => {
    var patchNameProvided = req.query.patchname
    var pageNumber = req.query.pageNumber, pageSize = req.query.pageSize;
    var paginationData = await paginationFunc(pageNumber, pageSize)

    let replacements = { patchNameProvided: patchNameProvided };
    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);
    replacements.limit = limit;
    replacements.offset = offset;
    try {
        //var searchNetCount = await sequelizeDb.query(`SELECT COUNT(*) AS Count FROM ${hostVulnerabilityListGrype} vl WHERE vl.package = "${searchPhrase}" AND vl.fixStatus = "fixed"`, { type: QueryTypes.SELECT });
        var result = await sequelize.query(`
            SELECT count(1) over() totalCount, vl.cveID
            FROM ${patchDetails} vl
            INNER JOIN ${cveDataNvd} nvd ON nvd.CveId = vl.CveId
            WHERE vl.PkgName = :patchNameProvided
            LIMIT :limit OFFSET :offset`,
            {
                replacements: replacements,
                type: QueryTypes.SELECT
            });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Providing the Patch Details For the Requested Package Name",
                payload: result,
                payloadCount: result.length,
                searchNetCount: [{ "Count": result[0]["totalCount"] }]
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Patch Details Not Found for the Requested Package Name or the Package still don't have available patches",
                payload: [],
                payloadCount: 0,
                searchNetCount: [{ "Count": 0 }]
            })
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('executeSearchOnPatches', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//================================================================================================================================================================================
//Provides All Attack Technique names
//================================================================================================================================================================================
exports.getAllAttackTechniqueNames = async (req, res, next) => {
    try {
        // Execute the query to fetch all technique names
        const result = await sequelize.query(
            `SELECT techniqueName FROM ${attackTechniqueDataMitre}`,
            { type: QueryTypes.SELECT }
        );

        if (result) {
            return res.status(200).json({ Result: result });
        } else {
            return res.status(200).json();
        }
    } catch (error) {
        console.error("Error:", error);
        // Write error in the log file
        loggerObj.writeLogError('getAllAttackTechniqueNames', error.message, error.statusCode, error.stack);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};
//================================================================================================================================================================================
//Provides All CVEs mapped with Attack Technique
//================================================================================================================================================================================
exports.getCveId = async (req, res, next) => {
    try {
        // Execute the query to fetch all technique names
        const result = await sequelize.query(
            `SELECT cveID FROM ${attackTechniqueCve};`,
            { type: QueryTypes.SELECT }
        );

        if (result) {
            return res.status(200).json({ Result: result });
        } else {
            return res.status(200).json();
        }
    } catch (error) {
        console.error("Error:", error);
        // Write error in the log file
        loggerObj.writeLogError('getCveId', error.message, error.statusCode, error.stack);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};
//================================================================================================================================================================================
//Provides All Defend Technique names
//================================================================================================================================================================================
exports.getAllDefenseTechniqueNames = async (req, res, next) => {
    try {
        // Execute the query to fetch all technique names
        const result = await sequelize.query(
            `SELECT techniqueName FROM ${defendTechniqueTactic};`,
            { type: QueryTypes.SELECT }
        );

        if (result) {
            return res.status(200).json({ Result: result });
        } else {
            return res.status(200).json();
        }
    } catch (error) {
        console.error("Error:", error);
        // Write error in the log file
        loggerObj.writeLogError('getAllDefenceTechniqueNames', error.message, error.statusCode, error.stack);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};