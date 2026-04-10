const dbAliases = require("../../../config/tableAlias.js");
const ciaCalScript = require("../../../helper/ciaScoreCalculation.js");
const sequelizeDb = require("../../../core/mysql-db.js");
const constant = require("../../../config/constant.js");
const loggerObj = require("../../../core/logger.js");
const fileReadCsv = require("../../../helper/file.js");
const fs = require("fs");
const csv = require("csv-parser");
const { v4: uuidv4 } = require("uuid");
const assetMasterModel = require("../../models/assetMaster.js");
const assetModel = require("../../models/asset.js");
const assetSoftwareModel = require("../../models/assetSoftware.js");
const assetDataModel = require("../../models/assetData.js");
const assetDataBaseModel = require("../../models/assetDatabase.js");
const assetApiModel = require("../../models/assetApi.js");
const assetHardwareModel = require("../../models/assetHardware.js");
const zoneScannerModel = require("../../models/zoneScanner");
const cveRecommendation = require("../../models/cveRecommendation.js")
const vdCveCweMappingDataNvdModel = require("../../models/cveDataNvd.js");
const vdCveNvdReferencesModel = require("../../models/vdCveReferences.js");

const { Op } = require("sequelize");
const {
  clearIndexes,
} = require("../../controller/apacheSolr/clearIndexedData.js");
//const assetHardware = require("../../models/asset_hardware.js");
const { QueryTypes } = require("sequelize");
const hrStatusMaster = require("../../models/assetEmployeeStatusMaster.js");
const humanResourceDepartmentModel = require("../../models/assetHumanResourceDepartment.js");
const humanResourceModel = require("../../models/assetHumanResource.js");
const dataClassification = require("../../models/assetDataClassfication.js");
const hardwareTypeModel = require("../../models/assetHardwareType.js");
const licenseType = require("../../models/assetLicenseType.js");
const masterTenableScanner = null;
const masterScanner = null;
const masterQualysScanner = null;
const tempTenableScanner = null;
const { type } = require("os");
const { error } = require("winston");
const { Console } = require("console");
//const { envScore, vulDiscoveryScore, riskScore, vulScore, impactCIAScore } = require("../../controller/score/scoreController.js");
// const { vulDiscoveryScore } = require("../../controller/score/scoreController.js");
// const { riskScore } = require("../../controller/score/scoreController.js");
// const { vulScore } = require("../../controller/score/scoreController.js");
const vulScoreCal = require("../../../helper/vulScoreCalculation.js");
const vulScore = require("../../../helper/vulScoreCal.js");
const riskScore = require("../../../helper/riskScoreCal.js");
const envScore = require("../../../helper/envScoreCalculation.js");
const {
  scoreCalculation,
} = require("../../../helper/impactCiaScoreCalculation.js");
const {
  calculateAssetScore,
} = require("../../../helper/envScoreCalculation.js");
//=============================================================================================================================================================================================
//DB-Aliases
//=============================================================================================================================================================================================
const tableAlias = require("../../../config/tableAlias.js");
const cytwinRiskScore = tableAlias.assetCytwinScore;
const hardwareType = tableAlias.assetHardwareType;
const humanResource = tableAlias.assetHumanResource;
const humanResourceDepartment = tableAlias.assetHumanResourceDepartment;
const vulnerabilityDisoveryScore = tableAlias.vulnerabilityDiscoveryScore;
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
const sequelize = require("../../../core/mysql-db.js");
const departmentModel = require("../../models/department.js");
const siteModel = require("../../models/sites.js");
const zoneModel = require("../../models/zoneMaster.js");
//=====================================================================================================================================================================================
//MODELS
//=====================================================================================================================================================================================
const generateNewScanRefIDModel = require("../../models/generateNewScanRefId.js");
const scannerResultDataUpload = require("../../models/scannerResult.js");
const assetMasterMainModel = require("../../models/assetMasterMain.js");
const assetInherentRiskModel = require("../../models/assetInherentRisk.js");
const assetFinanceModel = require("../../models/assetFinance");
const asset = require("../../models/asset.js");
const assetHumanResource = require("../../models/assetHumanResource.js");
const { isArray } = require("underscore");
const sites = require("../../models/sites.js");
//=============================================================================================================================================================================================
//DB-Aliases
//=============================================================================================================================================================================================
//Zone Context
const zoneMaster = tableAlias.zoneMaster;
const zoneScanner = tableAlias.zoneScanner;
//Scanner Context
const scannerMaster = tableAlias.scannerMaster;
const scannerResultStatusMaster = tableAlias.scannerResultStatusMaster;
const scannerResult = tableAlias.scannerResult;
const generateNewScanRefID = tableAlias.generateNewScanRefId;
//Score Context
const vulnerabilityScore = tableAlias.vulnerabilityScore;
const vulnerabilityDiscoveryScore = tableAlias.vulnerabilityDiscoveryScore;
const assetCytwinScore = tableAlias.assetCytwinScore;
const riskAcceptanceVulnerabilityTitle =
  tableAlias.riskAcceptanceVulnerabilityTitle;
