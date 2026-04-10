const _ = require('lodash');
const { QueryTypes } = require('sequelize');
const dbAliases = require("../../../config/tableAlias.js");
const sequelizeDb = require("../../../core/mysql-db.js");
const attackTechniqueData = dbAliases.attackTechniqueDataMitre;
const defendTechniqueTacticData = dbAliases.defendTechniqueTactic;
//Zone Context
const zoneMaster = dbAliases.zoneMaster
const zoneScanner = dbAliases.zoneScanner
//Scanner Context
const scannerMaster = dbAliases.scannerMaster
const scannerResultStatusMaster = dbAliases.scannerResultStatusMaster
const scannerResult = dbAliases.scannerResult
//Asset Context
const assetMaster = dbAliases.assetMaster

exports.checkValidation = (req, res, next) => {
    const errors = [];
    const { zoneId, scannerId, pageNumber, pageSize, hostip ,cveid, vultitle, techniqueNameProvided, defendTechniqueIDProvided, attackTechniqueIDProvided, attackTechniqueNameProvided, defendTechniqueNameProvided} = req.query;

    if (_.isEmpty(zoneId)) {
        errors.push({ key: 'zoneId', message: 'Zone id is mandatory.' });
    }

    if (_.isEmpty(scannerId)) {
        errors.push({ key: 'scannerId', message: 'Scanner id is mandatory.' });
    }
    if(!_.isEmpty(pageNumber)){ req.query.pageNumber = parseInt(pageNumber);}
    if(!_.isEmpty(pageSize)){ req.query.pageSize = parseInt(pageSize);}
    if(!_.isEmpty(hostip)){ req.query.hostip = hostip.toString();}
    if(!_.isEmpty(cveid)){ req.query.cveid = cveid.toString();}
    if(!_.isEmpty(vultitle)){ req.query.vultitle = vultitle.toString();}
    if(!_.isEmpty(techniqueNameProvided)){ req.query.techniqueNameProvided = techniqueNameProvided.toString();}
    if(!_.isEmpty(defendTechniqueIDProvided)){ req.query.defendTechniqueIDProvided = defendTechniqueIDProvided.toString();}
    if(!_.isEmpty(attackTechniqueIDProvided)){ req.query.attackTechniqueIDProvided = attackTechniqueIDProvided.toString();}
    if(!_.isEmpty(attackTechniqueNameProvided)){ req.query.attackTechniqueNameProvided = attackTechniqueNameProvided.toString();}
    if(!_.isEmpty(defendTechniqueNameProvided)){ req.query.defendTechniqueNameProvided = defendTechniqueNameProvided.toString();}
    if (errors.length > 0) {
        res.status(422).json({
            message: 'Validation error.',
            errors: errors,
        });
    } else {
        next();
    }
};

exports.attackTechniqueNameValidation = async (req, res, next) => {
    const errors = [];
    const techniqueNameProvided = req.query.attacktechniquename;
    let attackTechniqueNameList = [];

    const attackTechniqueNames = await sequelizeDb.query(`SELECT tech.techniqueName FROM ${attackTechniqueData} tech`, { type: QueryTypes.SELECT });
    attackTechniqueNames.forEach((value, index, array) => { attackTechniqueNameList.push(value['techniqueName']) })


    if (_.isEmpty(techniqueNameProvided)) {
        errors.push({ key: 'ATTACK Technique Name', message: 'ATTACK Technique Name is mandatory.' });
    }
    else if (!attackTechniqueNameList.includes(techniqueNameProvided)) {
        errors.push({ key: 'ATTACK Technique Name', message: `Incorrect ATTACK Technique Name Provided` });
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

exports.defendTechniqueNameValidation = async (req, res, next) => {
    const errors = [];
    const defendTechniqueNameProvided = req.query.defendtechniquename;
    let defendTechniqueNameList = [];
    const defendTechniqueNames = await sequelizeDb.query(`SELECT defttpd.techniqueName FROM ${defendTechniqueTacticData} defttpd`, { type: QueryTypes.SELECT });
    defendTechniqueNames.forEach((value, index, array) => { defendTechniqueNameList.push(value['techniqueName']) })


    if (_.isEmpty(defendTechniqueNameProvided)) {
        errors.push({ key: 'DEFEND Technique Name', message: 'DEFEND Technique Name is mandatory.' });
    }
    else if (!defendTechniqueNameList.includes(defendTechniqueNameProvided)) {
        errors.push({ key: 'DEFEND Technique Name', message: `Incorrect DEFEND Technique Name Provided` });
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

exports.defendTechniqueIDValidation = async (req, res, next) => {
    const errors = [];
    const defendTechniqueIDProvided = req.query.defendtechniqueid;
    let defendTechniqueIDList = [];
    const defendTechniqueIDs = await sequelizeDb.query(`SELECT defttpd.techniqueID FROM ${defendTechniqueTacticData} defttpd`, { type: QueryTypes.SELECT });
    defendTechniqueIDs.forEach((value, index, array) => { defendTechniqueIDList.push(value['techniqueID']) })


    if (_.isEmpty(defendTechniqueIDProvided)) {
        errors.push({ key: 'DEFEND Technique ID', message: 'DEFEND Technique ID is mandatory.' });
    }
    else if (!defendTechniqueIDList.includes(defendTechniqueIDProvided)) {
        errors.push({ key: 'DEFEND Technique ID', message: `Incorrect DEFEND Technique ID Provided` });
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
exports.attackTechniqueIDValidation = async (req, res, next) => {
    const errors = [];
    const attackTechniqueIDProvided = req.query.attacktechniqueid;
    let attackTechniqueIDList = [];
    const attackTechniqueIDs = await sequelizeDb.query(`SELECT tech.techniqueID FROM ${attackTechniqueData} tech`, { type: QueryTypes.SELECT });
    attackTechniqueIDs.forEach((value, index, array) => { attackTechniqueIDList.push(value['techniqueID']) })


    if (_.isEmpty(attackTechniqueIDProvided)) {
        errors.push({ key: 'ATTACK Technique ID', message: 'ATTACK Technique ID is mandatory.' });
    }
    else if (!attackTechniqueIDList.includes(attackTechniqueIDProvided)) {
        errors.push({ key: 'ATTACK Technique ID', message: `Incorrect ATTACK Technique ID Provided` });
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

exports.zoneIdValidation = async(req, res, next) => {
    let { zoneId } = req.query
    let errors = [];
    if (_.isEmpty(zoneId)) {
        errors.push({ key: 'ZoneId', message: 'ZoneId is mandatory.' });
    }

    else {
        let validZoneIDsList = [];
        let validZoneIDs= await sequelizeDb.query(`SELECT zm.Id AS ZoneId FROM ${zoneMaster} zm WHERE zm.IsActive=1`,{ type: QueryTypes.SELECT })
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
    let replacements = {zoneId: zoneId,scannerId: scannerId};
    let errors = [];
    if (_.isEmpty(scannerId)) {
        errors.push({ key: 'ScannerId', message: 'ScannerId is mandatory.' });
    }
    else {
        let validScannerIdsList = [];
        let validScannerIds= await sequelizeDb.query(`SELECT sm.Id AS ScannerId FROM ${scannerMaster} sm INNER JOIN ${zoneScanner} zs ON zs.ScannerId = sm.Id WHERE sm.IsActive=1 AND zs.ZoneId=:zoneId`,{ replacements: replacements, type: QueryTypes.SELECT })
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