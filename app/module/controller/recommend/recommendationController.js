const tableAlias = require("../../../config/tableAlias.js");
const loggerObj = require("../../../core/logger.js");
const { QueryTypes } = require('sequelize');
const sequelize = require("../../../core/mysql-db.js");
const getScanNumber = require("../../../helper/getScanNumber.js")
//=============================================================================================================================================================================================
//DB-Aliases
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
const impactCiaScores = tableAlias.impactCiaScores

//Asset Context
const assetMaster = tableAlias.assetMaster
const assetSoftware = tableAlias.assetSoftware
const assetHardware = tableAlias.assetHardware
const assetHardwareType = tableAlias.assetHardwareType
const assetHumanResourceDepartment = tableAlias.assetHumanResourceDepartment
const assetHumanResource = tableAlias.assetHumanResource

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
const severityCountResultTemplate = () => [
    {
        "Severity": "Critical",
        "Count": 0
    },
    {
        "Severity": "High",
        "Count": 0
    },
    {
        "Severity": "Medium",
        "Count": 0
    },
    {
        "Severity": "Low",
        "Count": 0
    },
    {
        "Severity": "Negligible",
        "Count": 0
    },
    {
        "Severity": "Unknown",
        "Count": 0
    },
    {
        "Severity": "None",
        "Count": 0
    }
]

//================================================================================================================================================================================
//Recommendation By HostIP
//================================================================================================================================================================================
// exports.getRecommendation = async (req, res, next) => {
//     let newseverity = severityCountResultTemplate();
//     let scannerProvided = await defaultScannerFunc(req.query.scanner)
//     let { hostip , severity , cveid } = req.query
//     let whereCondition = `WHERE 1=1`;
//     if(hostip){ whereCondition += ` AND vullist.IpAddress = "${hostip}"`}
//     // if(severity){ whereCondition += ` AND vullist.severity = "${severity}"`}
//     // if(cveid){ whereCondition += ` AND vullist.cveID = "${cveid}"`}
//     console.log(scannerProvided)
//     try {
//         if(scannerProvided=="grype"){
//         var hostVulnerabilityCountBySeverity = await sequelizeDb.query(`SELECT vullist.Severity
//         FROM ${hostVulnerabilityListGrype} vullist
//         ${whereCondition}`, { type: QueryTypes.SELECT });

//         var kevCount = await sequelizeDb.query(`SELECT COUNT(*) AS Count FROM ${hostVulnerabilityListGrype} vl INNER JOIN ${kevData} kevl ON vl.cveID = kevl.cveID WHERE vl.hostIP = "${hostip}"`, { type: QueryTypes.SELECT });
//         //var kevCountBySeverity = await sequelizeDb.query(`SELECT vl.severity AS Severity,COUNT(vl.severity) AS Count FROM ${hostVulnerabilityListGrype} vl INNER JOIN ${kevData} kevl ON vl.cveID = kevl.cveID WHERE vl.hostIP = "${hostIPProvided}" GROUP BY vl.severity`, { type: QueryTypes.SELECT });
//         var patchCount = await sequelizeDb.query(`SELECT COUNT(*) AS Count FROM ${hostVulnerabilityListGrype} vl WHERE vl.fixVersions IS NOT NULL AND vl.hostIP = "${hostip}"`, { type: QueryTypes.SELECT });
//         var patchCountBySeverity = await sequelizeDb.query(`SELECT vl.severity as Severity,COUNT(vl.severity) as Count FROM ${hostVulnerabilityListGrype} vl WHERE vl.fixVersions IS NOT NULL AND vl.hostIP = "${hostip}" GROUP BY vl.severity`, { type: QueryTypes.SELECT });
//         //const ransomwareCount = await sequelizeDb.query(`SELECT COUNT(*) AS Count FROM ${hostVulnerabilityListGrype} vl INNER JOIN ${ransomewareData} rd ON vl.cveID = rd.cveID WHERE vl.hostIP = "${hostIPProvided}"`, { type: QueryTypes.SELECT });
//         if (hostVulnerabilityCountBySeverity.length && kevCount.length && patchCount.length && patchCountBySeverity.length) { 
//             var patchCriticalHighCount = 0
//             patchCountBySeverity.forEach((value,index,array)=>{if(value['Severity']=='High' || value['severity']=='Critical'){patchCriticalHighCount+=value['Count']}})
//         }
//     }
//         else if(scannerProvided=="tenable"){
//             var hostVulnerabilityCountBySeverity = await sequelizeDb.query(`SELECT COUNT(DISTINCT(CONCAT(vullist.name,",",vullist.IpAddress))),vullist.Severity
//             FROM ${nessusScanningResult} vullist`, { type: QueryTypes.SELECT });
//         var kevCount = await sequelizeDb.query(`SELECT COUNT(DISTINCT(CONCAT(name,",",IpAddress))) AS Count FROM ${nessusScanningResult} vullist
//             INNER JOIN ${kevData} kevl ON kevl.cveID = vullist.cveID WHERE vullist.IpAddress = "${hostip}"`, { type: QueryTypes.SELECT });
//         //var kevCountBySeverity = await sequelizeDb.query(`SELECT vl.severity AS Severity,COUNT(vl.severity) AS Count FROM ${hostVulnerabilityListGrype} vl INNER JOIN ${kevData} kevl ON vl.cveID = kevl.cveID WHERE vl.hostIP = "${hostIPProvided}" GROUP BY vl.severity`, { type: QueryTypes.SELECT });
//         var patchCount = await sequelizeDb.query(`SELECT COUNT(DISTINCT(CONCAT(vullist.name,",",vullist.IpAddress))) AS Count
//             FROM ${nessusScanningResult} vullist 
//             INNER JOIN ${nessusPatchCount} pcd ON pcd.CVE=vullist.cveID
//             WHERE vullist.IpAddress = "${hostip}"`, { type: QueryTypes.SELECT });
//         var patchCountBySeverity = await sequelizeDb.query(`SELECT vullist.severity AS Severity, COUNT(vullist.severity) AS Count 
//             FROM ${hostVulnerabilityListGrype} vullist 
//             WHERE vullist.fixVersions IS NOT NULL  AND vullist.IpAddress = "${hostip}"
//             GROUP BY vullist.severity`, { type: QueryTypes.SELECT });
//         //const ransomwareCount = await sequelizeDb.query(`SELECT COUNT(*) AS Count FROM ${hostVulnerabilityListGrype} vl INNER JOIN ${ransomewareData} rd ON vl.cveID = rd.cveID WHERE vl.hostIP = "${hostIPProvided}"`, { type: QueryTypes.SELECT });
//         if (hostVulnerabilityCountBySeverity.length && kevCount.length && patchCount.length && patchCountBySeverity.length) { 
//             var hostVulnerabilityCountBySeverity = 0
//             var patchCriticalHighCount = 0