//Asset Context
const assetMaster = tableAlias.assetMaster;
const assetMasterMain = tableAlias.assetMasterMain;
const assetSoftware = tableAlias.assetSoftware;
const hardwareTable = tableAlias.assetHardware;
//Vulnerability Context
const kevDataCisa = tableAlias.kevDataCisa;
const cveDataNvd = tableAlias.cveDataNvd;
const epssDataFirstOrg = tableAlias.epssDataFirstOrg;
const exploitDbData = tableAlias.exploitDbData;
const ransomwareDataCisa = tableAlias.ransomwareDataCisa;
const cweDataMitre = tableAlias.cweDataMitre;
const cveCweMappingDataNvd = tableAlias.CveCweMappingNvd;
const owasptoptenData = tableAlias.owaspTopTen;
const patchDetails = tableAlias.patchDetails;
//===================================================================================================================
//Upload mapping functionality
//===================================================================================================================
const uploadTemplates = require("../../../config/uploadTemplates.js");
let vulUploadTemplate = uploadTemplates.vulUploadTemplate;
let assetMasterUploadTemplate = uploadTemplates.assetMasterUploadTemplate;
let assetInherentRiskUploadTemplate =
  uploadTemplates.assetInherentRiskUploadTemplate;
let assetFinancialUploadTemplate = uploadTemplates.assetFinancialUploadTemplate;
const cpmIdGenerator = require("../../../helper/cpmIdGenerator.js");
const EnvScoreCal = require("../../models/envScoreCal");
//let qualysUploadTemplate = uploadTemplates.qualysUploadTemplate;

function generateUniqueFeedID() {
  // Generate a random 4-digit number between 1000 and 9999
  const feedID = Math.floor(1000 + Math.random() * 9000);
  return feedID;
}

function parseDate(dateString) {
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? null : date;
}

//=========================================================================================================
//Helper Functions
//=========================================================================================================
paginationFunc = async (pageNumber, pageSize) => {
  var limit, offset;
  if (pageNumber == undefined || pageSize == undefined) {
    return {
      limit: Number(20),
      offset: Number(0),
    };
  }
  return {
    limit: Number(pageSize),
    offset: Number((pageNumber - 1) * pageSize),
  };
};
defaultScannerFunc = async (scannerProvided) => {
  return scannerProvided == undefined
    ? constant.defaultScanner.scanner
    : scannerProvided.toLowerCase();
};
async function readCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", () => resolve(results))
      .on("error", (error) => reject(error));
  });
}
//Validation Fn
let validateInput = (data) => {
  return data;
};
//====================================================================================================================
//Upload Dynamic Mapping Functionality
//====================================================================================================================

const csvParser = require('csv-parser');

async function readCsvHeader(filePath) {
  return new Promise((resolve, reject) => {
    const headers = [];
    let isHeaderRead = false;

    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on('headers', (headerList) => {
        if (!isHeaderRead) {
          isHeaderRead = true;
          resolve(headerList.map(h => h.trim()));
        }
      })
      .on('error', (err) => reject(err))
      .on('end', () => {
        if (!isHeaderRead) {
          resolve([]);
        }
      });
  });
}

exports.uploadMatching = async (req, res, next) => {
  try {
    let { uploadType, zoneId } = req.query;
    let selectedUploadTemplate = {
      ...assetMasterUploadTemplate,
      ...assetInherentRiskUploadTemplate,
    };

    if (uploadType === "vulnerability") {
      selectedUploadTemplate = vulUploadTemplate;
    } else if (uploadType === "finance") {
      selectedUploadTemplate = assetFinancialUploadTemplate;
    }

    if (!zoneId) {
      return res.status(400).json({
        message: "error",
        error: "Please provide Zone Id",
      });
    }

    if (req.errorMsg && req.errorMsg !== "") {
      return res.status(400).json({
        message: "error",
        error: req.errorMsg,
      });
    }

    if (
      (uploadType === "finance" &&
        (!req.files || !req.files.file1 || !req.files.file2)) ||
      (uploadType !== "finance" && !req.file)
    ) {
      return res.status(400).json({
        message: "error",
        error: "Please upload file",
      });
    }

    const filePath =
      uploadType === "finance"
        ? [req.files.file1[0].path, req.files.file2[0].path]
        : [req.file.path];

    const fileName =
      uploadType === "finance"
        ? [req.files.file1[0].filename, req.files.file2[0].filename]
        : [req.file.filename];

    let uploadedCSVFields = [];

    if (uploadType === "finance") {
      const file1Headers = await readCsvHeader(filePath[0]);
      const file2Headers = await readCsvHeader(filePath[1]);

      if (!file1Headers.length || !file2Headers.length) {
        return res.status(400).json({ error: "File1 or File2 is empty" });
      }

      uploadedCSVFields = [...file1Headers, ...file2Headers];
    } else {
      uploadedCSVFields = await readCsvHeader(filePath[0]);

      if (!uploadedCSVFields.length) {
        return res.status(400).json({
          message: "error",
          error: "Uploaded file is empty",
        });
      }
    }

    const requiredCSVFields = Object.keys(selectedUploadTemplate);

    const modifiedUploadTemplate = { ...selectedUploadTemplate };
    const absentMandatoryFields = [];
    const matchedFields = [];

    const normalize = (col) => col.toLowerCase().replace(/[^a-z0-9]/g, "");

    for (let key of requiredCSVFields) {
      const fieldConfig = modifiedUploadTemplate[key];

      const sourceCols = Array.isArray(fieldConfig.sourceCSVCol)
        ? fieldConfig.sourceCSVCol
        : [fieldConfig.sourceCSVCol];

      let matchedUploadedCol = null;

      for (let uploadedCol of uploadedCSVFields) {
        const normUploaded = normalize(uploadedCol);

        const isMatch = sourceCols.some(
          (templateCol) => normalize(templateCol) === normUploaded,
        );

        if (isMatch) {
          matchedUploadedCol = uploadedCol;
          break;
        }
      }

      if (matchedUploadedCol) {
        fieldConfig.isAvailable = true;
        fieldConfig.sourceCSVCol = matchedUploadedCol;
        matchedFields.push({ key, matchedAs: matchedUploadedCol });
      } else if (fieldConfig.mandatory) {
        absentMandatoryFields.push(sourceCols);
      } else {
        fieldConfig.sourceCSVCol = "";
      }
    }

    if (absentMandatoryFields.length > 0) {
      return res.status(422).json({
        message: "Missing Mandatory Fields.",
        fields: absentMandatoryFields,
      });
    }

    return res.status(200).json({
      filename: fileName,
      uploadedCSVFields: uploadedCSVFields,
      requiredCSVFields: requiredCSVFields,
      uploadTemplate: modifiedUploadTemplate,
      matchedFields: matchedFields,
      zoneId: zoneId,
    });
  } catch (error) {
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    loggerObj.writeLogError(
      "uploadMatching",
      errorMessage,
      errorStatusCode,
      errorStack,
    );

    return res.status(500).json({ error: errorMessage });
  }
};

