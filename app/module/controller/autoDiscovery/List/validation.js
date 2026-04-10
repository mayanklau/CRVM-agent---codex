const _ = require('lodash');
const { QueryTypes } = require('sequelize');
const tableAlias = require("../../../../config/tableAlias");
const sequelize = require("../../../../core/mysql-db.js");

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
