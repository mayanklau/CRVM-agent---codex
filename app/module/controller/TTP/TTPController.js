const loggerObj = require("../../../core/logger.js");
const dbAliases = require("../../../config/tableAlias.js")
const { QueryTypes } = require('sequelize');
const sequelizeDb = require("../../../core/mysql-db");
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
const assetCytwinScore = dbAliases.assetCytwinScore



//let nessusScanningResult = dbAliases.assetHost.nessusScanningResult
//let qualysScanningData = dbAliases.assetHost.qualysScanningData

//=============================================================================================================================================================================================
//ATTACK TTP Details By CVEID/Name API
//=============================================================================================================================================================================================
exports.getATTACKTTPDetailsByVul = async (req, res, next) => {
    try {
        let { cveid, vultitle, zoneId, scannerId } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let whereCondition = `WHERE 1=1 and vullist.ScannerId=:scannerId and am.ZoneId=:zoneId and vullist.ScanRefNumber=:ScanRefNumber`;

        let replacements = { scannerId: scannerId, zoneId: zoneId, ScanRefNumber: ScanRefNumber }

        if (scannerId == 2 && cveid) {
            whereCondition += ` AND vullist.cveID = :cveid`
            replacements.cveid = cveid.toString()
        } else if (scannerId == 1 && vultitle) {
            whereCondition += ` AND vullist.name = :vultitle`
            replacements.vultitle = vultitle.toString()
        } else if (scannerId == 3 && vultitle) {
            whereCondition += ` AND vullist.title = :vultitle`
            replacements.vultitle = vultitle.toString()
        }

        let query = `SELECT cvettpmp.cveID, cvettpmp.mappingType, tech.techniqueID, tech.techniqueName, tech.description AS techniqueDescription, tech.refURL AS techniqueRefURL, tech.domain AS techniqueDomain,tech.version AS techniqueVersion, tech.detectionMethod AS detectionMethod, tech.associatedPlatforms AS techniqueAssociatedPlatforms, tech.isSubTechnique, tech.parentTechniqueID, tact.tacticID, tact.tacticName, tact.description as tacticDescription, tact.refURL as tacticRefURL, tact.domain as tacticDomain, tact.version as tacticVersion
        FROM ${attackTechniqueCVEMapData} cvettpmp  
        INNER JOIN ${attackTechniqueData} tech ON tech.techniqueID = cvettpmp.techniqueID
        INNER JOIN ${attackTechniqueTacticMapData} techtacmap ON tech.techniqueID = techtacmap.techniqueID
        INNER JOIN ${attackTacticData} tact ON techtacmap.associatedTacticName = tact.tacticName
        INNER JOIN ${scannerRecord} vullist ON vullist.cveID = cvettpmp.cveID
        INNER JOIN ${assetMaster} am ON am.CpmAssetId=vullist.CpmAssetId
        ${whereCondition}`;

        const result = await sequelizeDb.query(query,
            {
                replacements: replacements,
                type: QueryTypes.SELECT
            });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Associated TTP Details for given CVE ID/Name is Provided",
                payload: result,
                payloadCount: result.length,
                netCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Associated TTP Details for given CVE ID/Name is Not Available or Incorrect Name/CVEID Provided",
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
        loggerObj.writeLogError('getATTACKTTPDetailsByVul', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//=============================================================================================================================================================================================
//ATTACK TTP Details By ATTACK Technique Name API
//=============================================================================================================================================================================================
exports.getATTACKTTPDetailsByAttackTechniqueName = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    let techniqueNameProvided = req.query.attacktechniquename;
    console.log("techniqueNameProvided",techniqueNameProvided);
    if (!/^[a-zA-Z0-9\s\-_\/\:]+$/.test(techniqueNameProvided)) {
        return res.status(400).json({
            success: "False",
            message: "Invalid ATTACK Technique Name format."
        });
    }
    let replacements = { techniqueNameProvided: techniqueNameProvided };
    try {
        var techniqueDetails = await sequelizeDb.query(`SELECT tech.techniqueID,tech.techniqueName,tech.description AS techniqueDescription,tech.refURL AS techniqueRefURL,tech.domain AS techniqueDomain,tech.version AS techniqueVersion,tech.detectionMethod AS detectionMethod,tech.associatedPlatforms AS techniqueAssociatedPlatforms,tech.isSubTechnique,tech.parentTechniqueID,tact.tacticID,tact.tacticName,tact.description as tacticDescription,tact.refURL as tacticRefURL,tact.domain as tacticDomain,tact.version as tacticVersion 
        FROM ${attackTechniqueData} tech 
        INNER JOIN ${attackTechniqueTacticMapData} techtacmap ON tech.techniqueID = techtacmap.techniqueID 
        INNER JOIN ${attackTacticData} tact ON techtacmap.associatedTacticName = tact.tacticName  
        WHERE tech.techniqueName = :techniqueNameProvided`,
            {
                replacements: replacements,
                type: QueryTypes.SELECT
            });
        replacements.techniqueID = techniqueDetails[0]["techniqueID"];
        if (techniqueDetails.length) {
            var associatedCVEIDs = await sequelizeDb.query(`SELECT cveID FROM ${attackTechniqueCVEMapData} WHERE techniqueID = :techniqueID`, { replacements: replacements, type: QueryTypes.SELECT });
            techniqueDetails[0]["associatedCVEIDs"] = associatedCVEIDs;
            return res.status(200).json({
                success: "True",
                message: "Technique Details Provided for Given Technique Name",
                payload: techniqueDetails,
                payloadCount: techniqueDetails.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Given Technique Name is Incorrect or Data associated with this Technique Name Not Available",
                payload: [],
                payloadCount: 0
            });
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getTechniqueDetailsByTechniqueName', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}


//=============================================================================================================================================================================================
//ATLAS TTP Details By ATLAS Technique Name API
//=============================================================================================================================================================================================
exports.getATLASTTPDetailsByAtlasTechniqueName = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    var techniqueNameProvided = req.query.atlastechniquename;
    let replacements = { techniqueNameProvided: techniqueNameProvided };
    try {
        var techniqueDetails = await sequelizeDb.query(`SELECT tech.techniqueID,tech.techniqueName,tech.description AS techniqueDescription,tech.refURL AS techniqueRefURL,tact.tacticID,tact.tacticName,tact.description as tacticDescription,tact.refURL as tacticRefURL 
        FROM ${atlasTechniqueData} tech 
        INNER JOIN ${atlasTacticData} tact ON tact.tacticName = tech.tacticName
        WHERE tech.techniqueName = :techniqueNameProvided`,
            {
                replacements: replacements,
                type: QueryTypes.SELECT
            });
        if (techniqueDetails.length) {
            return res.status(200).json({
                success: "True",
                message: "Technique Details Provided for Given Technique Name",
                payload: techniqueDetails,
                payloadCount: techniqueDetails.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Given Technique Name is Incorrect or Data associated with this Technique Name Not Available",
                payload: [],
                payloadCount: 0
            });
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getATLASTTPDetailsByAtlasTechniqueName', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//=============================================================================================================================================================================================
//DEFEND TTP Details By CVEID/Name API
//=============================================================================================================================================================================================
exports.getDEFENDTTPDetailsByVul = async (req, res, next) => {
    try {
        let { cveid, vultitle, zoneId, scannerId } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let whereCondition = `WHERE 1=1 and vullist.ScannerId=:scannerId and am.ZoneId=:zoneId and vullist.ScanRefNumber=:ScanRefNumber`;
        let replacements = { scannerId: scannerId, zoneId: zoneId, ScanRefNumber: ScanRefNumber };

        if (scannerId == 2 && cveid) {
            whereCondition += ` AND vullist.cveID = :cveid AND defttpd.parentTechniqueID IS NOT NULL"`
            replacements.cveid = cveid.toString();

        } else if (scannerId == 1 && vultitle) {
            whereCondition += ` AND vullist.name = :vultitle AND defttpd.parentTechniqueID IS NOT NULL`
            replacements.vultitle = vultitle.toString();
        } else if (scannerId == 3 && vultitle) {
            whereCondition += ` AND vullist.title = :vultitle`
            replacements.vultitle = vultitle.toString();
        }

        let query = `SELECT DISTINCT(defttpd.techniqueID) AS defendTechniqueID, defttpd.tacticName AS defendTacticName, defttpd.techniqueName AS defendTechniqueName, defttpd.techniqueDefinition AS defendTechniqueDescription, defartd.artifactRelationship AS defendArtifactRelationship, defartd.artifactName AS defendArtifactName
        FROM ${defendTechniqueTacticData} defttpd
        INNER JOIN ${defendattackTechniqueMapping} defattmap ON defattmap.defendTechniqueID = defttpd.techniqueID
        INNER JOIN ${attackTechniqueCVEMapData} cvettpmp ON cvettpmp.techniqueID = defattmap.attackTechniqueID
        INNER JOIN ${defendArtifactTechniqueMapping} defartd ON defattmap.defendTechniqueID = defartd.defendTechniqueID
        INNER JOIN ${scannerRecord} vullist ON vullist.cveID = cvettpmp.cveID
        INNER JOIN ${assetMaster} am ON am.CpmAssetId=vullist.CpmAssetId
        ${whereCondition}`;
        const result = await sequelizeDb.query(query, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Associated TTP Details for given CVE ID/Name is Provided",
                payload: result,
                payloadCount: result.length,
                netCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Associated TTP Details for given CVE ID/Name is Not Available or Incorrect CVEID/Name Provided",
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
        loggerObj.writeLogError('getTTPDetailsByCVEID', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}


//=============================================================================================================================================================================================
//DEFEND TTP Details By DEFEND TECHNIQUE ID
//=============================================================================================================================================================================================
exports.getDEFENDTTPDetailsByDefendTechniqueID = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    var defendTechniqueIDProvided = req.query.defendtechniqueid;
    let replacements = { defendTechniqueIDProvided: defendTechniqueIDProvided }
    
    try {
        const result = await sequelizeDb.query(`SELECT defttpd.techniqueID AS defendTechniqueID, defttpd.tacticName AS defendTacticName, defttpd.techniqueName AS defendTechniqueName, defttpd.techniqueDefinition AS defendTechniqueDescription, defartd.artifactRelationship AS defendArtifactRelationship, defartd.artifactName AS defendArtifactName
        FROM ${defendTechniqueTacticData} defttpd
        INNER JOIN ${defendArtifactTechniqueMapping} defartd ON defttpd.techniqueID = defartd.defendTechniqueID
        WHERE defttpd.techniqueID = :defendTechniqueIDProvided`,
            { replacements: replacements, type: QueryTypes.SELECT });
        const associatedAttackTechniquesDetails = await sequelizeDb.query(`SELECT tech.techniqueID,tech.techniqueName,tech.refURL AS techniqueRefURL,tact.tacticID,tact.tacticName,tact.refURL as tacticRefURL
        FROM ${defendattackTechniqueMapping} defattmap
        INNER JOIN ${attackTechniqueData} tech ON tech.techniqueID = defattmap.attackTechniqueID
        INNER JOIN ${attackTechniqueTacticMapData} techtacmap ON tech.techniqueID = techtacmap.techniqueID 
        INNER JOIN ${attackTacticData} tact ON techtacmap.associatedTacticName = tact.tacticName
        WHERE defattmap.defendTechniqueID = :defendTechniqueIDProvided`,
            { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "DEFEND TTP Details for given Defend Technique ID is Provided",
                payload: result,
                payloadCount: result.length,
                associatedAttackTechniquesDetails: associatedAttackTechniquesDetails
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "DEFEND TTP Details for given Defend Technique ID is Not Available or Incorrect Defend Technique ID Provided",
                payload: [],
                payloadCount: 0,
                associatedAttackTechniquesDetails: associatedAttackTechniquesDetails
            });
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getDEFENDTTPDetailsByDefendTechniqueID', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//=============================================================================================================================================================================================
//DEFEND TTP TECHNIQUES TACTICS CHART 
//=============================================================================================================================================================================================
exports.getDEFENDTTPChart = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    try {
        const data = await sequelizeDb.query(`SELECT
        parent.tacticName AS tacticName,
        parent.techniqueID AS parentTechniqueID,
        parent.techniqueName AS parentTechniqueName,
        child.techniqueID AS childTechniqueID,
        child.techniqueName AS childTechniqueName,
        grandChild.techniqueID AS grandChildTechniqueID,
        grandChild.techniqueName AS grandChildTechniqueName
        FROM ${defendTechniqueTacticData} parent
        LEFT JOIN ${defendTechniqueTacticData} child ON child.parentTechniqueId = parent.techniqueID
        LEFT JOIN ${defendTechniqueTacticData} grandChild ON grandChild.parentTechniqueId = child.techniqueID
        WHERE parent.parentTechniqueId IS NULL
        `, { type: QueryTypes.SELECT });
        var result = []
        let tempMap = new Map();
        var template = {}
        /*
        var template = {
            tacticName : "",
            techniqueID: "",
            techniqueName: "",
            child: []
        }*/
        for (let i in data) {
            if (!result.some(e => e.techniqueID == data[i]["parentTechniqueID"])) {
                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["parentTechniqueID"],
                    techniqueName: data[i]["parentTechniqueName"],
                    child: []
                }
                tempMap.set(template["techniqueID"], [-1, result.length])
                result.push(template)
            }
            if (data[i]["childTechniqueID"] && !tempMap.has(data[i]["childTechniqueID"])) {
                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["childTechniqueID"],
                    techniqueName: data[i]["childTechniqueName"],
                    child: []
                }
                tempMap.set(template["techniqueID"], [tempMap.get(data[i]["parentTechniqueID"])[1], result[tempMap.get(data[i]["parentTechniqueID"])[1]]["child"].length])
                result[tempMap.get(data[i]["parentTechniqueID"])[1]]["child"].push(template)
            }
            if (data[i]["grandChildTechniqueID"]) {
                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["grandChildTechniqueID"],
                    techniqueName: data[i]["grandChildTechniqueName"],
                    child: []
                }
                result[tempMap.get(data[i]["childTechniqueID"])[0]]["child"][tempMap.get(data[i]["childTechniqueID"])[1]]["child"].push(template)
            }

        }
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "DEFEND TTP Chart is Provided",
                payload: result,
                payloadCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "DEFEND TTP Chart is Not Available",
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
        loggerObj.writeLogError('getDEFENDTTPChart', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//=============================================================================================================================================================================================
//ATTACK TTP TECHNIQUES TACTICS CHART 
//=============================================================================================================================================================================================
exports.getATTACKTTPChart = async (req, res, next) => {
    try {
        const data = await sequelizeDb.query(`SELECT
        tactic.associatedTacticName AS tacticName,
        parent.techniqueID AS parentTechniqueID,
        parent.techniqueName AS parentTechniqueName,
        child.techniqueID AS childTechniqueID,
        child.techniqueName AS childTechniqueName
        FROM ${attackTechniqueData} parent
        LEFT JOIN ${attackTechniqueData} child ON child.parentTechniqueId = parent.techniqueID
        INNER JOIN ${attackTechniqueTacticMapData} tactic ON parent.techniqueID = tactic.techniqueID
        WHERE parent.parentTechniqueId = ""
        `,
            { type: QueryTypes.SELECT });
        var result = []
        let tempMap = new Map();
        var template = {}
        /*
        var template = {
            tacticName : "",
            techniqueID: "",
            techniqueName: "",
            child: []
        }*/
        for (let i in data) {
            if (!result.some(e => (e.techniqueID == data[i]["parentTechniqueID"] && e.tacticName == data[i]["tacticName"]))) {
                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["parentTechniqueID"],
                    techniqueName: data[i]["parentTechniqueName"],
                    child: []
                }
                tempMap.set(template["techniqueID"], [-1, result.length])
                result.push(template)
            }
            if (data[i]["childTechniqueID"] && !(tempMap.has(data[i]["childTechniqueID"]) && tempMap.get(data[i]["childTechniqueID"])["tacticName"] == data[i]["tacticName"])) {
                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["childTechniqueID"],
                    techniqueName: data[i]["childTechniqueName"],
                    child: []
                }
                tempMap.set(template["techniqueID"], [tempMap.get(data[i]["parentTechniqueID"])[1], result[tempMap.get(data[i]["parentTechniqueID"])[1]]["child"].length])
                result[tempMap.get(data[i]["parentTechniqueID"])[1]]["child"].push(template)
            }
            /*
            if(data[i]["grandChildTechniqueID"]){
                template = {
                    tacticName    : data[i]["tacticName"],
                    techniqueID   : data[i]["grandChildTechniqueID"],
                    techniqueName : data[i]["grandChildTechniqueName"],
                    child         : []
                }
                result[tempMap.get(data[i]["childTechniqueID"])[0]]["child"][tempMap.get(data[i]["childTechniqueID"])[1]]["child"].push(template)
            }*/

        }
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "ATTACK TTP Chart is Provided",
                payload: result,
                payloadCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "ATTACK TTP Chart is Not Available",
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
        loggerObj.writeLogError('getDEFENDTTPChart', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//=============================================================================================================================================================================================
//ATLAS TTP TECHNIQUES TACTICS CHART 
//=============================================================================================================================================================================================
exports.getATLASTTPChart = async (req, res, next) => {
    try {
        var result = await sequelizeDb.query(`SELECT tech.techniqueID,tech.techniqueName,tech.tacticName
        FROM ${atlasTechniqueData} tech`,
            { type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "ATLAS TTP Chart is Provided",
                payload: result,
                payloadCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "ATLAS TTP Chart is Not Available",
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
        loggerObj.writeLogError('getATLASTTPChart', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//================================================================================================================================================================================
//Associated CVE/Name Details By HOST IP API
//================================================================================================================================================================================
exports.getAssociatedVulListByHostIP = async (req, res, next) => {
    try {
        let { hostip, zoneId, scannerId } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let replacements = { zoneId: zoneId, scannerId: scannerId, ScanRefNumber: ScanRefNumber, hostip: hostip };
        let colName = "vullist.name";
        if (scannerId == 2) {
            colName = "vullist.cveID";
        } else if (scannerId == 3) {
            colName = "vullist.name";
        }
        //replacements.colName = colName;
        let whereCondition = `WHERE 1=1 and vullist.ScannerId=:scannerId and am.ZoneId=:zoneId and vullist.ScanRefNumber=:ScanRefNumber and vullist.IpAddress =:hostip`;
        let query = `SELECT DISTINCT(${colName})
        FROM ${scannerRecord} vullist
        INNER JOIN ${assetMaster} am on am.CpmAssetId= vullist.CpmAssetId
        INNER JOIN ${attackTechniqueCVEMapData} cvettpmp ON cvettpmp.cveID = vullist.cveID
        ${whereCondition}`;

        const result = await sequelizeDb.query(query, { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Associated ATTACK TTP Details for Given HostIP is Provided",
                payload: result,
                payloadCount: result.length,
                netCount: result.length
                //associatedHostsCount: associatedHostsCount
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Associated ATTACK TTP Details for Given HostIP is Not Available or Given HostIP is Wrong",
                payload: [],
                payloadCount: 0,
                netCount: result.length
                //associatedHostsCount: associatedHostsCount
            });
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getATTACKTTPDetailsByHostIP', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//=============================================================================================================================================================================================
//ATTACK TTP Details By ATTACK Technique ID API
//=============================================================================================================================================================================================
exports.getATTACKTTPDetailsByAttackTechniqueID = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    let attackTechniqueIDProvided = req.query.attacktechniqueid.toString();
    let replacements = { attackTechniqueIDProvided: attackTechniqueIDProvided }
    try {
        var result = await sequelizeDb.query(`SELECT tech.techniqueID,tech.techniqueName,tech.refURL AS techniqueRefURL,tech.description as techniqueDescription,tech.version AS techniqueVersion,tech.parentTechniqueID,tact.tacticID,tact.tacticName,tact.refURL as tacticRefURL,tact.version as tacticVersion 
        FROM ${attackTechniqueData} tech 
        INNER JOIN ${attackTechniqueTacticMapData} techtacmap ON tech.techniqueID = techtacmap.techniqueID 
        INNER JOIN ${attackTacticData} tact ON techtacmap.associatedTacticName = tact.tacticName  
        WHERE tech.techniqueID = :attackTechniqueIDProvided`,
            { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            //var associatedCVEIDs = await sequelizeDb.query(`SELECT cveID FROM ${attackTechniqueCVEMapData} WHERE techniqueID = "${techniqueDetails[0]["techniqueID"]}"`, { type: QueryTypes.SELECT });
            //techniqueDetails[0]["associatedCVEIDs"] = associatedCVEIDs;
            return res.status(200).json({
                success: "True",
                message: "Technique Details Provided for Given Technique ID",
                payload: result,
                payloadCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Given Technique Name is Incorrect or Data associated with this Technique ID Not Available",
                payload: [],
                payloadCount: 0
            });
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getATTACKTTPDetailsByAttackTechniqueID', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}
//, Concat('https://d3fend.mitre.org/technique/d3f:',REPLACE(defttpd.techniqueName," ",""),'/') AS refURL
//=============================================================================================================================================================================================
//DEFEND TTP Details By ATTACK Technique ID
//=============================================================================================================================================================================================
exports.getDEFENDTTPDetailsByAttackTechniqueID = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    let attackTechniqueIDProvided = req.query.attacktechniqueid;
    let replacements = { attackTechniqueIDProvided: attackTechniqueIDProvided };

    try {
        const result = await sequelizeDb.query(`SELECT defttpd.techniqueID AS defendTechniqueID, defttpd.tacticName AS defendTacticName, defttpd.techniqueName AS defendTechniqueName, defttpd.techniqueDefinition AS defendTechniqueDescription
        FROM ${defendTechniqueTacticData} defttpd 
        INNER JOIN ${defendattackTechniqueMapping} defattmap ON defattmap.defendTechniqueID = defttpd.techniqueID
        WHERE defattmap.attackTechniqueID = :attackTechniqueIDProvided AND defttpd.parentTechniqueID IS NOT NULL`,
            { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Associated TTP Details for given ATTACK Technique ID is Provided",
                payload: result,
                payloadCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Associated TTP Details for given ATTACK Technique ID is Not Available or Incorrect ATTACK Technique ID Provided",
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
        loggerObj.writeLogError('getDEFENDTTPDetailsByAttackTechniqueID', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//=============================================================================================================================================================================================
//DEFEND TTP Details By ATTACK Technique Name
//=============================================================================================================================================================================================
exports.getDEFENDTTPDetailsByAttackTechniqueName = async (req, res, next) => {
    let { zoneId, scannerId } = req.query;
    let attackTechniqueNameProvided = req.query.attacktechniquename;
    let replacements = { attackTechniqueNameProvided: attackTechniqueNameProvided }
    try {
        const result = await sequelizeDb.query(`SELECT defttpd.techniqueID AS defendTechniqueID, defttpd.tacticName AS defendTacticName, defttpd.techniqueName AS defendTechniqueName, defttpd.techniqueDefinition AS defendTechniqueDescription
        FROM ${attackTechniqueData} atkttpd
        INNER JOIN ${defendattackTechniqueMapping} defattmap ON defattmap.attackTechniqueID = atkttpd.techniqueID
        INNER JOIN ${defendTechniqueTacticData} defttpd ON defttpd.techniqueID = defattmap.defendTechniqueID
        WHERE atkttpd.techniqueName = :attackTechniqueNameProvided AND defttpd.parentTechniqueID IS NOT NULL`,
            { replacements: replacements, type: QueryTypes.SELECT });
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Associated TTP Details for given ATTACK Technique Name is Provided",
                payload: result,
                payloadCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Associated TTP Details for given ATTACK Technique ID is Not Available or Incorrect ATTACK Technique ID Provided",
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
        loggerObj.writeLogError('getTTPDetailsByCVEID', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}


//=============================================================================================================================================================================================
//ATTACK TTP Occurences Count (GLOBAL)
//=============================================================================================================================================================================================
exports.getATTACKTTPOccurCount = async (req, res, next) => {
    try {
        let { zoneId, scannerId } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);

        let replacements = {
            zoneId,
            scannerId,
            ScanRefNumber
        };

        let query = `
            SELECT
                cvettpmp.techniqueID,
                COUNT(DISTINCT fv.IpAddress) AS occurrenceCount
            FROM (
                SELECT
                    vullist.CpmAssetId,
                    vullist.IpAddress,
                    vullist.cveID
                FROM ${scannerRecord} vullist
                INNER JOIN ${assetMaster} am
                    ON am.CpmAssetId = vullist.CpmAssetId
                WHERE
                    vullist.ScannerId = :scannerId
                    AND vullist.ScanRefNumber = :ScanRefNumber
                    AND am.ZoneId = :zoneId
            ) fv
            INNER JOIN ${attackTechniqueCVEMapData} cvettpmp
                ON cvettpmp.cveID = fv.cveID
            GROUP BY
                cvettpmp.techniqueID
        `;

        let countData = await sequelizeDb.query(query, {
            replacements,
            type: QueryTypes.SELECT
        });

        let result = {};
        countData.forEach(v => {
            result[v.techniqueID] = v.occurrenceCount;
        });

        return res.status(200).json({
            success: "True",
            message: "Associated ATTACK TTP Occurrence Count is provided",
            payload: [result],
            payloadCount: Object.keys(result).length,
            netCount: Object.keys(result).length
        });

    } catch (error) {
        loggerObj.writeLogError(
            'getATTACKTTPOccurCount',
            error.message || "",
            error.statusCode || "",
            error.stack || ""
        );

        return res.status(500).json({
            error: error.message || error.message
        });
    }
};


//=============================================================================================================================================================================================
//DEFEND TTP Occurences Count (GLOBAL)
//=============================================================================================================================================================================================
exports.getDEFENDTTPOccurCount = async (req, res, next) => {
    try {
        let { zoneId, scannerId } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let replacements = { zoneId: zoneId, scannerId: scannerId, ScanRefNumber: ScanRefNumber }
        let whereCondition = `WHERE 1=1 and vullist.ScannerId=:scannerId and am.ZoneId=:zoneId and vullist.ScanRefNumber=:ScanRefNumber`;

        let result = {};
        let query = `SELECT defattmap.defendTechniqueID,COUNT(DISTINCT(vullist.IpAddress)) AS occurrenceCount
        FROM ${defendattackTechniqueMapping} defattmap
        INNER JOIN ${attackTechniqueCVEMapData} cvettpmp ON cvettpmp.techniqueID = defattmap.attackTechniqueID
        INNER JOIN ${scannerRecord} vullist ON vullist.cveID = cvettpmp.cveID
        INNER JOIN ${assetMaster} am ON am.CpmAssetId=vullist.CpmAssetId
        ${whereCondition}
        GROUP BY defattmap.defendTechniqueID`;

        let countData = await sequelizeDb.query(query, { replacements: replacements, type: QueryTypes.SELECT });
        countData.forEach((value, index, array) => { result[value["defendTechniqueID"]] = value["occurrenceCount"] })
        if (result) {
            return res.status(200).json({
                success: "True",
                message: "Associated DEFEND TTP Occurrence Count is provided",
                payload: [result],
                payloadCount: result.length,
                netCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Associated DEFEND TTP Occurrence Count is not provided",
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
        loggerObj.writeLogError('getDEFENDTTPOccurCount', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//=============================================================================================================================================================================================
//ATTACK TTP Associated IPS (GLOBAL)
//=============================================================================================================================================================================================
exports.getATTACKTTPAssociatedIP = async (req, res, next) => {
    try {
        let { zoneId, scannerId } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let whereCondition = `WHERE 1=1 and vullist.ScannerId=:scannerId and am.ZoneId=:zoneId and vullist.ScanRefNumber=:ScanRefNumber`;
        let attackTechniqueIDProvided = req.query.attacktechniqueid;
        let replacements = { scannerId: scannerId, zoneId: zoneId, ScanRefNumber: ScanRefNumber, attackTechniqueIDProvided: attackTechniqueIDProvided };

        let query = `SELECT DISTINCT(vullist.IpAddress),GROUP_CONCAT(DISTINCT(vullist.cveID)) AS AssociatedCVEs
        FROM ${attackTechniqueCVEMapData} cvettpmp
        INNER JOIN ${scannerRecord} vullist ON vullist.cveID = cvettpmp.cveID
        INNER JOIN ${assetMaster} am ON am.CpmAssetId=vullist.CpmAssetId
        ${whereCondition} and cvettpmp.techniqueID = :attackTechniqueIDProvided
        group by vullist.IpAddress`
        const data = await sequelizeDb.query(query, { replacements: replacements, type: QueryTypes.SELECT });
        /*
        var result = {};
        data.forEach((value, index, array) => {
            if(!result[value["IpAddress"]]){result[value["hostIP"]] = []}
            result[value["hostIP"]].push(value["cveID"])
        })*/
        var result = [];
        //console.log(data);
        data.forEach((value, index, array) => {
            result.push({
                "IpAddress": value["IpAddress"],
                "AssociatedCVEs": (value["AssociatedCVEs"] != null) ? value["AssociatedCVEs"].split(",") : null

            })
        })
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "IPs Associated with Given ATTACK TTP Occurrence is provided",
                payload: result,
                payloadCount: result.length,
                netCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "IPs Associated with Given ATTACK TTP Occurrence is not provided",
                payload: [],
                payloadCount: 0,
                netCount: result.length
            });
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        // Write error in the log file
        loggerObj.writeLogError('getATTACKTTPAssociatedIP', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//=============================================================================================================================================================================================
//DEFEND TTP Associated IPs (GLOBAL)
//=============================================================================================================================================================================================
exports.getDEFENDTTPAssociatedIP = async (req, res, next) => {
    try {
        let { zoneId, scannerId } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let whereCondition = `WHERE 1=1 and vullist.ScannerId=:scannerId and am.ZoneId=:zoneId and vullist.ScanRefNumber=:ScanRefNumber`;
        var defendTechniqueIDProvided = req.query.defendtechniqueid;
        let replacements = { zoneId: zoneId, scannerId: scannerId, ScanRefNumber: ScanRefNumber, defendTechniqueIDProvided: defendTechniqueIDProvided };

        let query = `SELECT DISTINCT(vullist.IpAddress),GROUP_CONCAT(DISTINCT(vullist.cveID)) AS AssociatedCVEs
        FROM ${defendattackTechniqueMapping} defattmap
        INNER JOIN ${attackTechniqueCVEMapData} cvettpmp ON cvettpmp.techniqueID = defattmap.attackTechniqueID
        INNER JOIN ${scannerRecord} vullist ON vullist.cveID = cvettpmp.cveID
        INNER JOIN ${assetMaster} am ON am.CpmAssetId=vullist.CpmAssetId
        ${whereCondition} and defattmap.defendTechniqueID = :defendTechniqueIDProvided
        group by vullist.IpAddress`;
        const data = await sequelizeDb.query(query, { replacements: replacements, type: QueryTypes.SELECT });
        var result = [];
        data.forEach((value, index, array) => {
            result.push({
                "IpAddress": value["IpAddress"],
                "AssociatedCVEs": (value["AssociatedCVEs"] != null) ? value["AssociatedCVEs"].split(",") : null

            })
        })
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "IPs Associated with Given DEFEND TTP Occurrence is provided",
                payload: result,
                payloadCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "IPs Associated with Given DEFEND TTP Occurrence is not provided",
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
        loggerObj.writeLogError('getDEFENDTTPAssociatedIP', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//=============================================================================================================================================================================================
//Associated ATTACK TTP by HOSTIP
//=============================================================================================================================================================================================
exports.getATTACKTTPByHostIP = async (req, res, next) => {
    try {
        let { hostip, zoneId, scannerId } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let replacements = { zoneId: zoneId, scannerId: scannerId, ScanRefNumber: ScanRefNumber, hostip: hostip };
        let whereCondition = `WHERE 1=1 and vullist.ScannerId=:scannerId and am.ZoneId=:zoneId and vullist.ScanRefNumber=:ScanRefNumber and vullist.IpAddress = :hostip`;

        let query = `SELECT atkttpd.techniqueID,atkttpd.techniqueName,atktact.tacticID,atktact.tacticName,COUNT(cvettpmp.cveID) AS occurrenceCount,atkttpd.parentTechniqueId,parent.techniqueName AS parentTechniqueName
        FROM ${attackTechniqueData} atkttpd
        INNER JOIN ${attackTechniqueCVEMapData} cvettpmp ON atkttpd.techniqueID = cvettpmp.techniqueID
        INNER JOIN ${scannerRecord} vullist ON vullist.cveID = cvettpmp.cveID
        INNER JOIN ${assetMaster} am ON am.CpmAssetId= vullist.CpmAssetId
        INNER JOIN ${attackTechniqueTacticMapData} atktechtacmap ON atktechtacmap.techniqueID = atkttpd.techniqueID
        INNER JOIN ${attackTacticData} atktact ON atktact.tacticName = atktechtacmap.associatedTacticName
        LEFT JOIN ${attackTechniqueData} parent ON parent.techniqueID = atkttpd.parentTechniqueId
        ${whereCondition}
        GROUP BY atkttpd.techniqueID`

        let data = await sequelizeDb.query(query, { replacements: replacements, type: QueryTypes.SELECT });
        var result = []
        let tempMap = new Map();
        var template = {}
        /*
        var template = {
            tacticName : "",
            techniqueID: "",
            techniqueName: "",
            child: []
        }*/
        for (let i in data) {
            if (!result.some(e => e.techniqueID == data[i]["techniqueID"]) && data[i]["parentTechniqueId"] == "") {
                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["techniqueID"],
                    techniqueName: data[i]["techniqueName"],
                    //    occurrenceCount: data[i]["occurrenceCount"],
                    child: []
                }
                tempMap.set(template["techniqueID"], [-1, result.length])
                result.push(template)
            }
            else if (!tempMap.has(data[i]["techniqueID"])) {
                if (!tempMap.has(data[i]["parentTechniqueId"])) {
                    template = {
                        tacticName: data[i]["tacticName"],
                        techniqueID: data[i]["parentTechniqueId"],
                        techniqueName: data[i]["parentTechniqueName"],
                        //    occurrenceCount: data[i]["occurrenceCount"],
                        child: []
                    }
                    tempMap.set(template["techniqueID"], [-1, result.length])
                    result.push(template)
                }
                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["techniqueID"],
                    techniqueName: data[i]["techniqueName"],
                    //    occurrenceCount: data[i]["occurrenceCount"],
                    child: []
                }
                tempMap.set(template["techniqueID"], [tempMap.get(data[i]["parentTechniqueId"])[1], result[tempMap.get(data[i]["parentTechniqueId"])[1]]["child"].length])
                result[tempMap.get(data[i]["parentTechniqueId"])[1]]["child"].push(template)
            }
        }

        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Associated ATTACK TTP by Provided HOSTIP is provided",
                payload: result,
                payloadCount: result.length,
                netCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Associated ATTACK TTP by Provided HOSTIP is not provided",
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
        loggerObj.writeLogError('getATTACKTTPByHostIP', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}

//=============================================================================================================================================================================================
//Associated DEFEND TTP by HOSTIP
//=============================================================================================================================================================================================
exports.getDEFENDTTPByHostIP = async (req, res, next) => {
    try {
        let { hostip, zoneId, scannerId } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let replacements = { zoneId: zoneId, scannerId: scannerId, ScanRefNumber: ScanRefNumber, hostip: hostip };
        let whereCondition = `WHERE 1=1 and vullist.ScannerId=:scannerId and am.ZoneId=:zoneId and vullist.ScanRefNumber=:ScanRefNumber and vullist.IpAddress = :hostip`;


        let query = `SELECT defttpd.techniqueID,defttpd.techniqueName,defttpd.tacticName,COUNT(cvettpmp.cveID) AS occurrenceCount,defttpd.parentTechniqueId
        FROM ${defendTechniqueTacticData} defttpd
        INNER JOIN ${defendattackTechniqueMapping} defattmap ON defattmap.defendTechniqueID = defttpd.techniqueID
        INNER JOIN ${attackTechniqueCVEMapData} cvettpmp ON cvettpmp.techniqueID = defattmap.attackTechniqueID
        INNER JOIN ${scannerRecord} vullist ON vullist.cveID = cvettpmp.cveID
        INNER JOIN ${assetMaster} am ON am.CpmAssetId=vullist.CpmAssetId
        ${whereCondition}
        GROUP BY defattmap.defendTechniqueID`

        const data = await sequelizeDb.query(query, { replacements: replacements, type: QueryTypes.SELECT });
        var result = []
        let tempMap = new Map();
        var template = {}
        /*
        var template = {
            tacticName : "",
            techniqueID: "",
            techniqueName: "",
            child: []
        }*/
        for (let i in data) {
            if (!result.some(e => e.techniqueID == data[i]["techniqueID"]) && data[i]["parentTechniqueId"] == null) {
                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["techniqueID"],
                    techniqueName: data[i]["techniqueName"],
                    //    occurrenceCount: data[i]["occurrenceCount"],
                    child: []
                }
                tempMap.set(template["techniqueID"], [-1, result.length])
                result.push(template)
            }
            else if (!tempMap.has(data[i]["techniqueID"]) && tempMap.has(data[i]["parentTechniqueId"]) && tempMap.get(data[i]["parentTechniqueId"])[0] == -1) {
                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["techniqueID"],
                    techniqueName: data[i]["techniqueName"],
                    //    occurrenceCount: data[i]["occurrenceCount"],
                    child: []
                }
                tempMap.set(template["techniqueID"], [tempMap.get(data[i]["parentTechniqueId"])[1], result[tempMap.get(data[i]["parentTechniqueId"])[1]]["child"].length])
                result[tempMap.get(data[i]["parentTechniqueId"])[1]]["child"].push(template)
            }
            else if (!tempMap.has(data[i]["techniqueID"]) && tempMap.has(data[i]["parentTechniqueId"])) {
                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["techniqueID"],
                    techniqueName: data[i]["techniqueName"],
                    //    occurrenceCount: data[i]["occurrenceCount"],
                    child: []
                }
                result[tempMap.get(data[i]["parentTechniqueId"])[0]]["child"][tempMap.get(data[i]["parentTechniqueId"])[1]]["child"].push(template)
            }

        }
        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Associated ATTACK TTP by Provided HOSTIP is provided",
                payload: result,
                payloadCount: result.length,
                netCount: result.length
            });
        }
        else {
            return res.status(200).json({
                success: "False",
                message: "Associated ATTACK TTP by Provided HOSTIP is not provided",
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
        loggerObj.writeLogError('getDEFENDTTPByHostIP', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
}



exports.getATTACKDEFENDTTPByHostIP = async (req, res, next) => {
    try {
        let { hostip, zoneId, scannerId, cve } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let replacements = { zoneId: zoneId, scannerId: scannerId, ScanRefNumber: ScanRefNumber, hostip: hostip };
        let whereCondition = `WHERE 1=1 and vullist.ScannerId=:scannerId and am.ZoneId=:zoneId and vullist.ScanRefNumber=:ScanRefNumber and vullist.IpAddress = :hostip`;
        if (cve) {
            whereCondition += ` AND vullist.CveId = :cve`
            replacements.cve = cve;
        }

        let query = `SELECT 
            atkttpd.techniqueID, atkttpd.techniqueName, atktact.tacticID, atktact.tacticName, 
            COUNT(cvettpmp.cveID) AS occurrenceCount, atkttpd.parentTechniqueId, 
            parent.techniqueName AS parentTechniqueName,
            defttpd.techniqueID as defendTechniqueId, defttpd.techniqueName as defendTechniqueName, 
            defttpd.tacticName as defendTacticName, defttpd.parentTechniqueId as defendParentTechniqueId,
            vullist.description
        FROM ${attackTechniqueData} atkttpd
        INNER JOIN ${attackTechniqueCVEMapData} cvettpmp ON atkttpd.techniqueID = cvettpmp.techniqueID
        INNER JOIN ${defendattackTechniqueMapping} defattmap ON defattmap.attackTechniqueID = cvettpmp.techniqueID
        INNER JOIN ${defendTechniqueTacticData} defttpd ON defttpd.techniqueID = defattmap.defendTechniqueID
        INNER JOIN ${scannerRecord} vullist ON vullist.cveID = cvettpmp.cveID
        INNER JOIN ${assetMaster} am ON am.CpmAssetId = vullist.CpmAssetId
        INNER JOIN ${attackTechniqueTacticMapData} atktechtacmap ON atktechtacmap.techniqueID = atkttpd.techniqueID
        INNER JOIN ${attackTacticData} atktact ON atktact.tacticName = atktechtacmap.associatedTacticName
        LEFT JOIN ${attackTechniqueData} parent ON parent.techniqueID = atkttpd.parentTechniqueId
        ${whereCondition}
        GROUP BY atkttpd.techniqueID, defttpd.techniqueID`;

        let data = await sequelizeDb.query(query, { replacements: replacements, type: QueryTypes.SELECT });
        var result = [];
        let tempMap = new Map();
        var template = {};

        for (let i in data) {
            if (!result.some(e => e.techniqueID == data[i]["techniqueID"]) && data[i]["parentTechniqueId"] == "") {
                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["techniqueID"],
                    techniqueName: data[i]["techniqueName"],
                    defendTacticName: data[i]["defendTacticName"],
                    defendTechniqueID: data[i]["defendTechniqueId"],
                    defendTechniqueName: data[i]["defendTechniqueName"],
                    child: []
                };
                tempMap.set(template["techniqueID"], [-1, result.length]);
                result.push(template);
            } else if (!tempMap.has(data[i]["techniqueID"])) {
                if (!tempMap.has(data[i]["parentTechniqueId"])) {
                    template = {
                        tacticName: data[i]["tacticName"],
                        techniqueID: data[i]["parentTechniqueId"],
                        techniqueName: data[i]["parentTechniqueName"],
                        defendTacticName: data[i]["defendTacticName"],
                        defendTechniqueID: data[i]["defendTechniqueId"],
                        defendTechniqueName: data[i]["defendTechniqueName"],
                        child: []
                    };
                    tempMap.set(template["techniqueID"], [-1, result.length]);
                    result.push(template);
                }

                template = {
                    tacticName: data[i]["tacticName"],
                    techniqueID: data[i]["techniqueID"],
                    techniqueName: data[i]["techniqueName"],
                    defendTacticName: data[i]["defendTacticName"],
                    defendTechniqueID: data[i]["defendTechniqueId"],
                    defendTechniqueName: data[i]["defendTechniqueName"],
                    child: []
                };
                tempMap.set(
                    template["techniqueID"],
                    [tempMap.get(data[i]["parentTechniqueId"])[1], result[tempMap.get(data[i]["parentTechniqueId"])[1]]["child"].length]
                );
                result[tempMap.get(data[i]["parentTechniqueId"])[1]]["child"].push(template);
            }
        }

        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "Associated ATTACK and DEFEND TTP by Provided HOSTIP is provided",
                payload: result,
                payloadCount: result.length,
                netCount: result.length
            });
        } else {
            return res.status(200).json({
                success: "False",
                message: "Associated ATTACK and DEFEND TTP by Provided HOSTIP is not provided",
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

        loggerObj.writeLogError('getATTACKDEFENDTTPByHostIP', errorMessage, errorStatusCode, errorStack);
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
};


exports.getRiskLifeCycleByHostIP = async (req, res, next) => {
    try {
        let { hostip, zoneId, scannerId } = req.query;
        let ScanRefNumber = await getLatestScanReferenceNumber(req);
        let replacements = { zoneId: zoneId, scannerId: scannerId, hostip: hostip, ScanRefNumber: ScanRefNumber };

        let colName = "vullist.name";
        if (scannerId == 2) {
            colName = "vullist.cveID";
        } else if (scannerId == 3) {
            colName = "vullist.title";
        }

        let whereCondition = `WHERE vullist.ScannerId=:scannerId
            AND am.ZoneId=:zoneId 
            AND vullist.ScanRefNumber=:ScanRefNumber 
            AND vullist.IpAddress = :hostip`;

        let query = `
        SELECT ${colName} AS name,
               tech.techniqueID AS attackTechniqueID,
               defttpd.techniqueID AS defendTechniqueID,
               defttpd.techniqueName AS defendTechniqueName
        FROM ${scannerRecord} vullist
        INNER JOIN ${assetMaster} am ON am.CpmAssetId = vullist.CpmAssetId
        INNER JOIN ${attackTechniqueCVEMapData} cvettpmp ON cvettpmp.cveID = vullist.cveID
        INNER JOIN ${attackTechniqueData} tech ON tech.techniqueID = cvettpmp.techniqueID
        LEFT JOIN ${defendattackTechniqueMapping} defattmap ON defattmap.attackTechniqueID = tech.techniqueID
        LEFT JOIN ${defendTechniqueTacticData} defttpd ON defttpd.techniqueID = defattmap.defendTechniqueID
        ${whereCondition}`;

        const result = await sequelizeDb.query(query, { replacements: replacements, type: QueryTypes.SELECT });

        if (result.length > 0) {
            const groupedResult = result.reduce((acc, item) => {
                const vulnerability = item.name;
                const attackID = item.attackTechniqueID;

                if (!acc[`vulnerability: ${vulnerability}`]) {
                    acc[`vulnerability: ${vulnerability}`] = {};
                }
                if (!acc[`vulnerability: ${vulnerability}`][`attackTechniqueID: ${attackID}`]) {
                    acc[`vulnerability: ${vulnerability}`][`attackTechniqueID: ${attackID}`] = [];
                }

                if (item.defendTechniqueID) {
                    const defendList = acc[`vulnerability: ${vulnerability}`][`attackTechniqueID: ${attackID}`];
                    const isDuplicate = defendList.some(def => def.defendTechniqueID === item.defendTechniqueID);

                    if (!isDuplicate) {
                        defendList.push({
                            defendTechniqueID: item.defendTechniqueID,
                            defendTechniqueName: item.defendTechniqueName,
                        });
                    }
                }
                return acc;
            }, {});

            return res.status(200).json({
                success: "True",
                message: "Associated ATTACK and DEFEND TTP Details for Given HostIP are Provided",
                payload: groupedResult,
                payloadCount: Object.keys(groupedResult).length,
                netCount: result.length,
            });
        } else {
            return res.status(200).json({
                success: "False",
                message: "No Associated ATTACK and DEFEND TTP Details Found for Given HostIP",
                payload: {},
                payloadCount: 0,
                netCount: 0,
            });
        }
    } catch (error) {
        console.error("Error:", error);
        loggerObj.writeLogError(
            "getRiskLifeCycleByHostIP",
            error.message,
            error.statusCode || 500,
            error.stack || ""
        );
        return res.status(500).json({
            error: error.message || "Internal Server Error",
        });
    }
};


exports.getAttackAndDefendByVulnerability = async (req, res, next) => {
    try {
        let { scannerId, vulnerability } = req.query;

        let replacements = { scannerId: scannerId, vulnerability: vulnerability };
        let colName = "vullist.name";
        if (scannerId == 2) {
            colName = "vullist.cveID";
        } else if (scannerId == 3) {
            colName = "vullist.title";
        }

        let whereCondition = `WHERE vullist.ScannerId=:scannerId 
            AND ${colName} = :vulnerability`;

        let query = `
        SELECT ${colName} AS vulnerability, vullist.CveId, 
               atktact.tacticName, tech.techniqueID, tech.techniqueName, 
               defttpd.tacticName AS defendTacticName, 
               defttpd.techniqueID AS defendTechniqueID, 
               defttpd.techniqueName AS defendTechniqueName
        FROM ${scannerRecord} vullist
        INNER JOIN ${attackTechniqueCVEMapData} cvettpmp ON cvettpmp.cveID = vullist.cveID
        INNER JOIN ${attackTechniqueData} tech ON tech.techniqueID = cvettpmp.techniqueID
        LEFT JOIN ${defendattackTechniqueMapping} defattmap ON defattmap.attackTechniqueID = tech.techniqueID
        INNER JOIN ${attackTechniqueTacticMapData} atktechtacmap ON atktechtacmap.techniqueID = tech.techniqueID
        INNER JOIN ${attackTacticData} atktact ON atktact.tacticName = atktechtacmap.associatedTacticName
        LEFT JOIN ${defendTechniqueTacticData} defttpd ON defttpd.techniqueID = defattmap.defendTechniqueID
        ${whereCondition}`;

        const result = await sequelizeDb.query(query, { replacements: replacements, type: QueryTypes.SELECT });

        if (result.length > 0) {
            let structuredData = {};

            result.forEach(item => {
                if (!structuredData[item.vulnerability]) {
                    structuredData[item.vulnerability] = {};
                }

                if (!structuredData[item.vulnerability][item.CveId]) {
                    structuredData[item.vulnerability][item.CveId] = [];
                }

                let parentTechniqueID = item.techniqueID.includes('.') ? item.techniqueID.split('.')[0] : item.techniqueID;
                let parentEntry = structuredData[item.vulnerability][item.CveId].find(entry => entry.techniqueID === parentTechniqueID);

                if (!parentEntry) {
                    parentEntry = {
                        tacticName: item.tacticName,
                        techniqueID: parentTechniqueID,
                        techniqueName: `Parent Technique ${parentTechniqueID}`,
                        defendTacticName: item.defendTacticName || null,
                        defendTechniqueID: item.defendTechniqueID || null,
                        defendTechniqueName: item.defendTechniqueName || null,
                        child: []
                    };
                    structuredData[item.vulnerability][item.CveId].push(parentEntry);
                }

                if (item.techniqueID.includes('.')) {
                    let subTechniqueEntry = {
                        tacticName: item.tacticName,
                        techniqueID: item.techniqueID,
                        techniqueName: item.techniqueName,
                        defendTacticName: item.defendTacticName,
                        defendTechniqueID: item.defendTechniqueID,
                        defendTechniqueName: item.defendTechniqueName,
                        child: []
                    };

                    if (!parentEntry.child.some(child => child.techniqueID === item.techniqueID)) {
                        parentEntry.child.push(subTechniqueEntry);
                    }

                    // Propagate defend details from child to parent
                    if (item.defendTacticName && !parentEntry.defendTacticName) {
                        parentEntry.defendTacticName = item.defendTacticName;
                    }
                    if (item.defendTechniqueID && !parentEntry.defendTechniqueID) {
                        parentEntry.defendTechniqueID = item.defendTechniqueID;
                    }
                    if (item.defendTechniqueName && !parentEntry.defendTechniqueName) {
                        parentEntry.defendTechniqueName = item.defendTechniqueName;
                    }
                }
            });

            return res.status(200).json({
                success: "True",
                message: "Structured ATTACK and DEFEND TTP Details for Given Vulnerability Provided",
                payload: structuredData,
                payloadCount: Object.keys(structuredData).length,
            });
        } else {
            return res.status(200).json({
                success: "False",
                message: "No Associated ATTACK and DEFEND TTP Details Found for Given Vulnerability",
                payload: {},
                payloadCount: 0,
            });
        }
    } catch (error) {
        console.error("Error:", error);
        loggerObj.writeLogError(
            "getAttackAndDefendByVulnerability",
            error.message,
            error.statusCode || 500,
            error.stack || ""
        );
        return res.status(500).json({
            error: error.message || "Internal Server Error",
        });
    }
};
exports.getATTACKTTPIPChart = async (req, res, next) => {
    let { scannerId, zoneId } = req.query;
    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    let replacements = { scannerId: scannerId, zoneId: zoneId, ScanRefNumber: ScanRefNumber };
    const whereCondition = `WHERE parent.parentTechniqueId = "" AND sr.ScannerId = :scannerId AND am.ZoneId=:zoneId AND sr.ScanRefNumber = :ScanRefNumber`
    try {
        const data = await sequelizeDb.query(`SELECT
            sr.IpAddress , sr.CveId,
            tactic.associatedTacticName AS tacticName,
            parent.techniqueID AS parentTechniqueID,
            parent.techniqueName AS parentTechniqueName,
            child.techniqueID AS childTechniqueID,
            child.techniqueName AS childTechniqueName
            FROM ${attackTechniqueData} parent
            LEFT JOIN ${attackTechniqueData} child ON child.parentTechniqueId = parent.techniqueID
            INNER JOIN ${attackTechniqueTacticMapData} tactic ON parent.techniqueID = tactic.techniqueID
            INNER JOIN ${attackTechniqueCVEMapData} cvettpmp ON cvettpmp.techniqueID = parent.techniqueID
            INNER JOIN ${scannerRecord} sr ON sr.CveId = cvettpmp.cveID
            INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
            ${whereCondition}
            GROUP BY sr.IpAddress, sr.CveId, parent.techniqueID, child.techniqueID;
        `, { replacements: replacements, type: QueryTypes.SELECT });

        let result = [];
        let tempMap = new Map();

        for (let i of data) {
            if (!tempMap.has(i.parentTechniqueID)) {
                const parentTemplate = {
                    tacticName: i.tacticName,
                    techniqueID: i.parentTechniqueID,
                    techniqueName: i.parentTechniqueName,
                    ipData: {},
                    child: []

                };
                tempMap.set(i.parentTechniqueID, parentTemplate);
                result.push(parentTemplate);
            }

            const parentTechnique = tempMap.get(i.parentTechniqueID);

            if (!parentTechnique.ipData[i.IpAddress]) {
                parentTechnique.ipData[i.IpAddress] = [];
            }
            if (!parentTechnique.ipData[i.IpAddress].includes(i.CveId)) {
                parentTechnique.ipData[i.IpAddress].push(i.CveId);
            }
            if (i.childTechniqueID) {
                if (!tempMap.has(i.childTechniqueID)) {
                    const childTemplate = {
                        tacticName: i.tacticName,
                        techniqueID: i.childTechniqueID,
                        techniqueName: i.childTechniqueName,
                        ipData: {},
                        child: [],

                    };
                    parentTechnique.child.push(childTemplate);
                    tempMap.set(i.childTechniqueID, childTemplate);
                }

                const childTechnique = tempMap.get(i.childTechniqueID);

                if (!childTechnique.ipData[i.IpAddress]) {
                    childTechnique.ipData[i.IpAddress] = [];
                }
                if (!childTechnique.ipData[i.IpAddress].includes(i.CveId)) {
                    childTechnique.ipData[i.IpAddress].push(i.CveId);
                }
            }
        }

        const formatIpData = (technique) => {
            technique.ipData = Object.entries(technique.ipData).map(([ipAddress, cveIds]) => ({
                ipAddress,
                cveIds
            }));
            technique.child.forEach(formatIpData);
        };

        result.forEach(formatIpData);

        if (result.length) {
            return res.status(200).json({
                success: "True",
                message: "ATTACK TTP Chart is Provided",
                payload: result,
                payloadCount: result.length
            });
        } else {
            return res.status(200).json({
                success: "False",
                message: "ATTACK TTP Chart is Not Available",
                payload: [],
                payloadCount: 0
            });
        }
    } catch (error) {
        console.error("Error:", error);
        loggerObj.writeLogError('getATTACKTTPChart', error.message, error.statusCode || "", error.stack || "");
        return res.status(500).json({
            error: error.message ? error.message : error.message
        });
    }
};
exports.getDEFENDTTPIPChart = async (req, res, next) => {
  let { scannerId, zoneId } = req.query;
  let ScanRefNumber = await getLatestScanReferenceNumber(req);
  let replacements = {
    scannerId: scannerId,
    zoneId: zoneId,
    ScanRefNumber: ScanRefNumber,
  };
  const whereCondition = `WHERE sr.ScannerId =:scannerId AND am.ZoneId=:zoneId AND sr.ScanRefNumber =:ScanRefNumber`;
  try {
    const data = await sequelizeDb.query(
      `SELECT
    sr.IpAddress,
    sr.CveId,
    def.techniqueID,
    def.tacticName,
    def.techniqueName,
    def.parentTechniqueID
  FROM ${defendTechniqueTacticData} AS def
  LEFT JOIN ${defendattackTechniqueMapping} AS adef
    ON adef.defendTechniqueID = def.techniqueID
  INNER JOIN ${attackTechniqueCVEMapData} AS cvettpmp
    ON cvettpmp.techniqueID = adef.attackTechniqueID
  INNER JOIN ${scannerRecord} AS sr
    ON sr.CveId = cvettpmp.cveID
  INNER JOIN ${assetMaster} AS am
    ON am.CpmAssetId = sr.CpmAssetId
  ${whereCondition}
  GROUP BY sr.IpAddress, sr.CveId, def.techniqueID, def.tacticName, def.techniqueName, def.parentTechniqueID`,
      {
        replacements: replacements,
        type: QueryTypes.SELECT,
      }
    );
    const lookup = {};
    const grouped = {};
 
    data.forEach((item) => {
      lookup[item.techniqueID] = item;
    });
 
    const groupIpData = (entries) => {
      const ipMap = {};
 
      entries.forEach(({ IpAddress, CveId }) => {
        if (!ipMap[IpAddress]) {
          ipMap[IpAddress] = new Set();
        }
        ipMap[IpAddress].add(CveId);
      });
 
      return Object.entries(ipMap).map(([ip, cveSet]) => ({
        ipAddress: ip,
        cveIds: Array.from(cveSet),
      }));
    };
 
    data.forEach((entry) => {
      const { techniqueID, parentTechniqueID } = entry;
 
      if (!parentTechniqueID) {
        if (!grouped[techniqueID]) {
          grouped[techniqueID] = {
            tacticName: entry.tacticName,
            techniqueID: techniqueID,
            techniqueName: entry.techniqueName,
            ipData: [],
            child: [],
          };
        }
        grouped[techniqueID].ipData.push({
          IpAddress: entry.IpAddress,
          CveId: entry.CveId,
        });
      } else {
        const parent = lookup[parentTechniqueID];
        if (!grouped[parentTechniqueID]) {
          grouped[parentTechniqueID] = {
            tacticName: parent?.tacticName || "Unknown",
            techniqueID: parentTechniqueID,
            techniqueName: parent?.techniqueName || "Unknown",
            ipData: [],
            child: [],
          };
        }
 
        grouped[parentTechniqueID].child.push({
          techniqueID: techniqueID,
          techniqueName: entry.techniqueName,
          ipData: groupIpData([
            { IpAddress: entry.IpAddress, CveId: entry.CveId },
          ]),
        });
      }
    });
 
    Object.values(grouped).forEach((group) => {
      group.ipData = groupIpData(group.ipData);
    });
 
    return res.status(200).json({
      success: true,
      message: "DEFEND TTP Chart is Available",
      payload: Object.values(grouped),
    });
  } catch (error) {
    console.error("Error:", error);
    loggerObj.writeLogError(
      "getDefendTTPChart",
      error.message,
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};
//===============================================================================================================================================================================
//All Details of Attack TTP and Defend TTP for All Host Ipaddress In same API
//===============================================================================================================================================================================
exports.getATTACKDEFENDTTP = async (req, res, next) => {
  try {
    let { zoneId, pageNumber, pageSize, scannerId, hostip } = req.query;

    let ScanRefNumber = await getLatestScanReferenceNumber(req);
    let paginationData = await paginationFunc(pageNumber, pageSize);

    let replacements = {
      zoneId,
      scannerId,
      ScanRefNumber,
      limit: paginationData.limit,
      offset: paginationData.offset
    };

    let baseCondition = `
      am.ZoneId = :zoneId
      AND sr.ScannerId = :scannerId
      AND sr.ScanRefNumber = :ScanRefNumber
    `;

    if (hostip) {
      baseCondition += ` AND am.IpAddress = :hostip`;
      replacements.hostip = hostip;
    }

    const countQuery = `
      SELECT COUNT(DISTINCT am.IpAddress) AS totalCount
      FROM ${scannerRecord} sr
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
      WHERE ${baseCondition}
    `;

    const countResult = await sequelizeDb.query(countQuery, {
      replacements,
      type: QueryTypes.SELECT
    });

    const totalCount = countResult[0]?.totalCount || 0;

    if (!totalCount) {
      return res.status(200).json({
        success: "False",
        message: "Associated TTP Listing not available.",
        payload: [],
        payloadCount: 0,
        netCount: 0
      });
    }

    const query = `
      SELECT
        base.IpAddress,
        base.CpmAssetId,
        base.MTTR,
        GROUP_CONCAT(DISTINCT atk.techniqueID) AS attackTechniqueID,
        GROUP_CONCAT(DISTINCT atk.techniqueName) AS attackTechniqueName,
        GROUP_CONCAT(DISTINCT def.techniqueID) AS defendTechniqueID,
        GROUP_CONCAT(DISTINCT def.techniqueName) AS defendTechniqueName,
        GROUP_CONCAT(DISTINCT base.cveID) AS cveIDs,
        GROUP_CONCAT(DISTINCT tac.associatedTacticName) AS attackTacticName,
        GROUP_CONCAT(DISTINCT def.tacticName) AS defendTacticName,
        cs.CytwinRiskScore AS cytwinRiskScore,
        CASE
          WHEN cs.VulDiscoveryScore >= 9 THEN 'Critical'
          WHEN cs.VulDiscoveryScore >= 7 THEN 'High'
          WHEN cs.VulDiscoveryScore >= 4 THEN 'Medium'
          ELSE 'Low'
        END AS severity,
        mttc.compromisibilityProbabilityScore,
        mttc.MTTCDays,
        ROUND(mttc.compromisibilityProbabilityScore * 100, 2) AS compromisibilityProbabilityPercentage
      FROM (
        SELECT
          sr.CpmAssetId,
          am.IpAddress,
          sr.cveID,
          ROUND(AVG(DATEDIFF(DATE(wtd.UpdatedDate), DATE(wtd.CreatedDate))),1) AS MTTR
        FROM ${scannerRecord} sr
        INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
        LEFT JOIN ${workflowAssetDetails} wad ON wad.CpmAssetId = sr.CpmAssetId
        LEFT JOIN ${workflowTicketDetails} wtd
          ON wtd.Id = wad.TicketId AND wtd.StatusId IN (3,5)
        WHERE ${baseCondition}
        GROUP BY sr.CpmAssetId, am.IpAddress, sr.cveID
        LIMIT :limit OFFSET :offset
      ) base
      LEFT JOIN ${attackTechniqueCVEMapData} map ON map.cveID = base.cveID
      LEFT JOIN ${attackTechniqueData} atk ON atk.techniqueID = map.techniqueID
      LEFT JOIN ${defendattackTechniqueMapping} defmap ON defmap.attackTechniqueID = atk.techniqueID
      LEFT JOIN ${defendTechniqueTacticData} def ON def.techniqueID = defmap.defendTechniqueID
      LEFT JOIN ${attackTechniqueTacticMapData} tac ON tac.techniqueID = atk.techniqueID
      LEFT JOIN ${dbAliases.crvmVulScore} cs ON cs.CpmAssetId = base.CpmAssetId
      LEFT JOIN (
        SELECT
          CpmAssetId,
          ROUND(AVG(CompProbScore),4) AS compromisibilityProbabilityScore,
          ROUND(AVG(MttcDays),4) AS MTTCDays
        FROM ${mttcScore}
        WHERE IsActive = 1
        GROUP BY CpmAssetId
      ) mttc ON mttc.CpmAssetId = base.CpmAssetId
      GROUP BY base.CpmAssetId, base.IpAddress
    `;

    const result = await sequelizeDb.query(query, {
      replacements,
      type: QueryTypes.SELECT
    });

    return res.status(200).json({
      success: "True",
      message: "Associated TTP Listing",
      payload: result,
      payloadCount: result.length,
      netCount: totalCount
    });

  } catch (error) {
    loggerObj.writeLogError(
      "attackDefendCompleteMapping",
      error.message || "",
      error.statusCode || "",
      error.stack || ""
    );
    return res.status(500).json({ error: error.message || "" });
  }
};