//=================================================================================================================
//Asset Data Upload Functionality
//=================================================================================================================
exports.addAssetScanData = async (req, res, next) => {
  let { zoneId } = req.body;
  zoneId = parseInt(zoneId);
  try {
    //if (req.errorMsg && req.errorMsg !== "") { return res.status(400).json({ "message": "error", "error": req.errorMsg }); }
    if (!req.body.filename) {
      return res
        .status(400)
        .json({ message: "error", error: "Please upload file." });
    }
    if (!req.body.uploadTemplate) {
      return res
        .status(400)
        .json({ message: "error", error: "Please provide upload mapping" });
    }
    if (!zoneId) {
      return res
        .status(400)
        .json({ message: "error", error: "Please provide Zone Id" });
    }
    let fileName = req.body.filename[0];
    let filePath = process.env.DEFAULT_ASSET_UPLOAD_DIR + fileName;
    let assetData = await readCSV(filePath);
    const modifiedUploadTemplate = req.body.uploadTemplate;
    let transaction = await sequelize.transaction();
    let currentDate = new Date();

    let bulkUploadDataAssetMaster = [];
    let bulkUploadDataInherentRisk = assetData.map((row) => {
      let rowDictInherentRisk = {},
        rowDictAssetMaster = {};
      for (const key of Object.keys(modifiedUploadTemplate)) {
        if (key in uploadTemplates.assetMasterUploadTemplate) {
          rowDictAssetMaster[key] =
            row[modifiedUploadTemplate[key].sourceCSVCol] == ""
              ? null
              : row[modifiedUploadTemplate[key].sourceCSVCol];
        } else {
          const sourceCol = modifiedUploadTemplate[key].sourceCSVCol[0];
          const csvValue = row[sourceCol];

          rowDictInherentRisk[key] =
            csvValue === undefined || csvValue === ""
              ? modifiedUploadTemplate[key].defaultVal
              : csvValue;
        }
      }
      const baseCpmAssetId = cpmIdGenerator.generateCpmAssetId(rowDictAssetMaster);
      const zoneSuffix = String(zoneId).padStart(2, "0");
      const finalCpmAssetId = `${baseCpmAssetId}${zoneSuffix}`;

      rowDictAssetMaster["CpmAssetId"] =
      rowDictInherentRisk["CpmAssetId"] =
        finalCpmAssetId;
      rowDictAssetMaster["ZoneId"] = zoneId;
      bulkUploadDataAssetMaster.push(rowDictAssetMaster);
      return rowDictInherentRisk;
    });
    //let sanitizedData = bulkUploadData.flat().map(data => validateInput(data));
    //console.log(bulkUploadDataInherentRisk);
    //console.log(bulkUploadDataAssetMaster);
    try {
      await assetMasterMainModel.bulkCreate(bulkUploadDataAssetMaster, {
        transaction,
      });
      await assetInherentRiskModel.bulkCreate(bulkUploadDataInherentRisk, {
        transaction,
      });
      await transaction.commit();
      await envScore.getFinalResult(zoneId);
      fs.unlinkSync(filePath);

      // Send response with status and filename
      res.status(200).json({
        status: "The File has been Uploaded Successfully",
        filename: fileName,
        zoneId: zoneId,
      });
    } catch (error) {
      console.log(error);
      await transaction.rollback();
      throw error;
    }
    //res.status(200).json({result: "success"})
  } catch (error) {
    //console.log("error is:" + error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "addAssetScanData",
      errorMessage,
      errorStatusCode,
      errorStack,
    );
    return res.status(500).json({ error: errorMessage });
  }
};
//=================================================================================================================
//Asset Finance Data Upload Functionality
//=================================================================================================================
exports.addAssetFinanceData = async (req, res, next) => {
  try {
    //if (req.errorMsg && req.errorMsg !== "") { return res.status(400).json({ "message": "error", "error": req.errorMsg }); }
    if (!req.body.filename) {
      return res
        .status(400)
        .json({ message: "error", error: "Please upload file." });
    }
    if (!req.body.uploadTemplate) {
      return res
        .status(400)
        .json({ message: "error", error: "Please provide upload mapping" });
    }
    let fileNames = req.body.filename;
    let file1Path = process.env.DEFAULT_ASSET_UPLOAD_DIR + fileNames[0];
    let file2Path = process.env.DEFAULT_ASSET_UPLOAD_DIR + fileNames[1];
    let file1Data = await readCSV(file1Path);
    let file2Data = await readCSV(file2Path);
    if (!file1Data.length || !file2Data.length) {
      return res.status(400).json({ error: "File1 or File2 is empty" });
    }
    const processedfile2Data = {};
    for (const [key, val] of Object.entries(file2Data[0])) {
      const num = parseFloat(val);
      processedfile2Data[key] = !isNaN(num) ? num / file1Data.length : val;
    }
    let data = file1Data.map((row, index) => ({
      ...row,
      ...processedfile2Data,
    }));
    const modifiedUploadTemplate = req.body.uploadTemplate;
    let transaction = await sequelize.transaction();
    let currentDate = new Date();

    let bulkUploadData = data.map((row) => {
      let rowDict = {},
        rowDictAssetMaster = {};
      for (const key of Object.keys(modifiedUploadTemplate)) {
        if (key in uploadTemplates.assetMasterUploadTemplate) {
          rowDictAssetMaster[key] =
            row[modifiedUploadTemplate[key].sourceCSVCol] == ""
              ? null
              : row[modifiedUploadTemplate[key].sourceCSVCol];
        } else {
          rowDict[key] =
            row[modifiedUploadTemplate[key].sourceCSVCol] == ""
              ? null
              : row[modifiedUploadTemplate[key].sourceCSVCol];
        }
      }
      rowDict["CpmAssetId"] =
        cpmIdGenerator.generateCpmAssetId(rowDictAssetMaster);
      return rowDict;
    });
    //let sanitizedData = bulkUploadData.flat().map(data => validateInput(data));
    //console.log(bulkUploadDataInherentRisk);
    //console.log(bulkUploadDataAssetMaster);
    try {
      await assetFinanceModel.bulkCreate(bulkUploadData, {
        transaction,
        ignoreDuplicates: true,
      });
      await transaction.commit();
      fs.unlinkSync(file1Path);
      fs.unlinkSync(file2Path);
      // Send response with status and filename
      res.status(200).json({
        Status: "The File has been Uploaded Successfully",
        filename: fileNames,
      });
    } catch (error) {
      console.log(error);
      await transaction.rollback();
      throw error;
    }
    //res.status(200).json({result: "success"})
  } catch (error) {
    //console.log("error is:" + error);
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "addAssetScanData",
      errorMessage,
      errorStatusCode,
      errorStack,
    );
    return res.status(500).json({ error: errorMessage });
  }
};

