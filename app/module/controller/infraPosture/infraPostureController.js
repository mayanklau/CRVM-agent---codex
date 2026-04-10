const constant = require("../../../config/constant");
const loggerObj = require("../../../core/logger.js");
const sequelize = require("../../../core/mysql-db.js");
const sequelizeAutoDiscovery = require("../../../core/mysql-asset-discovery-db.js");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../../../config/tableAlias.js");
const { getLatestScanReferenceNumber } = require("../../../helper/getScanNumber.js");

const assetMaster = tableAlias.assetMaster;
const assetHardware = tableAlias.assetHardware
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
const riskAcceptanceVulnerabilityTitle = tableAlias.riskAcceptanceVulnerabilityTitle;
const auto_discovery_system_stats = tableAlias.auto_discovery_system_stats
const auto_discovery_system_vuls = tableAlias.auto_discovery_system_vuls
const eyautodiscoverySystemStats = tableAlias.ey_auto_discovery_system_stats
const switchDiscovery = tableAlias.switchDiscovery



var paginationFunc = async (pageNumber, pageSize) => {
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

const severityTemplate = () => [
  { key: "Critical", count: 0 },
  { key: "High", count: 0 },
  { key: "Medium", count: 0 },
  { key: "Low", count: 0 },
  { key: "None", count: 0 }
];


//================================================================================================================================================================================
//Total Raw  Scanned data Net Count
//================================================================================================================================================================================

exports.getCompleteScannedNetCount = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    try {
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let replacements = { zoneId: zoneId, scannerId: scannerId };

        let query = `select count(distinct(IpAddress)) as Count from ${scannerRecord} sr`;
        replacements.ScanRefNumber = ScanRefNumber;

        let result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Scanned Hosts Count for scanner ${scannerId} is Provided`,
                payload: result,
                payloadCount: result.length,
                netCount: result.length
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Total Scanned Hosts Count is Not Provided",
                payload: [],
                payloadCount: 0,
                removedAssets: 0,
                netCount: 0
            })
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getScannedHostsNetCount', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//================================================================================================================================================================================
//Total Scanned Host Net Count
//================================================================================================================================================================================
exports.getScannedHostsNetCount = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    try {
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let assetCountQuery = `select count(distinct(sr.IpAddress)) as Count from ${scannerRecord} sr WHERE sr.ScannerId = :scannerId ;`
        let replacements = { zoneId: zoneId, scannerId: scannerId };
        let assetCount = await sequelize.query(`${assetCountQuery}`, { replacements: replacements, type: QueryTypes.SELECT });

        let query = `select count(distinct(IpAddress)) as Count from ${scannerRecord} sr inner join ${assetMaster} am on am.Id=sr.AssetFkId where am.ZoneId= :zoneId and sr.ScannerId= :scannerId and sr.ScanRefNumber= :ScanRefNumber`;
        replacements.ScanRefNumber = ScanRefNumber;

        let result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Scanned Hosts Count for scanner ${scannerId} is Provided`,
                payload: result,
                payloadCount: result.length,
                removedAssets: (assetCount[0]["Count"] - result[0]["Count"]),
                netCount: result.length
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Total Scanned Hosts Count is Not Provided",
                payload: [],
                payloadCount: 0,
                removedAssets: 0,
                netCount: 0
            })
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getScannedHostsNetCount', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//================================================================================================================================================================================
//Total Scanned Host Count By OS Type
//================================================================================================================================================================================
exports.getScannedHostsCountByOSType = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    try {
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let query = `SELECT Count(1) AS totalCount,
        COALESCE(CONVERT(SUM(CASE WHEN st.OSCategory LIKE "%Linux%" THEN 1 ELSE 0 END),UNSIGNED),0) AS Linux,
        COALESCE(CONVERT(SUM(CASE WHEN st.OSCategory LIKE "%Windows%" THEN 1 ELSE 0 END),UNSIGNED),0) AS Windows,
        COALESCE(CONVERT(SUM(CASE WHEN (st.OSCategory NOT LIKE "%Windows%" AND st.OSCategory NOT LIKE "%Linux%") 
        THEN 1 ELSE 0 END),UNSIGNED),0) AS Others from ${software} st inner join ${assetMaster} am on am.Id=st.AssetFkId where am.ZoneId=:zoneId;`;
        let replacements = { zoneId: zoneId, scannerId: scannerId }
        replacements.ScanRefNumber = ScanRefNumber;

        const result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Scanned Hosts Count BY OS Type for scanner ${scannerId} is Provided`,
                payload: result,
                payloadCount: result.length,
                netCount: result.length
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: `Total Scanned Hosts Count BY OS Type is Not Provided`,
                payload: [],
                payloadCount: 0,
                netCount: result.length
            })
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getScannedHostsCountByOSType', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}


//================================================================================================================================================================================
//Complete Scanned Raw Host List Using Pagination
//================================================================================================================================================================================

exports.getCompleteScannedHostsList = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    var pageNumber = req.query.pageNumber, pageSize = req.query.pageSize;
    var paginationData = await paginationFunc(pageNumber, pageSize)
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);
    try {
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        replacements.ScanRefNumber = ScanRefNumber;
        /*
        let query = `SELECT Count(1) over() totalCount,
		ah.Id,
        nsip.IpAddress,
        assetd.HostFQDN as FQDN,
        assetd.OSCategory as OperatingSystem, 
        ah.Department,
        rs.CytwinRiskScore AS cytwinScore,
        CASE 
        WHEN ad.IpAddress IS NOT NULL THEN CONCAT(sm.ScannerName, ', AutoDiscovery')
        ELSE sm.ScannerName 
        END AS scannedBy,
        vs.Score AS scannerVulnerabilityScore,
        ds.VulDiscoveryScore AS vulnerabilityDiscoveryScore,
        es.Score AS environmentScore
        FROM (
        SELECT DISTINCT(ns.IpAddress) AS IpAddress, AssetFkId, ScannerId, ScanRefNumber FROM ${scannerRecord} ns inner join ${assetMaster} am on am.Id=ns.AssetFkId
        where am.ZoneId=:zoneId and ns.ScannerId=:scannerId and ns.ScanRefNumber=:ScanRefNumber
        ) as nsip
        LEFT Join ${assetMaster} am on am.Id=nsip.AssetFkId
        LEFT JOIN ${hardwareTable} ah ON ah.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${software} assetd ON assetd.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${cytwinRiskScore} rs ON rs.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${vulnerabilityDisoveryScore} ds ON ds.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${assetScoreRecord} es ON es.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${vulnerabilityScore} vs ON vs.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${scannerMaster} sm ON sm.Id = nsip.ScannerId
        LEFT JOIN ${auto_discovery_system_stats} ad ON ad.IpAddress = nsip.IpAddress
        where am.ZoneId=:zoneId and nsip.ScannerId=:scannerId and nsip.ScanRefNumber=:ScanRefNumber and rs.ScanRefNumber=:ScanRefNumber and vs.ScanRefNumber=:ScanRefNumber and ds.ScanRefNumber=:ScanRefNumber  and am.HostIP is not null LIMIT :limit OFFSET :offset`;
        */
       let query = `SELECT Count(1) over() totalCount,
        ScannerId,
        Port,
        Name,
        IpAddress,
        CveId,
        Severity,
        Protocol,
        Synopsis,
        Description,
        Solution,
        ReferenceLink,
        STIGSeverity,
        CvssV2BaseScore,
        CvssV2TemporalScore,
        Cvss3BaseScore,
        CvssV3TemporalScore,
        RiskFactor,
        BID,
        CreatedDate
        FROM ${scannerRecord}
        where ScannerId=:scannerId and scanRefNumber=:ScanRefNumber LIMIT :limit OFFSET :offset`;
        replacements.limit = limit;
        replacements.offset = offset;

        const result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Scanned Hosts List for scanner ${scannerId} is Provided`,
                payload: result,
                payloadCount: result.length,
                netCount: result[0]["totalCount"]
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: `Total Scanned Hosts List is Not Provided`,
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
        loggerObj.writeLogError('getScannedHostsList', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

exports.getCompleteUniqueScannedHostsList = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    var pageNumber = req.query.pageNumber, pageSize = req.query.pageSize;
    var paginationData = await paginationFunc(pageNumber, pageSize)
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);
    try {
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        replacements.ScanRefNumber = ScanRefNumber;
        /*
        let query = `SELECT Count(1) over() totalCount,
		ah.Id,
        nsip.IpAddress,
        assetd.HostFQDN as FQDN,
        assetd.OSCategory as OperatingSystem, 
        ah.Department,
        rs.CytwinRiskScore AS cytwinScore,
        CASE 
        WHEN ad.IpAddress IS NOT NULL THEN CONCAT(sm.ScannerName, ', AutoDiscovery')
        ELSE sm.ScannerName 
        END AS scannedBy,
        vs.Score AS scannerVulnerabilityScore,
        ds.VulDiscoveryScore AS vulnerabilityDiscoveryScore,
        es.Score AS environmentScore
        FROM (
        SELECT DISTINCT(ns.IpAddress) AS IpAddress, AssetFkId, ScannerId, ScanRefNumber FROM ${scannerRecord} ns inner join ${assetMaster} am on am.Id=ns.AssetFkId
        where am.ZoneId=:zoneId and ns.ScannerId=:scannerId and ns.ScanRefNumber=:ScanRefNumber
        ) as nsip
        LEFT Join ${assetMaster} am on am.Id=nsip.AssetFkId
        LEFT JOIN ${hardwareTable} ah ON ah.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${software} assetd ON assetd.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${cytwinRiskScore} rs ON rs.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${vulnerabilityDisoveryScore} ds ON ds.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${assetScoreRecord} es ON es.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${vulnerabilityScore} vs ON vs.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${scannerMaster} sm ON sm.Id = nsip.ScannerId
        LEFT JOIN ${auto_discovery_system_stats} ad ON ad.IpAddress = nsip.IpAddress
        where am.ZoneId=:zoneId and nsip.ScannerId=:scannerId and nsip.ScanRefNumber=:ScanRefNumber and rs.ScanRefNumber=:ScanRefNumber and vs.ScanRefNumber=:ScanRefNumber and ds.ScanRefNumber=:ScanRefNumber  and am.HostIP is not null LIMIT :limit OFFSET :offset`;
        */
       let query = `SELECT Count(1) over() as totalCount,
        ScannerId,
        Port,
        Name,
        IpAddress,
        CveId,
        Severity,
        Protocol,
        Synopsis,
        Description,
        Solution,
        ReferenceLink,
        STIGSeverity,
        CvssV2BaseScore,
        CvssV2TemporalScore,
        Cvss3BaseScore,
        CvssV3TemporalScore,
        RiskFactor,
        BID,
        CreatedDate
        FROM ${scannerRecord}
        where ScannerId=:scannerId and scanRefNumber=:ScanRefNumber 
        Group By IpAddress 
        LIMIT :limit OFFSET :offset`;
        replacements.limit = limit;
        replacements.offset = offset;

        const result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Scanned Hosts List for scanner ${scannerId} is Provided`,
                payload: result,
                payloadCount: result.length,
                netCount: result[0]["totalCount"]
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: `Total Scanned Hosts List is Not Provided`,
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
        loggerObj.writeLogError('getScannedHostsList', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//================================================================================================================================================================================
//Scanned Host List Using Pagination
//================================================================================================================================================================================
exports.getScannedHostsList = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    var pageNumber = req.query.pageNumber, pageSize = req.query.pageSize;
    var paginationData = await paginationFunc(pageNumber, pageSize)
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);
    try {
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        replacements.ScanRefNumber = ScanRefNumber;
        /*
        let query = `SELECT Count(1) over() totalCount,
		ah.Id,
        nsip.IpAddress,
        assetd.HostFQDN as FQDN,
        assetd.OSCategory as OperatingSystem, 
        ah.Department,
        rs.CytwinRiskScore AS cytwinScore,
        CASE 
        WHEN ad.IpAddress IS NOT NULL THEN CONCAT(sm.ScannerName, ', AutoDiscovery')
        ELSE sm.ScannerName 
        END AS scannedBy,
        vs.Score AS scannerVulnerabilityScore,
        ds.VulDiscoveryScore AS vulnerabilityDiscoveryScore,
        es.Score AS environmentScore
        FROM (
        SELECT DISTINCT(ns.IpAddress) AS IpAddress, AssetFkId, ScannerId, ScanRefNumber FROM ${scannerRecord} ns inner join ${assetMaster} am on am.Id=ns.AssetFkId
        where am.ZoneId=:zoneId and ns.ScannerId=:scannerId and ns.ScanRefNumber=:ScanRefNumber
        ) as nsip
        LEFT Join ${assetMaster} am on am.Id=nsip.AssetFkId
        LEFT JOIN ${hardwareTable} ah ON ah.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${software} assetd ON assetd.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${cytwinRiskScore} rs ON rs.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${vulnerabilityDisoveryScore} ds ON ds.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${assetScoreRecord} es ON es.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${vulnerabilityScore} vs ON vs.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${scannerMaster} sm ON sm.Id = nsip.ScannerId
        LEFT JOIN ${auto_discovery_system_stats} ad ON ad.IpAddress = nsip.IpAddress
        where am.ZoneId=:zoneId and nsip.ScannerId=:scannerId and nsip.ScanRefNumber=:ScanRefNumber and rs.ScanRefNumber=:ScanRefNumber and vs.ScanRefNumber=:ScanRefNumber and ds.ScanRefNumber=:ScanRefNumber  and am.HostIP is not null LIMIT :limit OFFSET :offset`;
        */
       let query = `SELECT Count(1) over() totalCount,
		ah.Id,
        nsip.IpAddress,
        assetd.HostFQDN as FQDN,
        assetd.OSCategory as OperatingSystem, 
        ah.Department,
        rs.CytwinRiskScore AS cytwinScore,
        sm.Port,
        vs.Score AS scannerVulnerabilityScore,
        ds.VulDiscoveryScore AS vulnerabilityDiscoveryScore,
        es.Score AS environmentScore
        FROM (
        SELECT DISTINCT(ns.IpAddress) AS IpAddress, AssetFkId, ScannerId, ScanRefNumber FROM ${scannerRecord} ns inner join ${assetMaster} am on am.Id=ns.AssetFkId
        where am.ZoneId=:zoneId and ns.ScannerId=:scannerId and ns.ScanRefNumber=:ScanRefNumber
        ) as nsip
        Inner Join ${assetMaster} am on am.Id=nsip.AssetFkId
        LEFT JOIN ${hardwareTable} ah ON ah.AssetFkId = nsip.AssetFkId
        LEFT JOIN ${software} assetd ON assetd.AssetFkId = nsip.AssetFkId
        INNER JOIN ${cytwinRiskScore} rs ON rs.AssetFkId = nsip.AssetFkId
        INNER JOIN ${vulnerabilityDisoveryScore} ds ON ds.AssetFkId = nsip.AssetFkId
        INNER JOIN ${assetScoreRecord} es ON es.AssetFkId = nsip.AssetFkId
        INNER JOIN ${vulnerabilityScore} vs ON vs.AssetFkId = nsip.AssetFkId
        INNER JOIN ${scannerMaster} sm ON sm.Id = nsip.ScannerId
        LEFT JOIN ${auto_discovery_system_stats} ad ON ad.IpAddress = nsip.IpAddress
        where am.ZoneId=:zoneId and nsip.ScannerId=:scannerId and nsip.ScanRefNumber=:ScanRefNumber and rs.ScanRefNumber=:ScanRefNumber and vs.ScanRefNumber=:ScanRefNumber and ds.ScanRefNumber=:ScanRefNumber  and am.HostIP is not null LIMIT :limit OFFSET :offset`;
        replacements.limit = limit;
        replacements.offset = offset;

        const result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Scanned Hosts List for scanner ${scannerId} is Provided`,
                payload: result,
                payloadCount: result.length,
                netCount: result[0]["totalCount"]
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: `Total Scanned Hosts List is Not Provided`,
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
        loggerObj.writeLogError('getScannedHostsList', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//================================================================================================================================================================================
//REmoved Scanned Host List Using Pagination
//================================================================================================================================================================================
exports.getRemovedScannedHostsList = async (req, res, next) => {
    try {
        let { zoneId, scannerId } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        var pageNumber = req.query.pageNumber, pageSize = req.query.pageSize;
        var paginationData = await paginationFunc(pageNumber, pageSize);

        let replacements = { zoneId: zoneId, scannerId: scannerId };
        replacements.ScanRefNumber = ScanRefNumber;

        let limit = parseInt(paginationData.limit);
        let offset = parseInt(paginationData.offset);

        let query = `select Count(1) over() totalCount, am.Id, HostIP as IpAddress, st.HostFQDN as FQDN, st.OSCategory as OperatingSystem from ${assetMaster} am inner join ${software} st on st.AssetFkId=am.Id where HostIP not in (select distinct(sr.IpAddress) from ${scannerRecord} sr where sr.ScannerId=:scannerId and sr.ScanRefNumber=:ScanRefNumber) and am.ZoneId=:zoneId`;

        const result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Removed Scanned Hosts List for scanner ${scannerId} is Provided`,
                payload: result,
                payloadCount: result.length,
                netCount: result[0]["totalCount"]
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: `Total Removed Scanned Hosts List is Not Provided`,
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
        loggerObj.writeLogError('getRemovedScannedHostsList', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//================================================================================================================================================================================
//Scanned Host Details by Host IP
//================================================================================================================================================================================
exports.getScannedHostDetailsByHostIP = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    var hostIPProvided = req.query.hostip;
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    if (hostIPProvided) {
        hostIPProvided = hostIPProvided.toString();
        replacements.hostIPProvided = hostIPProvided;
    }
    try {
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        replacements.ScanRefNumber = ScanRefNumber;
        let query = `SELECT Count(1) over() totalCount,
		ah.Id,
        hd.IpAddress,
        assetd.HostFQDN as FQDN,
        assetd.OSCategory as OperatingSystem, 
        ah.Department,
        rs.CytwinRiskScore AS cytwinScore,
        vs.Score AS scannerVulnerabilityScore,
        ds.VulDiscoveryScore AS vulnerabilityDiscoveryScore,
        es.Score AS environmentScore,
        sm.Port
        FROM ${scannerRecord} hd
        Inner Join ${assetMaster} am on am.Id=hd.AssetFkId
        INNER JOIN ${hardwareTable} ah ON ah.AssetFKId = hd.AssetFKId
        INNER JOIN ${software} assetd ON assetd.AssetFKId = hd.AssetFKId
        INNER JOIN ${cytwinRiskScore} rs ON rs.AssetFKId = hd.AssetFKId
        INNER JOIN ${vulnerabilityDisoveryScore} ds ON ds.AssetFKId = hd.AssetFKId
        INNER JOIN ${assetScoreRecord} es ON es.AssetFKId = hd.AssetFKId
        INNER JOIN ${vulnerabilityScore} vs ON vs.AssetFKId = hd.AssetFKId
        INNER JOIN ${scannerMaster} sm ON sm.Id = hd.ScannerId
        LEFT JOIN ${auto_discovery_system_stats} ad ON ad.IpAddress = hd.IpAddress
        WHERE am.ZoneId=:zoneId and hd.ScannerId=:scannerId and hd.ScanRefNumber=:ScanRefNumber 
        and rs.ScanRefNumber=:ScanRefNumber
        and vs.ScanRefNumber=:ScanRefNumber and ds.ScanRefNumber=:ScanRefNumber
        and ah.IpAddress =:hostIPProvided Limit 1`;
        const result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Details for Scanned Host for HostIP ${hostIPProvided} for scanner ${scannerId} is Provided`,
                payload: result,
                payloadCount: result.length,
                netCount: result.length

            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: `Details for Scanned Host for HostIP ${hostIPProvided} for scanner ${scannerId} Not Available`,
                payload: [],
                payloadCount: 0,
                netCount: result.length
            })
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getScannedHostDetailsByHostIP', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//================================================================================================================================================================================
//Scanned Host List - Zone Segmented
//================================================================================================================================================================================
exports.getScannedHostsListAssetReachabilityBased = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;

    var pageNumber = req.query.pageNumber, pageSize = req.query.pageSize;
    var paginationData = await paginationFunc(pageNumber, pageSize)
    let scannerRef = await getLatestScanReferenceNumber(req);

    let replacements = { zoneId: zoneId, scannerId: scannerId };
    replacements.scannerRef = scannerRef;

    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);
    try {
        // nsip.IpAddress AS IpList,
        //cs.CytwinRiskScore AS cytwinRiskScore
        //GROUP_CONCAT(DISTINCT CONCAT(nsip.IpAddress,",",cs.CytwinRiskScore) SEPARATOR '#') AS IpList
        //element.cytwinRiskScore = element.cytwinRiskScore.split(",")
        let query = `SELECT
        ah.AssetReachability AS AssetReachability,
        GROUP_CONCAT(DISTINCT CONCAT(nsip.IpAddress,",",cs.CytwinRiskScore) SEPARATOR '#') AS IpList
        FROM ${scannerRecord} nsip
        INNER JOIN ${assetMaster} am ON am.Id = nsip.AssetFkId
        Inner Join ${assetHardware} ah on ah.AssetFkId=nsip.AssetFkId
        INNER JOIN ${cytwinRiskScore} cs ON cs.AssetFkId=nsip.AssetFkId
        WHERE am.ZoneId=:zoneId AND nsip.ScannerId=:scannerId AND nsip.ScanRefNumber=:scannerRef AND cs.ScannerId=:scannerId AND cs.ScanRefNumber=:scannerRef
        GROUP BY ah.AssetReachability`;
        const result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        result.forEach(element => {
            let temp = [];
            element.IpList.split("#").forEach(element => {
                let map = {};
                map["IpAddress"] = element.split(",")[0]
                map["Score"] = element.split(",")[1]
                map["Severity"] = element.split(",")[2]
                temp.push(map)
            })
            element.IpList = temp;

        });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Scanned Hosts List by Asset Reachability for scanner is Provided`,
                payload: result,
                payloadCount: result.length,
                netCount: result[0]["totalCount"]
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: `Total Scanned Hosts List is Not Provided`,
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
        loggerObj.writeLogError('getScannedHostsListAssetReachabilityBased', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//================================================================================================================================================================================
//Total Auto Discovered Scanned Host Net Count
//================================================================================================================================================================================
exports.getAutoDiscoveryHostsNetCount = async (req, res) => {
  try {
    const query = `
      SELECT COUNT(DISTINCT mac) AS Count
      FROM ${auto_discovery_system_stats}
    `;

    const result = await sequelizeAutoDiscovery.query(query, {
      type: QueryTypes.SELECT
    });

    return res.status(200).json({
      success: "True",
      message: "Total Auto Discovered Hosts Count is Provided",
      payload: result,
      payloadCount: result.length,
      netCount: result[0]?.Count || 0
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getAutoDiscoveryHostsNetCount",
      error.message || "",
      error.statusCode || 500,
      error.stack || ""
    );

    return res.status(500).json({
      error: error.message || "Internal Server Error"
    });
  }
};


exports.getEyAutoDiscoveryHostsNetCount = async (req, res, next) => {
    //let { zoneId, scannerId } = req.query;
    try {
        //let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let autodiscoveredassetCountQuery = `select count(1) as Count from ${eyautodiscoverySystemStats}`;
        //let replacements = { zoneId: zoneId, scannerId: scannerId };
        //let assetCount = await sequelize.query(`${autodiscoveredassetCountQuery}`, { replacements: replacements, type: QueryTypes.SELECT });
        let result = await sequelizeAutoDiscovery.query(`${autodiscoveredassetCountQuery}`, { type: QueryTypes.SELECT });

        //let query = `select count(distinct(IpAddress)) as Count from ${scannerRecord} sr inner join ${assetMaster} am on am.Id=sr.AssetFkId where am.ZoneId= :zoneId and sr.ScannerId= :scannerId and sr.ScanRefNumber= :ScanRefNumber`;
        //replacements.ScanRefNumber = ScanRefNumber;

        //let result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Auto Discovered Hosts Count is Provided`,
                payload: result,
                payloadCount: result.length,
                //removedAssets: (assetCount[0]["Count"] - result[0]["Count"]),
                netCount: result.length
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Total Scanned Hosts Count is Not Provided",
                payload: [],
                payloadCount: 0,
                removedAssets: 0,
                netCount: 0
            })
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getScannedHostsNetCount', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//================================================================================================================================================================================
//Auto Discovery Host List Using Pagination
//================================================================================================================================================================================
exports.getAutoDiscoveryHostsList = async (req, res) => {
  try {
    const {
      pageNumber,
      pageSize,
      hostIp,
      mac,
      hostname,
      sortField,
      sortOrder
    } = req.query;

    const paginationData = await paginationFunc(pageNumber, pageSize);

    const replacements = {
      limit: parseInt(paginationData.limit),
      offset: parseInt(paginationData.offset),
      hostIp,
      mac,
      hostname
    };

    let whereCondition = ` WHERE IsActive = 1`;

    if (hostIp) {
      whereCondition += ` AND ip = :hostIp`;
    }

    if (mac) {
      whereCondition += ` AND mac = :mac`;
    }

    if (hostname) {
      whereCondition += ` AND hostname = :hostname`;
    }

    let sortQuery = ``;

    const allowedSortFields = {
      ip: "ip",
      mac: "mac",
      hostname: "hostname",
      updatedat: "updatedAt"
    };

    if (sortField && sortOrder) {
      const field = allowedSortFields[sortField.toLowerCase()];
      const order = sortOrder.toUpperCase() === "DESC" ? "DESC" : "ASC";
      if (field) {
        sortQuery = ` ORDER BY ${field} ${order}`;
      }
    } else {
      sortQuery = `
        ORDER BY
          CASE
            WHEN hostname IS NOT NULL AND hostname <> '' THEN 0
            ELSE 1
          END,
          updatedAt DESC
      `;
    }

    const query = `
      SELECT
        COUNT(1) OVER() AS totalCount,
        mac AS macAddress,
        ip AS ipAddress,
        hostname
      FROM ${auto_discovery_system_stats}
      ${whereCondition}
      ${sortQuery}
      LIMIT :limit OFFSET :offset
    `;

    const result = await sequelizeAutoDiscovery.query(query, {
      replacements,
      type: QueryTypes.SELECT
    });

    if (!result.length) {
      return res.status(200).json({
        success: true,
        message: "No Auto Discovery Hosts Found",
        payload: [],
        payloadCount: 0,
        netCount: 0
      });
    }

    return res.status(200).json({
      success: true,
      message: "Auto Discovery Hosts fetched successfully",
      payload: result,
      payloadCount: result.length,
      netCount: result[0].totalCount
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getAutoDiscoveryHostsList",
      error.message,
      error.statusCode || 500,
      error.stack
    );

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message
    });
  }
};



