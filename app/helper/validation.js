const _ = require('lodash');
const { QueryTypes } = require('sequelize');
const sequelize = require("../core/mysql-db.js");
const tableAlias = require("../config/tableAlias.js");
//const allowedSeverityValues = ["Critical", "High", "Medium", "Low", "Negligible", "Unknown"]
const allowedScannerValues = ["grype","tenable","qualys"]
const allowedOSTypeValues = ["linux","windows","others"]
const uploadTemplates = require("../config/uploadTemplates.js");
let vulUploadTemplate = uploadTemplates.vulUploadTemplate;
let assetMasterUploadTemplate = uploadTemplates.assetMasterUploadTemplate;
let assetInherentRiskUploadTemplate = uploadTemplates.assetInherentRiskUploadTemplate;
let assetFinancialUploadTemplate = uploadTemplates.assetFinancialUploadTemplate;
let miscTemplate = uploadTemplates.miscTemplate;

//=============================================================================================================================================================================================
//DB-Aliases
//=============================================================================================================================================================================================
//Zone Context
const zoneMaster = tableAlias.zoneMaster
const zoneScanner = tableAlias.zoneScanner
//Scanner Context
const scannerMaster = tableAlias.scannerMaster
const scannerResultStatusMaster = tableAlias.scannerResultStatusMaster
const scannerResult = tableAlias.scannerResult
//Asset Context
const assetMaster = tableAlias.assetMaster

exports.zoneIdValidation = async(req, res, next) => {
    let { zoneId } = req.query
    let errors = [];
    if (_.isEmpty(zoneId)) {
        errors.push({ key: 'ZoneId', message: 'ZoneId is mandatory.' });
    }
    // else if (!Number.isInteger(zoneId)) {
    //     console.log(typeof(zoneId))
    //     errors.push({ key: 'ZoneId', message: `Incorrect ZoneId Provided.` });
    // }
    else {
        let validZoneIDsList = [];
        let validZoneIDs= await sequelize.query(`SELECT zm.Id AS ZoneId FROM ${zoneMaster} zm WHERE zm.IsActive=1`,{ type: QueryTypes.SELECT })
        validZoneIDs.forEach((value, index, array) => {validZoneIDsList.push(value['ZoneId'])})
        if(!validZoneIDsList.includes(Number.parseInt(zoneId))){ errors.push({ key: 'ZoneId', message: `Incorrect ZoneId Value Provided.Valid Severity Values: [${validZoneIDsList}]`}) }
    }
    if (errors.length > 0) {
        res.status(400).json({
            success: "False",
            message: 'Validation error.',
            errors: errors,
        });
    }
    else{
        next();
    }
}

exports.scannerIdValidation = async(req, res, next) => {
    let { zoneId , scannerId } = req.query;
    let replacements = { zoneId: zoneId, scannerId: scannerId };
    let errors = [];
    if (_.isEmpty(scannerId)) {
        errors.push({ key: 'ScannerId', message: 'ScannerId is mandatory.' });
    }
    // else if (!Number.isInteger(zoneId)) {
    //     console.log(typeof(zoneId))
    //     errors.push({ key: 'ZoneId', message: `Incorrect ZoneId Provided.` });
    // }
    else {
        let validScannerIdsList = [];
        let validScannerIds= await sequelize.query(`SELECT sm.Id AS ScannerId FROM ${scannerMaster} sm INNER JOIN ${zoneScanner} zs ON zs.ScannerId = sm.Id WHERE sm.IsActive=1 AND zs.ZoneId= :zoneId`,{ replacements: replacements,type: QueryTypes.SELECT })
        validScannerIds.forEach((value, index, array) => {validScannerIdsList.push(value['ScannerId'])})
        if(!validScannerIdsList.includes(Number.parseInt(scannerId))){ errors.push({ key: 'ScannerId', message: `Incorrect ScannerId Value Provided.Valid ScannerId Values for Given ZoneId ${zoneId} : [${validScannerIdsList}]`}) }
    }
    if (errors.length > 0) {
        res.status(400).json({
            success: "False",
            message: 'Validation error.',
            errors: errors,
        });
    }
    else{
        next();
    }
}
exports.sortValidation = async(req, res, next) => {
    let { sortOrder , sortField } = req.query;
    let allowedSortFields =new Set([...Object.keys(vulUploadTemplate),...Object.keys(assetMasterUploadTemplate),...Object.keys(assetInherentRiskUploadTemplate),...Object.keys(assetFinancialUploadTemplate),...Object.keys(miscTemplate)]);
    let allowedSortOrder = new Set(["ASC", "DESC"]);
    if(!sortOrder || !allowedSortOrder.has(sortOrder)){req.query.sortOrder="ASC"};
    let errors = [];
    if (sortField && !allowedSortFields.has(sortField) ) {
        errors.push({ key: 'sortField', message: 'sortField is wrong.' });
    }
    if (errors.length > 0) {
        res.status(400).json({
            success: "False",
            message: 'Validation error.',
            info: `Allowed SortFields are [${[...allowedSortFields].join(', ')}]`,
            errors: errors,
        });
    }
    else{
        next();
    }
}
exports.editRecordsDataTypeValidation = async(req, res, next) => {
    let { dataType } = req.params
    let errors = [];
    if (_.isEmpty(dataType)) {
        errors.push({ key: 'dataType', message: 'dataType is mandatory.' });
    }
    else {
        let validDataTypeList = ["asset","finance","vulnerability"];
        if(!validDataTypeList.includes(dataType)){ errors.push({ key: 'dataType', message: `Incorrect DataType Value Provided.Valid DataType Values: [${validDataTypeList}]`}) }
    }
    if (errors.length > 0) {
        res.status(400).json({
            success: "False",
            message: 'Validation error.',
            errors: errors,
        });
    }
    else{
        next();
    }
}