//===================================================================================================================
//Upload Scanner report
//===================================================================================================================
function chunkArray(array, size) {
  let result = [];
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size));
  }
  return result;
}


exports.addScanData = async (req, res, next) => {
  let { scannerId, assetUploadType, zoneId } = req.query;
  scannerId = parseInt(scannerId);
  let replacements = { scannerId: scannerId };
  try {
    //if (req.errorMsg && req.errorMsg !== "") { return res.status(400).json({ "message": "error", "error": req.errorMsg }); }
    if (!req.body.filename) {
      return res
        .status(400)
        .json({ message: "error", error: "Please upload file." });
    }
    if (!req.body.uploadTemplate) {
      return res
        .status(400)
        .json({ message: "error", error: "Please provide upload mapping" });
    }
    if (!req.body.zoneId) {
      return res
        .status(400)
        .json({ message: "error", error: "Please provide Zone Id" });
    }
    const getZoneAwareCpmId = (baseInput) => {
          const baseId = cpmIdGenerator.generateCpmAssetId(baseInput);
          const zoneSuffix = String(zoneId).padStart(2, "0");
          return `${baseId}${zoneSuffix}`;
    };

      //-----Checking if scanner is already mapped to zone or not-----//
    const existingScanner = await zoneScannerModel.findOne({
      where: { scannerId, zoneId, IsActive: 1 },
    });

    if (existingScanner) {
      await zoneScannerModel.update(
        { UpdatedDate: new Date() },
        { where: { ScannerId: scannerId, ZoneId: zoneId, IsActive: 1 } },
      );
    } else {
      await zoneScannerModel.create({
        ScannerId: scannerId,
        ZoneId: zoneId,
        IsActive: 1,
        CreatedDate: new Date(),
        UpdatedDate: new Date(),
      });
    }

    let fileName = req.body.filename;

    let filePath = process.env.DEFAULT_SCANNER_UPLOAD_DIR + fileName[0];
    let scanRefNumber;
    //let StatusId = 1;
    let StatusId = 2;
    // Read and parse the CSV file
    let scannerResultData = await fileReadCsv.ReadCsv(filePath);
    const modifiedUploadTemplate = req.body.uploadTemplate;
    let transaction = await sequelize.transaction();
    let currentDate = new Date();
    let ipAddressListSeg = { static: [], dynamic: [], misc: [] };
    let ipAddressList = [];
    let cpmIdList = [];
    for (const item of scannerResultData) {
      if (
        item[modifiedUploadTemplate["IpAddress"].sourceCSVCol].includes(", ")
      ) {
        const hostList =
          item[modifiedUploadTemplate["IpAddress"].sourceCSVCol].split(", ");
        for (let host of hostList) {
          if (!host) continue;
          const getZoneAwareCpmId = (baseInput) => {
          const baseId = cpmIdGenerator.generateCpmAssetId(baseInput);
          const zoneSuffix = String(zoneId).padStart(2, "0");
          return `${baseId}${zoneSuffix}`;
        };
          //if (!ipAddressList.includes(quotedhost)){ipAddressList.push(quotedhost);}
          //if(!ipAddressListSeg["static"].includes(host)) {ipAddressListSeg["static"].push(host);}
        }
        continue;
      }
      const host = item[modifiedUploadTemplate["IpAddress"].sourceCSVCol];
      if (!host) continue;
      //let quotedhost = `"${host}"`;
      let quotedcpmid = `"${getZoneAwareCpmId({ IpAddress: host })}"`;

          if (!cpmIdList.includes(quotedcpmid)) {
            cpmIdList.push(quotedcpmid);
          }
    }
    try {
      let newScanRefIdDetails = {
        ScannerId: scannerId,
        //ZoneId: zoneId,
        ZoneId: req.body.zoneId,
        Description: "New Scan for testing",
        EmailId: req.user.EmailId,
        CreatedDate: currentDate,
        UpdatedDate: currentDate,
      };
      const Obj = await generateNewScanRefIDModel.create(newScanRefIdDetails);
      if (Obj) {
        scanRefNumber = Obj.dataValues.Id;
      }
      let bulkUploadData;
      if (scannerId === 1 || scannerId === 2) {
        bulkUploadData = scannerResultData
          .filter(
            (row) =>
              row[modifiedUploadTemplate["IpAddress"].sourceCSVCol] != "" &&
              row[modifiedUploadTemplate["Name"].sourceCSVCol] != ""
          )
          .map((row) => {
            let rowDict = {
              ScannerId: scannerId,
              CpmAssetId: getZoneAwareCpmId({
                IpAddress: row[modifiedUploadTemplate["IpAddress"].sourceCSVCol],
              }),
              ScanRefNumber: scanRefNumber,
              Filename: fileName,
              StatusId: StatusId,
              IsActive: 1,
            };
            for (const key of Object.keys(modifiedUploadTemplate)) {
              rowDict[key] =
                row[modifiedUploadTemplate[key].sourceCSVCol] == ""
                  ? null
                  : row[modifiedUploadTemplate[key].sourceCSVCol];
            }
            return rowDict;
          });
      }

      //QUALYS DATA UPLOAD
      else if (scannerId === 3) {
        console.log(" Processing QUALYS data upload...");

        bulkUploadData = scannerResultData
          .filter(
            (row) =>
              row[modifiedUploadTemplate["IpAddress"].sourceCSVCol] !== "" &&
              row[modifiedUploadTemplate["Name"].sourceCSVCol] !== "" &&
              !row[modifiedUploadTemplate["IpAddress"].sourceCSVCol].includes(
                ","
              )
          )
          .map((row, idx) => {
            if (idx % 500 === 0)
              console.log(`Processing row ${idx}/${scannerResultData.length}`);

            try {
              // --- Severity normalization ---
              const validNumericSeverity = ["1", "2", "3", "4", "5", ""];
              const severityField =
                modifiedUploadTemplate["Severity"].sourceCSVCol;
              const severityVal = String(row[severityField] || "").trim();

              if (validNumericSeverity.includes(severityVal)) {
                if (severityVal === "5") row[severityField] = "Critical";
                else if (severityVal === "4") row[severityField] = "High";
                else if (severityVal === "3") row[severityField] = "Medium";
                else if (severityVal === "2") row[severityField] = "Low";
                else row[severityField] = "None";
              }

              // --- Safe CVE split ---
              const rawCve = row[modifiedUploadTemplate["CveId"].sourceCSVCol];
              const cveList =
                typeof rawCve === "string" && rawCve.trim() !== ""
                  ? rawCve.split(/[,;\s]+/).filter((x) => x.startsWith("CVE-"))
                  : [];

              // --- Base row dict ---
              let rowDict = {
                ScannerId: scannerId,
                CpmAssetId: getZoneAwareCpmId({
                IpAddress: row[modifiedUploadTemplate["IpAddress"].sourceCSVCol],
              }),
                ScanRefNumber: scanRefNumber,
                Filename: fileName,
                StatusId: 2,
                IsActive: 1,
              };

              // --- Fill mapped fields ---
              for (const key of Object.keys(modifiedUploadTemplate)) {
                rowDict[key] =
                  row[modifiedUploadTemplate[key].sourceCSVCol] === ""
                    ? null
                    : row[modifiedUploadTemplate[key].sourceCSVCol];

                // Cvss parsing
                if (key === "CvssV2BaseScore") {
                  const val =
                    row[modifiedUploadTemplate["CvssV2BaseScore"].sourceCSVCol];
                  rowDict[key] =
                    val === "" || !val ? 0.0 : parseFloat(val.split(" ")[0]);
                }
                if (key === "CvssV2AttackVector") {
                  const val =
                    row[modifiedUploadTemplate["CvssV2BaseScore"].sourceCSVCol];
                  rowDict[key] = val === "" || !val ? "" : val.split(" ")[1];
                }
                if (key === "CvssV3BaseScore") {
                  const val =
                    row[modifiedUploadTemplate["CvssV3BaseScore"].sourceCSVCol];
                  rowDict[key] =
                    val === "" || !val ? 0.0 : parseFloat(val.split(" ")[0]);
                }
                if (key === "CvssV3AttackVector") {
                  const val =
                    row[modifiedUploadTemplate["CvssV3BaseScore"].sourceCSVCol];
                  rowDict[key] = val === "" || !val ? "" : val.split(" ")[1];
                }

                // Boolean fields
                if (key === "ExploitAvailable" || key === "ZeroDay") {
                  rowDict[key] =
                    row[modifiedUploadTemplate[key].sourceCSVCol] === "Yes"
                      ? 1
                      : 0;
                }
              }

              // --- Handle missing CVE with High/Critical severity ---
              const severityValue = (row[severityField] || "").toLowerCase();
              const allowNoCve =
                (severityValue === "high" || severityValue === "critical") &&
                cveList.length === 0;

              if (cveList.length > 0) {
                return cveList.map((cveId) => ({
                  ...rowDict,
                  CveId: cveId,
                  CpmAssetId: getZoneAwareCpmId({
                IpAddress: row[modifiedUploadTemplate["IpAddress"].sourceCSVCol],
              }),
                }));
              } else if (allowNoCve) {
                // keep entry even if no CVE
                return [rowDict];
              } else {
                return [];
              }
            } catch (err) {
              console.error("Row parse failed:", err);
              return [];
            }
          })
          .flat();
      }

      if (!Array.isArray(bulkUploadData) || bulkUploadData.length === 0) {
        throw new Error("No valid scan data found to upload.");
      }

      const sanitizedData = bulkUploadData.map((data) => validateInput(data));

      const batches = chunkArray(sanitizedData, 10000);

      for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      console.log(`Uploading batch ${i + 1}/${batches.length} (${batch.length} records)`);

      const batchTx = await sequelize.transaction();

      try {
        await scannerResultDataUpload.bulkCreate(batch, {
          ignoreDuplicates: true,
          transaction: batchTx
        });
        await batchTx.commit();
      } catch (err) {
        await batchTx.rollback();
        console.error(`Batch ${i + 1} failed`, err);
        throw err;
      }
    }

      await transaction.commit();

      await vulScoreCal.getFinalResult(
        req.body.zoneId,
        scannerId,
        scanRefNumber
      );

      fs.unlinkSync(filePath);

      // Send response with status and filename
      res.status(200).json({
        Status: "The File has been Uploaded Successfully",
        filename: fileName,
        //"zoneID": Array.from(zoneScanRefMap.keys()),
        zoneID: req.body.zoneId,
        scannerID: scannerId,
        //"scannerResultDataReferenceID": Array.from(zoneScanRefMap.values())
      });
    } catch (error) {
      console.log(error);
      if (transaction) await transaction.rollback();
      throw error;
    }
  } catch (error) {
    const errorMessage = error.message || "";
    const errorStatusCode = error.statusCode || "";
    const errorStack = error.stack || "";

    loggerObj.writeLogError(
      "addScanData",
      errorMessage,
      errorStatusCode,
      errorStack
    );
    return res.status(500).json({ error: errorMessage });
  }
};