exports.getEyAutoDiscoveryHostsList = async (req, res, next) => {
    var pageNumber = req.query.pageNumber, pageSize = req.query.pageSize;
    var sortOrder = req.query.sortOrder, sortBy = req.query.sortBy;

    var paginationData = await paginationFunc(pageNumber, pageSize);

    let replacements = {};
    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);

    try {
        let orderDirection = (sortOrder && ['ASC', 'DESC'].includes(sortOrder.toUpperCase()))
            ? sortOrder.toUpperCase()
            : 'ASC';

        let query = `
        SELECT 
            COUNT(1) OVER() AS totalCount,
            ad.IpAddress,
            ad.MacAddress,
            ads.hostname,
            ad.Vendor,
            ad.OpenPorts,
            ad.Evidence
        FROM ${eyautodiscoverySystemStats} ad
        LEFT JOIN ${auto_discovery_system_stats} ads 
            ON ads.ip = ad.IpAddress
        ORDER BY 
            CASE 
                WHEN ads.hostname IS NOT NULL AND ad.MacAddress IS NOT NULL THEN 0
                ELSE 1
            END,
            ads.hostname ${orderDirection},
            ad.MacAddress ${orderDirection}
        LIMIT :limit OFFSET :offset
        `;

        replacements.limit = limit;
        replacements.offset = offset;

        const result = await sequelizeAutoDiscovery.query(query, {
            replacements,
            type: QueryTypes.SELECT
        });

        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Auto Discovery Hosts is Provided`,
                payload: result,
                payloadCount: result.length,
                netCount: result[0]["totalCount"]
            });
        } else {
            return res.status(200).json({
                success: "False",
                message: `Total Auto Discovery Hosts List is Not Provided`,
                payload: [],
                payloadCount: 0,
                netCount: 0
            });
        }
    } catch (error) {
        loggerObj.writeLogError(
            'getAutoDiscoveryHostsList',
            error.message || "",
            error.statusCode || "",
            error.stack || ""
        );
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
};

//================================================================================================================================================================================
//Total CMDB Host Net Count
//================================================================================================================================================================================
exports.getCMDBHostNetCount = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    let whereCondition = "1=1";
    let replacements = { scannerId: scannerId };
    if(zoneId){
        whereCondition+=" AND am.ZoneId= :zoneId"
        replacements.zoneId = zoneId;
    }
    try {
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        replacements.ScanRefNumber = ScanRefNumber;
        let assetNetCountQuery = `select count(distinct(am.Id)) as Count from ${assetMaster} am where ${whereCondition} ;`
        let assetNetCount = await sequelize.query(`${assetNetCountQuery}`, { replacements: replacements, type: QueryTypes.SELECT });
        let nonIPAssetNetCountQuery = `select count(distinct(am.Id)) as Count from ${assetMaster} am where ${whereCondition} AND am.HostIP IS NULL;`
        let nonIPAssetNetCount = await sequelize.query(`${nonIPAssetNetCountQuery}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (assetNetCount.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Scanned Hosts Count for scanner ${scannerId} is Provided`,
                payload: {
                    "netCount": assetNetCount[0]["Count"],
                    "nonIPAssetCount": nonIPAssetNetCount[0]["Count"],
                    "IPAssetCount":  assetNetCount[0]["Count"] - nonIPAssetNetCount[0]["Count"]
                },
                payloadCount: nonIPAssetNetCount.length,
                //removedAssets: (assetCount[0]["Count"] - result[0]["Count"]),
                netCount: nonIPAssetNetCount.length
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Total CMDB Uploaded Hosts Count is Not Provided",
                payload: [],
                payloadCount: 0,
                removedAssets: 0,
                netCount: 0
            })
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getCMDBHostNetCount', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//================================================================================================================================================================================
//Total Scanner Uploaded Host Net Count
//================================================================================================================================================================================
exports.getScannerUploadedHostNetCount = async (req, res, next) => {
    let { scannerId } = req.query;
    //let whereCondition = "1=1 AND sr.StatusId=2 AND ScanRefNumber= :ScanRefNumber";
    let whereCondition = "1=1 AND sr.StatusId=2";
    let replacements = { scannerId: scannerId };
    try {
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        replacements.ScanRefNumber = ScanRefNumber;
        console.log(ScanRefNumber);
        let assetNetCountQuery = `select count(distinct(sr.IpAddress)) as Count from ${scannerRecord} sr where ${whereCondition} ;`
        let assetNetCount = await sequelize.query(`${assetNetCountQuery}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (assetNetCount.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Scanned Hosts Count for scanner ${scannerId} is Provided`,
                payload: assetNetCount,
                payloadCount: assetNetCount.length,
                //removedAssets: (assetCount[0]["Count"] - result[0]["Count"]),
                netCount: assetNetCount.length
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Total CMDB Uploaded Hosts Count is Not Provided",
                payload: [],
                payloadCount: 0,
                removedAssets: 0,
                netCount: 0
            })
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getCMDBHostNetCount', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}


/*get  auto discovery count by severity */
exports.autoDiscoveryVulcountBySeverity = async (req, res, next) => {

  let replacements = {};

  try {
    const obj = await sequelize.query(
    `SELECT
        COALESCE(ad.Severity, 'None') AS Severity,
        COUNT(ad.IpAddress) AS Count 
    FROM ${auto_discovery_system_vuls} ad 
    GROUP BY COALESCE(ad.Severity, 'None')`,
    { replacements, type: QueryTypes.SELECT }
    );

    const riskMap = {};
    if (obj && obj.length > 0) {
      obj.forEach(item => {
        if (item.Severity) {
          riskMap[item.Severity] = item.Count;
        }
      });
    }

    const result = severityTemplate().map(item => ({
      key: item.key,
      count: riskMap[item.key] || 0
    }));

    return res.status(200).json({ result });
  } catch (error) {
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    loggerObj.writeLogError(
      "autoDiscoveryVulcountBySeverity",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: errorMessage
    });
  }
};
 

//================================================================================================================================================================================
//Total Auto Discovered Scanned Host Net Count
//================================================================================================================================================================================
exports.getAutoDiscoveryHostsNetCountOld = async (req, res, next) => {
    //let { zoneId, scannerId } = req.query;
    try {
        //let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let autodiscoveredassetCountQuery = `select count(distinct(ad.IpAddress)) as Count from ${auto_discovery_system_stats} ad`
        //let replacements = { zoneId: zoneId, scannerId: scannerId };
        //let assetCount = await sequelize.query(`${autodiscoveredassetCountQuery}`, { replacements: replacements, type: QueryTypes.SELECT });
        let result = await sequelize.query(`${autodiscoveredassetCountQuery}`, { type: QueryTypes.SELECT });

        //let query = `select count(distinct(IpAddress)) as Count from ${scannerRecord} sr inner join ${assetMaster} am on am.Id=sr.AssetFkId where am.ZoneId= :zoneId and sr.ScannerId= :scannerId and sr.ScanRefNumber= :ScanRefNumber`;
        //replacements.ScanRefNumber = ScanRefNumber;

        //let result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Auto Discovered Hosts Count is Provided`,
                payload: result,
                payloadCount: result.length,
                //removedAssets: (assetCount[0]["Count"] - result[0]["Count"]),
                netCount: result.length
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Total Scanned Hosts Count is Not Provided",
                payload: [],
                payloadCount: 0,
                removedAssets: 0,
                netCount: 0
            })
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getScannedHostsNetCount', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//================================================================================================================================================================================
//Auto Discovery Host List Using Pagination
//================================================================================================================================================================================
exports.getAutoDiscoveryHostsListOld = async (req, res, next) => {
    //let { zoneId, scannerId } = req.query;
    var pageNumber = req.query.pageNumber, pageSize = req.query.pageSize;
    var sortOrder = req.query.sortOrder, sortBy = req.query.sortBy;

    var paginationData = await paginationFunc(pageNumber, pageSize)
    //let replacements = { zoneId: zoneId, scannerId: scannerId };
    
    let replacements = {};
    let limit = parseInt(paginationData.limit);
    let offset = parseInt(paginationData.offset);

    const sortableFields = [
        'ipAddress',
        'upTimeHours',
        'lastBoot',
        'macAddress',
        'vendor',
        'osMatch',
        'createdAt'
    ];

    let orderField = 'CreatedAt';
    let orderDirection = 'DESC';

     if (sortBy && sortableFields.includes(sortBy)) {
        orderField = sortBy;
    }

    if (sortOrder && ['ASC', 'DESC'].includes(sortOrder.toUpperCase())) {
        orderDirection = sortOrder.toUpperCase();
    }

    try {
        //let ScanRefNumber = await getLatestScanReferenceNumber(req);
        //replacements.ScanRefNumber = ScanRefNumber;
        let query = `SELECT Count(1) over() totalCount,
		ad.IpAddress,
        ad.UptimeHours,
        ad.LastBoot,
        ad.MacAddress,
        ad.Vendor,
        ad.OsMatch,
        ad.CreatedAt
        FROM ${auto_discovery_system_stats} ad
        ORDER BY ad.${orderField} ${orderDirection}
        LIMIT :limit OFFSET :offset`;
        replacements.limit = limit;
        replacements.offset = offset;

        const result = await sequelize.query(`${query}`, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: `Total Auto Discovery Hosts is Provided`,
                payload: result,
                payloadCount: result.length,
                netCount: result[0]["totalCount"]
            })
        }
        else {
            return res.status(200).json({
                success: "False",
                message: `Total Auto Discovery Hosts List is Not Provided`,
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
        loggerObj.writeLogError('getAutoDiscoveryHostsList', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }

}
exports.getSwitchDiscoveryDetails = async (req, res, next) => {
  try {
    // Get pagination and sorting parameters from request
    let pageNumber = parseInt(req.query.pageNumber) || 1;
    let pageSize = parseInt(req.query.pageSize) || 50;
    let sortField = req.query.sortField || 'Id';
    let sortOrder = (req.query.sortOrder || 'ASC').toUpperCase();
    let locationFilter = req.query.locationFilter || '';
    let searchQuery = req.query.searchQuery || '';

  
    if (pageNumber < 1) pageNumber = 1;
    if (pageSize < 1) pageSize = 50;
    if (pageSize > 500) pageSize = 500; 
    if (!['ASC', 'DESC'].includes(sortOrder)) {
      sortOrder = 'ASC';
    }

    const allowedSortFields = ['Id', 'SwitchIp', 'ConnectedDeviceIp', 'Mac', 'Hostname', 'Location', 'Vendor', 'Category'];
    if (!allowedSortFields.includes(sortField)) {
      sortField = 'Id';
    }

    const paginationData = await paginationFunc(pageNumber, pageSize);
    const offset = parseInt(paginationData.offset);

    let whereCondition = ` WHERE IsActive = 1`;

    if (locationFilter && locationFilter.trim() !== '') {
      const allowedLocations = ['CORP', 'Unit2', 'Unit3', 'Unit4'];
      if (allowedLocations.includes(locationFilter)) {
        whereCondition += ` AND Location = '${locationFilter}'`;
      }
    }
    if (searchQuery && searchQuery.trim() !== '') {
      const escapedSearch = searchQuery.trim().replace(/'/g, "''");
      whereCondition += ` AND (SwitchIp LIKE '%${escapedSearch}%' 
        OR ConnectedDeviceIp LIKE '%${escapedSearch}%' 
        OR Mac LIKE '%${escapedSearch}%' 
        OR Hostname LIKE '%${escapedSearch}%' 
        OR Location LIKE '%${escapedSearch}%' 
        OR Vendor LIKE '%${escapedSearch}%' 
        OR Category LIKE '%${escapedSearch}%')`;
    }

    // Get total count query
    const countQuery = `
      SELECT COUNT(*) as totalCount
      FROM ${switchDiscovery}
      ${whereCondition}
    `;

    // Order clause (basic sorting by requested field)
    let orderClause = `ORDER BY ${sortField} ${sortOrder}`;

    // Get paginated and sorted data query
    const query = `
      SELECT
        Id,
        SwitchIp,
        ConnectedDeviceIp,
        Mac,
        Hostname,
        Location,
        Vendor,
        Category
      FROM ${switchDiscovery}
      ${whereCondition}
      ${orderClause}
      LIMIT ${pageSize}
      OFFSET ${offset}
    `;

    // Execute both queries
    const countResult = await sequelize.query(countQuery, {
      type: sequelize.QueryTypes.SELECT
    });

    const result = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT
    });

    const totalCount = countResult[0]?.totalCount || 0;

    res.status(200).json({
      success: true,
      payload: result,
      totalCount: totalCount,
      pageNumber: pageNumber,
      pageSize: pageSize,
      payloadCount: result.length
    });

  } catch (error) {
    next(error);
  }
};

exports.getSwitchDiscoverySummary = async (req, res, next) => {
  try {
    let whereCondition = ` WHERE IsActive = 1`;

    // Query to get total devices count
    const totalCountQuery = `
      SELECT COUNT(*) as totalDevices
      FROM ${switchDiscovery}
      ${whereCondition}
    `;

    // Query to get unique vendors
    const uniqueVendorsQuery = `
      SELECT COUNT(DISTINCT Vendor) as uniqueVendors
      FROM ${switchDiscovery}
      ${whereCondition} AND Vendor IS NOT NULL AND Vendor != ''
    `;

    // Query to get unique locations
    const uniqueLocationsQuery = `
      SELECT COUNT(DISTINCT Location) as uniqueLocations
      FROM ${switchDiscovery}
      ${whereCondition} AND Location IS NOT NULL AND Location != ''
    `;

    // Execute all queries
    const totalCountResult = await sequelize.query(totalCountQuery, {
      type: sequelize.QueryTypes.SELECT
    });

    const uniqueVendorsResult = await sequelize.query(uniqueVendorsQuery, {
      type: sequelize.QueryTypes.SELECT
    });

    const uniqueLocationsResult = await sequelize.query(uniqueLocationsQuery, {
      type: sequelize.QueryTypes.SELECT
    });

    const totalDevices = totalCountResult[0]?.totalDevices || 0;
    const uniqueVendors = uniqueVendorsResult[0]?.uniqueVendors || 0;
    const uniqueLocations = uniqueLocationsResult[0]?.uniqueLocations || 0;

    res.status(200).json({
      success: true,
      data: {
        totalDevices: totalDevices,
        uniqueVendors: uniqueVendors,
        uniqueLocations: uniqueLocations
      }
    });

  } catch (error) {
    next(error);
  }
};