//             patchCountBySeverity.forEach((value,index,array)=>{if(value['Severity']=='High' || value['severity']=='Critical'){patchCriticalHighCount+=value['Count']}})
//         }
//         }
//         else if(scannerProvided=="qualys"){}
//         const result = `This asset contains a total of ${hostVulnerabilityCountBySeverity[0]['Total']} vulnerabilities out of which ${hostVulnerabilityCountBySeverity[0]['Critical']+hostVulnerabilityCountBySeverity[0]['High']} vulnerabilities are of CRITICAL and HIGH severity.Moreover,asset contains a total of ${kevCount[0]['Count']} Known Exploitable Vulnerabilities(KEV) that needs to be addressed with utmost urgency.It contains ${patchCount[0]['Count']} vulnerable packages/software having latest patches available out of which ${patchCriticalHighCount} packages/software have vulnerabilities of CRITICAL and HIGH severity for which updates needs to be rolled out at the earliest.`
//         if (result) {
//             return res.status(200).json({
//                 success: "True",
//                 message: "Asset Recommendation given HostIP is Provided",
//                 payload: result,
//                 payloadCount: result.length,
//                 netCount: result.length
//             })
//         }
//         else {
//             return res.status(200).json({
//                 success: "False",
//                 message: "Asset Recommendation given HostIP is Provided",
//                 payload: [],
//                 payloadCount: 0,
//                 netCount: 0
//             })
//         }
//     } catch (error) {
//         console.log("error is:" + error);
//         var errorMessage = error.message != undefined ? error.message : "";
//         var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
//         var errorStack = error.stack != undefined ? error.stack : "";

//         // Write error in the log file
//         loggerObj.writeLogError('getRecommendationCount', errorMessage, errorStatusCode, errorStack);
//         return res.status(500).json({
//             error: error.message ? error.message : error.message
//         });
//     }
// }