function createBaseRowDict(scannerId, host, scanRefNumber, fileName, StatusId) {
  return {
    ScannerId: scannerId,
    CpmAssetId: cpmIdGenerator.generateCpmAssetId({ IpAddress: host }),
    ScanRefNumber: scanRefNumber,
    Filename: fileName,
    StatusId: StatusId,
    IsActive: 1,
  };
}

function populateRowData(rowDict, row, modifiedUploadTemplate) {
  for (const key of Object.keys(modifiedUploadTemplate)) {
    rowDict[key] =
      row[modifiedUploadTemplate[key].sourceCSVCol] == ""
        ? null
        : row[modifiedUploadTemplate[key].sourceCSVCol];
  }
}

async function* streamCSV(filePath) {
  const stream = fs.createReadStream(filePath).pipe(csv());
  for await (const row of stream) {
    yield row;
  }
}

function createBaseRowDict(scannerId, host, scanRefNumber, fileName, StatusId) {
  return {
    ScannerId: scannerId,
    //AssetFkId: IpZoneAssetFkIdMap.get(host)[0],
    //ScanRefNumber: zoneScanRefMap.get(IpZoneAssetFkIdMap.get(host)[1]),
    CpmAssetId: cpmIdGenerator.generateCpmAssetId({ IpAddress: host }),
    ScanRefNumber: scanRefNumber,
    Filename: fileName,
    StatusId: StatusId,
    IsActive: 1,
  };
}