exports.hostIPValidation = async (req, res, next) => {
    let { hostip } = req.query
    let errors = [];
    if (_.isEmpty(hostip)) {
        errors.push({ key: 'hostip', message: 'Host Ip is mandatory.' });
    }

    if (hostip != undefined) {
        const hostIPProvided = hostip.split(",")
        hostIPProvided.forEach((value, index, array) => {
            if (_.isEmpty(value)) {
                errors.push({ key: 'Host IP Address', message: 'Host IP Address is mandatory.' });
                return;
            }
            else if (value.split(".").length != 4) {
                errors.push({ key: 'Host IP Address', message: `Incorrect Host IP Address Provided.` });
                return;
            }
        })
    }
    if (errors.length > 0) {
        res.status(400).json({
            success: "False",
            message: 'Validation error.',
            errors: errors,
        });
    }
    else {
        next();
    }
}
/*
exports.checkValidation = (req, res, next) => {
    const errors = [];
    const { zoneId, scannerId } = req.query;

    if (_.isEmpty(zoneId)) {
        errors.push({ key: 'zoneId', message: 'Zone id is mandatory.' });
    }

    if (_.isEmpty(scannerId)) {
        errors.push({ key: 'scannerId', message: 'Scanner id is mandatory.' });
    }

    if (errors.length > 0) {
        res.status(422).json({
            message: 'Validation error.',
            errors: errors,
        });
    } else {
        next();
    }
};
var hostDiscoveryNessus,attackTechniqueData,defendTechniqueTacticData,hostVulnerabilityListGrype,nessusScanningResult,qualysScanningData
function dbAliasesDeclaration(){
    hostDiscoveryNessus          = dbAliases.assetHost.hostDiscoveryNessus
    attackTechniqueData          = dbAliases.vulnerabilityDatastore.attackTechniqueData
    defendTechniqueTacticData    = dbAliases.vulnerabilityDatastore.defendTechniqueTacticData
    hostVulnerabilityListGrype   = dbAliases.assetHost.hostVulnerabilityListGrype
    nessusScanningResult         = dbAliases.assetHost.nessusScanningResult
    qualysScanningData           = dbAliases.assetHost.qualysScanningData
}
//=====================================================================================================================================================================================
//Preloaded Data
//====================================================================================================================================================================================
var scannedHostsIPListGrype = [] ,scannedHostsIPListTenable = [] ,scannedHostsIPListQualys = [] ,allowedSeverityValuesListGrype = [],allowedSeverityValuesListTenable = [],allowedSeverityValuesListQualys = [],attackTechniqueNameList = [] , attackTechniqueIDList = [] , defendTechniqueIDList = [] , defendTechniqueNameList = [] , cveIDsList = []
dataPreloader = async() => {
    dbAliasesDeclaration();
    scannedHostsIPListGrype = [] ,scannedHostsIPListTenable = [] ,scannedHostsIPListQualys = [] ,allowedSeverityValuesListGrype = [],allowedSeverityValuesListTenable = [],allowedSeverityValuesListQualys = [],attackTechniqueNameList = [] , attackTechniqueIDList = [] , defendTechniqueIDList = [] , defendTechniqueNameList = [] , cveIDsList = []
    const scannedHostsIPsGrype= await sequelizeDb.query(`SELECT hd.IpAddress AS HostIP FROM ${hostDiscoveryNessus} hd`,{ type: QueryTypes.SELECT });
    scannedHostsIPsGrype.forEach((value, index, array) => {scannedHostsIPListGrype.push(value['HostIP'])})

    const scannedHostsIPsTenable= await sequelizeDb.query(`SELECT DISTINCT(hd.IpAddress) AS HostIP FROM ${nessusScanningResult} hd`,{ type: QueryTypes.SELECT });
    scannedHostsIPsTenable.forEach((value, index, array) => {scannedHostsIPListTenable.push(value['HostIP'])})

    const scannedHostsIPsQualys= await sequelizeDb.query(`SELECT DISTINCT(hd.IpAddress) AS HostIP FROM ${qualysScanningData} hd`,{ type: QueryTypes.SELECT });
    scannedHostsIPsQualys.forEach((value, index, array) => {scannedHostsIPListQualys.push(value['HostIP'])})

    const severityValuesGrype= await sequelizeDb.query(`SELECT DISTINCT(vl.severity) AS severity FROM ${hostVulnerabilityListGrype} vl`,{ type: QueryTypes.SELECT });
    severityValuesGrype.forEach((value, index, array) => {allowedSeverityValuesListGrype.push(value['severity'])})

    const severityValuesTenable= await sequelizeDb.query(`SELECT DISTINCT(vl.severity) AS severity FROM ${nessusScanningResult} vl`,{ type: QueryTypes.SELECT });
    severityValuesTenable.forEach((value, index, array) => {allowedSeverityValuesListTenable.push(value['severity'])})

    const severityValuesQualys= await sequelizeDb.query(`SELECT DISTINCT(vl.severity) AS severity FROM ${qualysScanningData} vl`,{ type: QueryTypes.SELECT });
    severityValuesQualys.forEach((value, index, array) => {allowedSeverityValuesListQualys.push(value['severity'])})

    const attackTechniqueNames = await sequelizeDb.query(`SELECT tech.techniqueName FROM ${attackTechniqueData} tech`,{ type: QueryTypes.SELECT });
    attackTechniqueNames.forEach((value, index, array) => {attackTechniqueNameList.push(value['techniqueName'])})

    const attackTechniqueIDs = await sequelizeDb.query(`SELECT tech.techniqueID FROM ${attackTechniqueData} tech`,{ type: QueryTypes.SELECT });
    attackTechniqueIDs.forEach((value, index, array) => {attackTechniqueIDList.push(value['techniqueID'])})

    const defendTechniqueIDs = await sequelizeDb.query(`SELECT defttpd.techniqueID FROM ${defendTechniqueTacticData} defttpd`,{ type: QueryTypes.SELECT });
    defendTechniqueIDs.forEach((value, index, array) => {defendTechniqueIDList.push(value['techniqueID'])})

    const defendTechniqueNames = await sequelizeDb.query(`SELECT defttpd.techniqueName FROM ${defendTechniqueTacticData} defttpd`,{ type: QueryTypes.SELECT });
    defendTechniqueNames.forEach((value, index, array) => {defendTechniqueNameList.push(value['techniqueName'])})

    const cveIDs = await sequelizeDb.query(`SELECT DISTINCT(vl.cveID) FROM ${hostVulnerabilityListGrype} vl`,{ type: QueryTypes.SELECT });
    cveIDs.forEach((value, index, array) => {cveIDsList.push(value['cveID'])})
}
dataPreloader()
//========================================================================================================================================================================================
exports.zoneSwitchDataPreloader = async(req,res,next) => {
    dbAliasesDeclaration();
    dataPreloader()
    res.status(200).json({
        success: "True",
        message: 'Zone Switched'
    });
}

exports.hostIPValidation = async(req, res, next) => {
    let { scanner, hostip } = req.query
    let errors = [];
    if(hostip!=undefined){
        const hostIPProvided = hostip.split(",")
        hostIPProvided.forEach((value, index, array) => {
            if (_.isEmpty(value)) {
                errors.push({ key: 'Host IP Address', message: 'Host IP Address is mandatory.' });
                return;
            }
            else if (value.split(".").length != 4) {
                errors.push({ key: 'Host IP Address', message: `Incorrect Host IP Address Provided.` });
                return;
            }
            else if (!((scanner=="grype"&&scannedHostsIPListGrype.includes(value)) || (scanner=="tenable"&&scannedHostsIPListTenable.includes(value)) || (scanner=="qualys"&&scannedHostsIPListQualys.includes(value)))){
                errors.push({ key: 'Host IP Address', message: `Host with Provided IP Address NOT Scanned By ${scanner} Vulnerability Scanner`})
                return;
            }
        })
    }
    if (errors.length > 0) {
        res.status(400).json({
            success: "False",
            message: 'Validation error.',
            errors: errors,
        });
    }
    else{
        next();
    }
}

exports.severityValidation = (req, res, next) => {
    let { scanner, severity } = req.query
    let errors = [];
    if(severity!=undefined){
        const severityProvided = severity.split(",")
        severityProvided.forEach((value, index, array) => {
            if (_.isEmpty(value)) {
                errors.push({ key: 'Severity', message: 'Severity is mandatory.' });
                return;
            }
            else if (!((scanner=="grype"&&allowedSeverityValuesListGrype.includes(value)) || (scanner=="tenable"&&allowedSeverityValuesListTenable.includes(value)) || (scanner=="qualys"&&allowedSeverityValuesListQualys.includes(value)))){
                let allowedSeverityValues;
                if(scanner=="grype"){allowedSeverityValues=allowedSeverityValuesListGrype}
                else if(scanner=="tenable"){allowedSeverityValues=allowedSeverityValuesListTenable}
                else if(scanner="qualys"){allowedSeverityValues=allowedSeverityValuesListQualys}
                errors.push({ key: 'Host IP Address', message: `Incorrect Severity Value Provided.Valid Severity Values: [${allowedSeverityValues}]`})
                return;
            }
        })
    }
    if (errors.length > 0) {
        res.status(400).json({
            success: "False",
            message: 'Validation error.',
            errors: errors,
        });
    }
    else{
        next();
    }
};

exports.topCountValidation = (req, res, next) => {
    const errors = [];
    const {topcount} = req.query

    if (_.isEmpty(topcount)) {
        errors.push({ key: 'Top Count', message: 'Top Count is mandatory.' });
    }
    else if (!Number.isInteger(Number(topcount))) {
        errors.push({ key: 'Top Count', message: `Top Count Value must be INTEGER` });
    }
    if (errors.length > 0) {
        return res.status(400).json({
            success: "False",
            message: "Validation Error",
            error: errors
        })
    } else {
        next();
    }
};

exports.cveIDValidation = (req, res, next) => {
    const errors = [];
    const CVEIDProvided = req.query.cveid;

    if (_.isEmpty(CVEIDProvided)) {
        errors.push({ key: 'CVE ID', message: 'CVE ID is mandatory.' });
    }
    else if (!(CVEIDProvided.toLowerCase().includes("cve") || CVEIDProvided.toLowerCase().includes("ghsa"))) {
        errors.push({ key: 'CVE ID', message: `Incorrect CVE ID Provided` });
    }
    else if(!cveIDsList.includes(CVEIDProvided)){
        errors.push({ key: 'CVE ID', message: `Provided CVE ID not found in scan`});
    }
    if (errors.length > 0) {
        return res.status(400).json({
            success: "False",
            message: "Validation Error",
            error: errors
        })
    } else {
        next();
    }
};

exports.attackTechniqueNameValidation = async(req, res, next) => {
    const errors = [];
    const techniqueNameProvided = req.query.attacktechniquename;

    if (_.isEmpty(techniqueNameProvided)) {
        errors.push({ key: 'ATTACK Technique Name', message: 'ATTACK Technique Name is mandatory.' });
    }
    else if(!attackTechniqueNameList.includes(techniqueNameProvided)){
        errors.push({ key: 'ATTACK Technique Name', message: `Incorrect ATTACK Technique Name Provided`});
    }
    if (errors.length > 0) {
        return res.status(400).json({
            success: "False",
            message: "Validation Error",
            error: errors
        })
    } else {
        next();
    }
};

exports.attackTechniqueIDValidation = async(req, res, next) => {
    const errors = [];
    const attackTechniqueIDProvided = req.query.attacktechniqueid;

    if (_.isEmpty(attackTechniqueIDProvided)) {
        errors.push({ key: 'ATTACK Technique ID', message: 'ATTACK Technique ID is mandatory.' });
    }
    else if(!attackTechniqueIDList.includes(attackTechniqueIDProvided)){
        errors.push({ key: 'ATTACK Technique ID', message: `Incorrect ATTACK Technique ID Provided`});
    }
    if (errors.length > 0) {
        return res.status(400).json({
            success: "False",
            message: "Validation Error",
            error: errors
        })
    } else {
        next();
    }
};

exports.defendTechniqueIDValidation = async(req, res, next) => {
    const errors = [];
    const defendTechniqueIDProvided = req.query.defendtechniqueid;

    if (_.isEmpty(defendTechniqueIDProvided)) {
        errors.push({ key: 'DEFEND Technique ID', message: 'DEFEND Technique ID is mandatory.' });
    }
    else if(!defendTechniqueIDList.includes(defendTechniqueIDProvided)){
        errors.push({ key: 'DEFEND Technique ID', message: `Incorrect DEFEND Technique ID Provided`});
    }
    if (errors.length > 0) {
        return res.status(400).json({
            success: "False",
            message: "Validation Error",
            error: errors
        })
    } else {
        next();
    }
};

exports.defendTechniqueNameValidation = async(req, res, next) => {
    const errors = [];
    const defendTechniqueNameProvided = req.query.defendtechniquename;

    if (_.isEmpty(defendTechniqueNameProvided)) {
        errors.push({ key: 'DEFEND Technique Name', message: 'DEFEND Technique Name is mandatory.' });
    }
    else if(!defendTechniqueNameList.includes(defendTechniqueNameProvided)){
        errors.push({ key: 'DEFEND Technique Name', message: `Incorrect DEFEND Technique Name Provided`});
    }
    if (errors.length > 0) {
        return res.status(400).json({
            success: "False",
            message: "Validation Error",
            error: errors
        })
    } else {
        next();
    }
};

exports.patchNameValidation = async(req, res, next) => {
    const errors = [];
    const patchNameProvided = req.query.patchname

    if (_.isEmpty(patchNameProvided)) {
        errors.push({ key: 'Patch Package Name', message: 'Patch Package Name is mandatory.' });
    }
    if (errors.length > 0) {
        return res.status(400).json({
            success: "False",
            message: "Validation Error",
            error: errors
        })
    } else {
        next();
    }
};

exports.scannerValidation = (req, res, next) => {
    const errors = [];
    //const scannerProvided = (req.query.scanner==undefined?"grype":req.query.scanner.toLowerCase())
    let { scanner }= req.query
    if (_.isEmpty(scanner)) {
        errors.push({ key: 'Scanner', message: 'Scanner Name is mandatory.' });
    }
    else if (!allowedScannerValues.includes(scanner)) {
        errors.push({ key: 'Scanner', message: `Incorrect Scanner Name Value Provided.Valid Scanner Name Values: [${allowedScannerValues}]` });
    }
    if (errors.length > 0) {
        return res.status(400).json({
            success: "False",
            message: "Validation Error",
            error: errors
        })
    } else {
        next();
    }
};

exports.osTypeValidation = (req, res, next) => {
    const errors = [];
    const osTypeProvided = (req.query.ostype==undefined?"linux":req.query.ostype.toLowerCase())
    if (_.isEmpty(osTypeProvided)) {
        errors.push({ key: 'Operating System Type', message: 'Operating System Type is mandatory.' });
    }
    else if (!allowedOSTypeValues.includes(osTypeProvided)) {
        errors.push({ key: 'Operating System Type', message: `Incorrect Operating System Type Value Provided.Valid Operating System Type Values: [${osTypeProvided}]` });
    }
    if (errors.length > 0) {
        return res.status(400).json({
            success: "False",
            message: "Validation Error",
            error: errors
        })
    } else {
        next();
    }
};
*/