exports.getRecommendation = async (req, res, next) => {
  try {
    let { zoneId, scannerId, hostip } = req.query;

    let scannerRef = await getScanNumber.getLatestScanReferenceNumber(req);

    let baseWhere = `
      sr.IsActive = 1
      AND sr.StatusId = 2
      AND sr.ScannerId = :scannerId
      AND sr.ScanRefNumber = :scannerRef
    `;

    let replacements = { zoneId, scannerId, scannerRef };

    // if (zoneId) baseWhere += ` AND am.ZoneId = :zoneId`;
    if (hostip) {
      baseWhere += ` AND sr.IpAddress = :hostip`;
      replacements.hostip = hostip;
    }

    const totalMappedQuery = `
      SELECT COUNT(1) AS Count
      FROM ${scannerResult} sr 
      WHERE sr.StatusId = 2
      AND sr.IsActive = 1
      AND sr.IpAddress = :hostip
      AND sr.ScannerId = :scannerId
      AND sr.ScanRefNumber = :scannerRef
    `;

    const indexedQuery = `
      SELECT COUNT(1) AS Count
      FROM ${scannerResult} sr
      WHERE 
        sr.IsActive = 1
        AND sr.IpAddress = :hostip
        AND sr.StatusId = 2
        AND sr.ScannerId = :scannerId
        AND sr.ScanRefNumber = :scannerRef
        AND sr.CveId IS NOT NULL
    `;

    const severityQuery = `
      SELECT sr.Severity, COUNT(sr.Name) AS Count
      FROM ${scannerResult} sr
      WHERE ${baseWhere}
      AND Severity = "Critical"
    `;

    const kevQuery = `
      SELECT COUNT(DISTINCT CONCAT(sr.Name,",",am.IpAddress)) AS Count
      FROM ${scannerResult} sr
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
      INNER JOIN ${kevDataCisa} kev ON kev.cveID = sr.CveId
      WHERE ${baseWhere}
    `;

    const ransomwareQuery = `
      SELECT COUNT(DISTINCT CONCAT(sr.Name,",",am.IpAddress)) AS Count
      FROM ${scannerResult} sr
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
      INNER JOIN ${ransomwareDataCisa} rd ON rd.cveID = sr.CveId
      WHERE ${baseWhere}
    `;

    const [
      totalMapped,
      indexed,
      severityRows,
      kevRows,
      ransomwareRows
    ] = await Promise.all([
      sequelize.query(totalMappedQuery, { replacements, type: QueryTypes.SELECT }),
      sequelize.query(indexedQuery, { replacements, type: QueryTypes.SELECT }),
      sequelize.query(severityQuery, { replacements, type: QueryTypes.SELECT }),
      sequelize.query(kevQuery, { replacements, type: QueryTypes.SELECT }),
      sequelize.query(ransomwareQuery, { replacements, type: QueryTypes.SELECT })
    ]);

    let severityMap = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
      None: 0
    };

    severityRows.forEach(r => {
      severityMap[r.Severity] = r.Count;
    });

    const totalVulnerabilities = totalMapped[0]?.Count || 0;
    const indexedVulnerabilities = indexed[0]?.Count || 0;
    const criticalHighCount = (severityMap.Critical || 0) + (severityMap.High || 0);
    const kevCount = kevRows[0]?.Count || 0;
    const ransomwareCount = ransomwareRows[0]?.Count || 0;

    const recommendation = `
This asset contains a total of ${totalVulnerabilities}  vulnerabilities, out of which ${indexedVulnerabilities} vulnerabilities are indexed with valid CVE identifiers.
Among these, ${criticalHighCount} vulnerabilities are classified as CRITICAL severity and require immediate remediation.
The asset is affected by ${kevCount} Known Exploitable Vulnerabilities (KEV), which significantly increase the likelihood of active exploitation.
Additionally, ${ransomwareCount} vulnerabilities are associated with known ransomware campaigns.
It is strongly recommended to prioritize patching CRITICAL and HIGH severity vulnerabilities, especially KEV and ransomware-linked issues, to reduce overall risk exposure.
    `.trim();

    return res.status(200).json({
      success: "True",
      message: "Asset Recommendation Provided",
      payload: recommendation,
      payloadCount: 0,
      netCount: 0
    });

  } catch (error) {
    loggerObj.writeLogError(
      "getRecommendation",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};

/*
exports.getRecommendationByHostIP = async (req, res, next) => {
    var hostIPProvided = req.query.hostip;
    try {
        if(hostIPProvided.split(".").length != 4){return res.status(422).json({message: "Provide Correct HostIP"})}
        var hostVulnerabilityCountBySeverity = await sequelizeDb.query(`SELECT vc.totalVulnerabilityCount AS Total, vc.critical AS Critical, vc.high AS High, vc.medium AS Medium, vc.low AS Low, vc.negligible AS Negligible, vc.unknown AS Unknown FROM ${hostVulnerabilityCountGrype} vc WHERE vc.hostIP = "${hostIPProvided}"`, { type: QueryTypes.SELECT });
        var kevCount = await sequelizeDb.query(`SELECT COUNT(*) AS Count FROM ${hostVulnerabilityListGrype} vl INNER JOIN ${kevData} kevl ON vl.cveID = kevl.cveID WHERE vl.hostIP = "${hostIPProvided}"`, { type: QueryTypes.SELECT });
        //var kevCountBySeverity = await sequelizeDb.query(`SELECT vl.severity AS Severity,COUNT(vl.severity) AS Count FROM ${hostVulnerabilityListGrype} vl INNER JOIN ${kevData} kevl ON vl.cveID = kevl.cveID WHERE vl.hostIP = "${hostIPProvided}" GROUP BY vl.severity`, { type: QueryTypes.SELECT });
        var patchCount = await sequelizeDb.query(`SELECT COUNT(*) AS Count FROM ${hostVulnerabilityListGrype} vl WHERE vl.fixVersions IS NOT NULL AND vl.hostIP = "${hostIPProvided}"`, { type: QueryTypes.SELECT });
        var patchCountBySeverity = await sequelizeDb.query(`SELECT vl.severity as Severity,COUNT(vl.severity) as Count FROM ${hostVulnerabilityListGrype} vl WHERE vl.fixVersions IS NOT NULL AND vl.hostIP = "${hostIPProvided}" GROUP BY vl.severity`, { type: QueryTypes.SELECT });
        //const ransomwareCount = await sequelizeDb.query(`SELECT COUNT(*) AS Count FROM ${hostVulnerabilityListGrype} vl INNER JOIN ${ransomewareData} rd ON vl.cveID = rd.cveID WHERE vl.hostIP = "${hostIPProvided}"`, { type: QueryTypes.SELECT });
        if (hostVulnerabilityCountBySeverity.length && kevCount.length && patchCount.length && patchCountBySeverity.length) { 
            var patchCriticalHighCount = 0
            patchCountBySeverity.forEach((value,index,array)=>{if(value['Severity']=='High' || value['severity']=='Critical'){patchCriticalHighCount+=value['Count']}})
            result = `This asset contains a total of ${hostVulnerabilityCountBySeverity[0]['Total']} vulnerabilities out of which ${hostVulnerabilityCountBySeverity[0]['Critical']+hostVulnerabilityCountBySeverity[0]['High']} vulnerabilities are of CRITICAL and HIGH severity.Moreover,asset contains a total of ${kevCount[0]['Count']} Known Exploitable Vulnerabilities(KEV) that \
needs to be addressed with utmost urgency.It contains ${patchCount[0]['Count']} vulnerable packages/software having latest patches available out of which ${patchCriticalHighCount} packages/software have vulnerabilities of CRITICAL and HIGH severity for which updates needs to be rolled out at the earliest.`
            return res.status(200).json({
                success: "True",
                message: "Asset Recommendation given HostIP is Provided",
                payload: result,
                payloadCount: result.length
            }) 
        }
        else { 
            return res.status(200).json({
                success: "False",
                message: "Asset Recommendation given HostIP is Not Provided",
                payload: [],
                payloadCount: 0
                })
            }
    } catch (error) {
        console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getRecommendationByHostIP', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}*/
//================================================================================================================================================================================
//Asset Details
//================================================================================================================================================================================
exports.getassetdetailsbyIP = async (req, res, next) => {
    let { zoneId, scannerId, hostip, startDate, endDate } = req.query;
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let colName = await colNameByScannerId(scannerId);
    if(hostip){
        hostip = hostip.toString();
        replacements.hostip = hostip;
    }
    let whereCondition = `WHERE ah.IsActive=1 AND am.IsActive=1 AND am.ZoneId= :zoneId AND vs.ScannerId= :scannerId AND vds.ScannerId= :scannerId AND cs.ScannerId= :scannerId AND am.HostIP = :hostip`;
    let query = ``
    //if (startDate && endDate){ whereCondition += ` AND date_format(sr.CreatedDate, '%Y-%m-%d') BETWEEN date_format("${startDate}", '%Y-%m-%d') AND date_format("${endDate}",'%Y-%m-%d')`}
    let scannerRef = await getScanNumber.getLatestScanReferenceNumber(req);
    replacements.scannerRef = scannerRef;
    whereCondition += ` AND vs.ScanRefNumber = :scannerRef AND vds.ScanRefNumber = :scannerRef AND cs.ScanRefNumber = :scannerRef`;
    try {
        query = `SELECT ah.Id, am.Id, ah.SerialNumber, ah.Barcode, ah.QRcode, 
        aht.Name as HardwareType, ah.Description, ah.PhysicalLocation,  
        ah.GeographicalCoordinates, ahrd.Name as Owner, 
        ah.Cost, ah.AssetLocation, ah.AssetComplexity, ah.PrivilegesRequired, 
        ah.UserInteraction, ah.SystemType, ah.MaintenanceSchedule, 
        ah.ComplianceStatus, ah.HardwareConfiguration, ah.SoftwareConfiguration, 
        ah.IpAddress, ah.MACAddress, ah.VendorName, ah.VendorContact, 
        ah.ConfidentialityCIA, ah.AvailabilityCIA, ah.IntegrityCIA, 
        es.Score as AssetScore,
        cs.CytwinRiskScore as AssetRisk, 
        vs.Score as VulnerabilityScore,
        ciais.HardwareCIAScore as HardwareImpact, 
        ciais.SoftwareCIAScore as SoftwareImpact, ciais.DataCIAScore as DataImpact, 
        ciais.DatabaseCIAScore as DatabaseImpact, ciais.APICIAScore as APIImpact, 
        ciais.HRCIAScore as HRImpact
        FROM ${assetHardware} ah
        INNER JOIN ${assetMaster} am ON am.Id = ah.AssetFkId
        INNER JOIN ${assetHardwareType} aht ON aht.Id = ah.HardwareType
        INNER JOIN ${assetCytwinScore} cs ON cs.AssetFkId = ah.AssetFkId
        INNER JOIN ${assetHumanResource} ahr ON ahr.Id = ah.Owner
        INNER JOIN ${assetHumanResourceDepartment} ahrd ON ahrd.Id = ahr.DepartmentId
        INNER JOIN ${envScore} es ON es.AssetFkId = ah.AssetFkId
        INNER JOIN ${vulnerabilityScore} vs ON vs.AssetFkId = ah.AssetFkId
        INNER JOIN ${vulnerabilityDiscoveryScore} vds ON vds.AssetFkId = ah.AssetFkId
        INNER JOIN ${impactCiaScores} ciais ON ciais.AssetFkId = ah.AssetFkId
        ${whereCondition}`
        let result = await sequelize.query(query, { replacements: replacements,type: QueryTypes.SELECT });
        /*
        dbAliasesDeclaration();
        var hostIPProvided = req.query.hostip;
        try {
            const result = await sequelize.query(`SELECT ah.Id, ah.HardwareId, ah.SerialNumber, ah.Barcode, ah.QRcode, 
                   hwt.Name as HardwareType, ah.Description, ah.PhysicalLocation,  
                   ah.GeographicalCoordinates, hrd.Name as Owner, 
                   ah.Cost, ah.AssetLocation, ah.AssetComplexity, ah.PrivilegesRequired, 
                   ah.UserInteraction, ah.SystemType, ah.MaintenanceSchedule, 
                   ah.ComplianceStatus, ah.HardwareConfiguration, ah.SoftwareConfiguration, 
                   ah.IpAddress, ah.MACAddress, ah.VendorName, ah.VendorContact, 
                   ah.ConfidentialityCIA, ah.AvailabilityCIA, ah.IntegrityCIA, 
                   sr.HardwareScore as AssetScore, rs.HardwareRiskScore as AssetRisk, 
                   vs.Score as VulnerabilityScore, ciais.HardwareCIAScore as HardwareImpact, 
                   ciais.SoftwareCIAScore as SoftwareImpact, ciais.DataCIAScore as DataImpact, 
                   ciais.DatabaseCIAScore as DatabaseImpact, ciais.APICIAScore as APIImpact, 
                   ciais.HRCIAScore as HRImpact 
            FROM csp_asset_hardware as ah 
            INNER JOIN csp_asset_hardware_type hwt on hwt.Id = ah.HardwareType 
            INNER JOIN csp_asset_score_record sr ON sr.AssetId = ah.HardwareId 
            INNER JOIN csp_asset_risk_score_record rs on rs.AssetId = ah.HardwareId 
            INNER JOIN csp_asset_human_resource hr on hr.Id = ah.Owner 
            INNER JOIN csp_asset_human_resource_department hrd on hr.DepartmentId = hrd.Id 
            INNER JOIN csp_vulnerability_score_record vs on vs.AssetId = ah.HardwareId 
            INNER JOIN csp_impact_cia_scores ciais ON ciais.AssetId = ah.HardwareId 
            WHERE ah.IsActive = 1 AND ah.IpAddress = "${hostIPProvided}"`,
            { type: QueryTypes.SELECT });
             */
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Providing asset details",
                payload: result,
                payloadCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "No Data available",
                payload: [],
                payloadCount: 0,
                hostRansomwareCount: [{ "Count": 0 }]
            });
        }
    } catch (error) {
        console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getHostCWECountDataNessus', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