function populateRowData(rowDict, row, modifiedUploadTemplate) {
  for (const key of Object.keys(modifiedUploadTemplate)) {
    rowDict[key] =
      row[modifiedUploadTemplate[key].sourceCSVCol] == ""
        ? null
        : row[modifiedUploadTemplate[key].sourceCSVCol];
  }
}

async function* streamCSV(filePath) {
  const stream = fs.createReadStream(filePath).pipe(csv());
  for await (const row of stream) {
    yield row;
  }
}

//===================================================================================================================
//Upload Asset Details
//===================================================================================================================

const getEmailId = (row) => {
  const emailFields = ["email", "EmailId", "emailid", "email_id"];
  for (let field of emailFields) {
    if (row[field]) {
      return row[field];
    }
  }
  return null;
};

const validateRow = (row) => {
  const errors = [];

  // if (!row.AssetId) errors.push('AssetId is required');
  // if (!row.IpAddress) errors.push('IpAddress or hostIp is required');
  // if (!getEmailId(row)) errors.push('EmailId is required')
  return errors.length > 0 ? errors : null;
};

const getEmploymentStatusMap = async () => {
  const employmentStatuses = await hrStatusMaster.findAll({
    attributes: ["Id", "Name"],
  });

  // Create a map with the name as the key and the id as the value
  const employmentStatusMap = {};
  employmentStatuses.forEach((status) => {
    employmentStatusMap[status.Name.toLowerCase()] = status.Id;
  });

  return employmentStatusMap;
};
const getHrDepartmentMap = async () => {
  const departmentName = await departmentModel.findAll({
    attributes: ["Id", "Name"],
  });

  // Create a map with the name as the key and the id as the value
  const departmentNameMap = {};
  departmentName.forEach((status) => {
    departmentNameMap[status.Name.toLowerCase()] = status.Id;
  });

  return departmentNameMap;
};

const getZoneMap = async () => {
  const zoneName = await zoneModel.findAll({
    attributes: ["Id", "ZoneName"],
    where: {
      ZoneName: {
        [Op.ne]: null,
      },
    },
  });

  const zoneNameMap = {};
  zoneName.forEach((status) => {
    if (status.ZoneName.trim() !== "") {
      zoneNameMap[status.ZoneName.toLowerCase()] = status.Id;
    }
  });

  return zoneNameMap;
};

