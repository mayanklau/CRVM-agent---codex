const constant = require("../../../config/constant");
const loggerObj = require("../../../core/logger.js");
const sequelize = require("../../../core/mysql-db.js");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../../../config/tableAlias.js");

//=============================================================================================================================================================================================
//Score Calculation
//=============================================================================================================================================================================================
const envScore = require("../../../helper/envScoreCalculation.js");
const vulScoreCal = require("../../../helper/vulScoreCalculation.js");
//=============================================================================================================================================================================================
//DB-Table-Models
//=============================================================================================================================================================================================
const assetMasterMainModel = require("../../models/assetMasterMain.js");
const assetInherentRiskModel = require("../../models/assetInherentRisk.js");
const assetFinanceModel = require("../../models/assetFinance");
const scannerResultDataUpload = require("../../models/scannerResult.js");

//=============================================================================================================================================================================================
//DB-Aliases
//=============================================================================================================================================================================================
const assetInherentRisk = tableAlias.assetInherentRisk
const assetFinance = tableAlias.assetFinance
const assetAdversarialRisk = tableAlias.scannerResult
const assetMaster = tableAlias.assetMasterMain

//===================================================================================================================================================
//Upload-Templates
//===================================================================================================================================================
const uploadTemplates = require("../../../config/uploadTemplates.js");
let vulUploadTemplate = uploadTemplates.vulUploadTemplate;
let assetMasterUploadTemplate = uploadTemplates.assetMasterUploadTemplate;
let assetInherentRiskUploadTemplate = uploadTemplates.assetInherentRiskUploadTemplate;
let assetFinancialUploadTemplate = uploadTemplates.assetFinancialUploadTemplate;


var paginationFunc = async (pageNumber, pageSize) => {
  var limit, offset;
  if (pageNumber == undefined || pageSize == undefined) {
    return {
      limit: Number(20),
      offset: Number(0),
    };
  }
  console.log({
    limit: Number(pageSize),
    offset: Number((pageNumber - 1) * pageSize),
  })
  return {
    limit: Number(pageSize),
    offset: Number((pageNumber - 1) * pageSize),
  };
};
//================================================================================================================================================================================
//Get Schema for Vulnerability , Asset , Finance
//================================================================================================================================================================================
exports.getSchema = async (req, res, next) => {
  let { dataType }= req.params
  let selectedUploadTemplate;
  if(dataType==="asset"){ selectedUploadTemplate = assetInherentRiskUploadTemplate }
  else if(dataType==="finance"){ selectedUploadTemplate = assetFinancialUploadTemplate }
  else if(dataType==="vulnerability"){ selectedUploadTemplate = vulUploadTemplate }
  try {
      return res.status(200).json({
        success: "True",
        message: `Template For ${dataType} is Provided`,
        payload: selectedUploadTemplate,
        payloadCount: 0,
        netCount: 0,
      });
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in the log file
    loggerObj.writeLogError(
      "getSchema",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};
//================================================================================================================================================================================
//Get all data for Vulnerability , Asset , Finance
//================================================================================================================================================================================
exports.getRecords = async (req, res, next) => {
  let { zoneId, pageNumber,pageSize } = req.query;
  let { dataType }= req.params
  let paginationData = await paginationFunc(pageNumber, pageSize);
  let replacements = { zoneId: zoneId, limit: parseInt(paginationData.limit), offset: parseInt(paginationData.offset) };
  let whereCondition = ` am.ZoneId=:zoneId and am.IsActive=1`
  let query=``;
  if(dataType==="asset"){
    query = `SELECT * FROM ${assetInherentRisk} air INNER JOIN ${assetMaster} am WHERE ${whereCondition} LIMIT :limit OFFSET :offset`
  }
  else if(dataType==="finance"){
    query = `SELECT * FROM ${assetFinance} af INNER JOIN ${assetMaster} am WHERE ${whereCondition} LIMIT :limit OFFSET :offset`
  }
  else if(dataType==="vulnerability"){
    query = `SELECT * FROM ${assetAdversarialRisk} aar INNER JOIN ${assetMaster} am WHERE ${whereCondition} LIMIT :limit OFFSET :offset`
  }
  try {
    const result = await sequelize.query(`${query}`, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    if (result.length) {
      return res.status(200).json({
        success: "True",
        message: `Details for ${dataType} is Provided`,
        payload: result,
        payloadCount: result.length,
        netCount: result.length,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Details for ${dataType} is not available`,
        payload: [],
        payloadCount: 0,
        netCount: result.length,
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in the log file
    loggerObj.writeLogError(
      "getRecords",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};
//================================================================================================================================================================================
//Update data for Vulnerability , Asset , Finance
//================================================================================================================================================================================
exports.updateRecords = async (req, res, next) => {
  let { updatedData,zoneId,scannerId,scanRefNumber } = req.body;
  let { dataType }= req.params
  let tableModel =``;
  if(dataType==="asset"){tableModel = assetInherentRiskModel}
  else if(dataType==="finance"){tableModel = assetFinanceModel}
  else if(dataType==="vulnerability"){tableModel = scannerResultDataUpload}
  try {
    for (const key of Object.keys(updatedData)){
      const data = {...updatedData[key]};
      if (data.AcquisitionDate === '0000-00-00') data.AcquisitionDate = null;
      if (data.LicenseExpiryDate === '0000-00-00') data.LicenseExpiryDate = null;
      if (data.WarrantExpiryDate === '0000-00-00') data.WarrantExpiryDate = null;
      await tableModel.update(data,{
        where: {CpmAssetId: key}
      });
      
    }
    if(dataType==="asset"){
      const assetCpmIdList = `(${Object.keys(updatedData).map(s=>`"${s}"`).join(",")})`;
      await envScore.getFinalResult(assetCpmIdList);
      await vulScoreCal.getFinalResult(zoneId,scannerId,scanRefNumber,assetCpmIdList);
    }
    const updatedRecords = await tableModel.findAll({
      where: {CpmAssetId: Object.keys(updatedData)},
    });
    if (updatedRecords.length) {
      return res.status(200).json({
        success: "True",
        message: `Details for ${dataType} are updated`,
        payload: updatedRecords,
        payloadCount: updatedRecords.length,
        netCount: updatedRecords.length,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Details for ${dataType} is not updated`,
        payload: [],
        payloadCount: 0,
        netCount: updatedRecords.length,
      });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in the log file
    loggerObj.writeLogError(
      "updateRecords",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};
