const _ = require('lodash');
const { QueryTypes } = require('sequelize');
const tableAlias = require("../../../config/tableAlias");
const sequelize = require("../../../core/mysql-db.js");

//=============================================================================================================================================================================================
//DB-Aliases
//=============================================================================================================================================================================================

exports.dataTypeValidation = async(req, res, next) => {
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