const getHrSiteMap = async () => {
  const siteName = await siteModel.findAll({
    attributes: ["Id", "Name"],
  });

  const SiteNameMap = {};
  siteName.forEach((status) => {
    SiteNameMap[status.Name.toLowerCase()] = status.Id;
  });

  return SiteNameMap;
};
const getOwnerMap = async () => {
  const OwnerEmail = await humanResourceModel.findAll({
    attributes: ["Id", "EmailId"],
  });

  const OwnerEmailMap = {};

  OwnerEmail.forEach((status) => {
    const email = status.EmailId;
    if (typeof email === "string" && email.trim() !== "") {
      OwnerEmailMap[email.toLowerCase()] = status.Id;
    } else {
      console.warn("Skipping invalid EmailId:", email, "for Id:", status.Id);
    }
  });

  return OwnerEmailMap;
};

const getDataClassificationMap = async () => {
  const ClassificationName = await dataClassification.findAll({
    attributes: ["Id", "Name"],
  });

  // Create a map with the name as the key and the id as the value
  const ClassificationNameMap = {};
  ClassificationName.forEach((status) => {
    ClassificationNameMap[status.Name.toLowerCase()] = status.Id;
  });

  return ClassificationNameMap;
};

const getHardwareTypeMap = async () => {
  const HardwareTypeName = await hardwareTypeModel.findAll({
    attributes: ["Id", "Name"],
    where: {
      Name: {
        [Op.ne]: null,
      },
    },
  });

  const HardwareTypeMap = {};
  HardwareTypeName.forEach((status) => {
    if (status.Name.trim() !== "") {
      HardwareTypeMap[status.Name.toLowerCase()] = status.Id;
    }
  });

  return HardwareTypeMap;
};

const getLicenseTypeMap = async () => {
  const LicenseTypeName = await licenseType.findAll({
    attributes: ["Id", "Name"],
  });

  // Create a map with the name as the key and the id as the value
  const LicenseTypeMap = {};
  LicenseTypeName.forEach((status) => {
    LicenseTypeMap[status.Name.toLowerCase()] = status.Id;
  });

  return LicenseTypeMap;
};

const getAssetFkIdMap = async () => {
  const getAssetFkId = await assetMasterModel.findAll({
    attributes: ["Id", "AssetId"],
  });

  const assetFkIdMap = {};
  getAssetFkId.forEach((status) => {
    assetFkIdMap[status.AssetId.toLowerCase()] = status.Id;
  });

  return assetFkIdMap;
};

exports.addHumanResourceData = async (req, res, next) => {
  try {
    if (req.errorMsg && req.errorMsg !== "") {
      return res.status(400).json({ message: "error", error: req.errorMsg });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ message: "error", error: "Please upload file" });
    }

    const fileName = req.file.filename;
    const filePath = req.file.path;
    const csvData = await readCSV(filePath);
    const currentDate = new Date();

    const employmentStatusMap = await getEmploymentStatusMap();
    const departmentNameMap = await getHrDepartmentMap();
    const siteNameMap = await getHrSiteMap();

    const masterTransaction = await sequelize.transaction();

    try {
      const uniqueDepartments = [
        ...new Set(
          csvData.map((row) => row.department_name?.trim()).filter(Boolean),
        ),
      ];

      const existingDepartments = await departmentModel.findAll({
        where: { Name: uniqueDepartments },
        attributes: ["Name"],
        transaction: masterTransaction,
      });

      const existingDepartmentNames = existingDepartments.map(
        (dep) => dep.Name,
      );
      const newDepartments = uniqueDepartments.filter(
        (name) => !existingDepartmentNames.includes(name),
      );

      if (newDepartments.length > 0) {
        const deptRecords = newDepartments.map((Name) => ({ Name }));
        await departmentModel.bulkCreate(deptRecords, {
          transaction: masterTransaction,
        });
      }

      const uniqueSites = [
        ...new Set(
          csvData
            .map((row) => row.department_site_name?.trim())
            .filter(Boolean),
        ),
      ];

      const existingSites = await sites.findAll({
        where: { Name: uniqueSites },
        attributes: ["Name"],
        transaction: masterTransaction,
      });

      const existingSiteNames = existingSites.map((site) => site.Name);
      const newSites = uniqueSites.filter(
        (name) => !existingSiteNames.includes(name),
      );

      if (newSites.length > 0) {
        const siteRecords = newSites.map((Name) => ({ Name }));
        await sites.bulkCreate(siteRecords, { transaction: masterTransaction });
      }

      const assetHumanResource = csvData.map((row) => {
        const errors = validateRow(row);
        if (errors) {
          throw new Error(`Row validation failed: ${errors.join(", ")}`);
        }

        const departmentName = row.department_name?.toLowerCase();
        const siteName = row.site_name?.toLowerCase();
        const siteId = siteNameMap[siteName] || null;
        const DepartmentId = departmentNameMap[departmentName] || null;

        return validateInput({
          EmployeeId: row.employee_id || null,
          FirstName: row.first_name || null,
          LastName: row.last_name || null,
          EmailId: getEmailId(row) || null,
          DepartmentId,
          SiteId: siteId,
          JobTitle: row.jobtitle || null,
          DomainName: row.domain_name || null,
          IsTechnician:
            row.is_technician?.toString().toLowerCase() === "true" ? 1 : 0,
          IsVipUser:
            row.is_vipuser?.toString().toLowerCase() === "true" ? 1 : 0,
          CreatedDate: currentDate,
          UpdatedDate: currentDate,
          IsActive:
            row.org_user_status?.toString().toUpperCase() === "ACTIVE" ? 1 : 0,
        });
      });

      if (assetHumanResource.length > 0) {
        await humanResourceModel.bulkCreate(assetHumanResource, {
          transaction: masterTransaction,
        });
      }

      await masterTransaction.commit();
      fs.unlinkSync(filePath);

      res.status(200).json({
        Status: "The File has been Uploaded Successfully",
        filename: fileName,
      });
    } catch (error) {
      await masterTransaction.rollback();

      if (
        error.name === "SequelizeValidationError" ||
        error.name === "SequelizeUniqueConstraintError"
      ) {
        return res.status(400).json({
          error: "Validation failed",
          details: error.errors?.map((err) => ({
            field: err.path,
            message: err.message,
          })),
        });
      }

      console.error(
        JSON.stringify(error, Object.getOwnPropertyNames(error), 2),
      );
      return res.status(500).json({
        error: "Unknown server error",
        message: error.message || "Something went wrong",
      });
    }
  } catch (error) {
    loggerObj.writeLogError(
      "addHumanResourceData",
      error.message || "",
      error.statusCode || "",
      error.stack || "",
    );
    return res.status(500).json({ error: error.message });
  }
};

const generateUniqueAssetId = async (zoneId) => {
  let assetId;
  let existingAsset;

  do {
    assetId = uuidv4().substr(0, 8);
    existingAsset = await assetMasterModel.findOne({
      where: {
        AssetId: { [Op.eq]: assetId },
        ZoneId: { [Op.eq]: zoneId },
      },
    });
  } while (existingAsset);

  return assetId;
};



//===================================================================================================================
//Preview Uploaded Scanner report
//===================================================================================================================
exports.previewUploadedRecords = async (req, res, next) => {
  let { zoneId, scannerId, filename, pageNumber, pageSize, dataType } =
    req.query;
  let paginationData = await paginationFunc(pageNumber, pageSize);
  let whereCondition = `WHERE filename= :filename`;
  let replacements = {
    filename: filename.toString(),
    limit: parseInt(paginationData.limit),
    offset: parseInt(paginationData.offset),
  };
  let uploadedDataTableName;
  try {
    if (dataType == "asset") {
      //ASSET DETAILS FOR THAT ZONE
    } else if (dataType == "scanner") {
      uploadedDataTableName = scannerResult;
    }
    // Data query
    let dataQuery = `SELECT COUNT(1) over() totalCount,dataTable.* FROM ${uploadedDataTableName} dataTable ${whereCondition} LIMIT :limit OFFSET :offset`;
    result = await sequelize.query(dataQuery, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });
    if (result.length) {
      return res.status(200).json({
        success: "True",
        message: "Listing of all uploaded data is Provided",
        payload: result,
        payloadCount: result.length,
        netCount: result[0]["totalCount"],
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: "Total Vulnerability List Not Found",
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    //console.log("Error in previewUploadedRecords:", error);
    let errorMessage = error.message || "";
    let errorStatusCode = error.statusCode || "";
    let errorStack = error.stack || "";

    // Write error in log file
    loggerObj.writeLogError(
      "previewUploadedRecords",
      errorMessage,
      errorStatusCode,
      errorStack,
    );

    return res.status(500).json({ error: errorMessage });
  }
};


exports.uploadVulnerabilityCsvData = async (req, res, next) => {
  try {
    if (req.errorMsg && req.errorMsg !== "") {
      return res.status(400).json({ message: "error", error: req.errorMsg });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "error",
        error: "Please upload a CSV file",
      });
    }

    const fileName = req.file.filename;
    const filePath = req.file.path;
    const csvData = await readCSV(filePath);
    const currentDate = new Date();

    const requiredColumns = [
      "CveId", "Description", "Severity", "Owasp", "Recommendation", "NvdUrl", "ReferenceUrl"
    ];

    const csvHeaders = Object.keys(csvData[0] || {});
    const missingColumns = requiredColumns.filter(col => !csvHeaders.includes(col));

    if (missingColumns.length > 0) {
      return res.status(400).json({ error: `Missing columns in CSV: ${missingColumns.join(", ")}` });
    }

    const formattedData = csvData.map(row => ({
      CveId: row.CveId?.trim() || null,
      Description: row.Description?.trim() || null,
      Severity: row.Severity?.trim() || null,
      Owasp: row.Owasp?.trim() || null,
      Recommendation: row.Recommendation?.trim() || null,
      NvdUrl: row.NvdUrl?.trim() || null,
      ReferenceUrl: row.ReferenceUrl?.trim() || null,
      CreatedDate: currentDate,
      UpdatedDate: currentDate,
    }));

    const chunkArray = (array, size) => {
      const result = [];
      for (let i = 0; i < array.length; i += size) {
        result.push(array.slice(i, i + size));
      }
      return result;
    };

    const batchSize = 10000;
    const batches = chunkArray(formattedData, batchSize);

    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      console.log(`Uploading batch ${i + 1}/${batches.length} (${batch.length} records)`);

      const batchTx = await sequelize.transaction();

      try {
        await cveRecommendation.bulkCreate(batch, {
          transaction: batchTx,
          updateOnDuplicate: [
            "CveId",
            "Description",
            "Severity",
            "Owasp",
            "Recommendation",
            "NvdUrl",
            "ReferenceUrl",
            "UpdatedDate"
          ],
        });

        await batchTx.commit();
      } catch (error) {
        await batchTx.rollback();
        console.error(`Error uploading batch ${i + 1}:`, error);
        return res.status(500).json({
          error: `Upload failed at batch ${i + 1}`,
          message: error.message || "Something went wrong during upload",
        });
      }
    }

    fs.unlinkSync(filePath);

    return res.status(200).json({
      Status: "File uploaded and data stored successfully (inserted/updated)",
      filename: fileName,
      totalRecords: formattedData.length,
      totalBatches: batches.length,
    });

  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
};
