const constant = require("../../../config/constant");
const Zone = require("../../models/zoneMaster.js");
const loggerObj = require("../../../core/logger.js");
const sequelize = require("../../../core/mysql-db.js");
const tableAlias = require("../../../config/tableAlias.js");
const { QueryTypes } = require("sequelize");
let zoneMasterTable = tableAlias.zoneMaster;
let zoneScannerTable = tableAlias.zoneScanner;
let scannerMasterTable = tableAlias.scannerMaster;

/* get all zone details in table*/
exports.getAllZoneDetails = async (req, res, next) => {
  try {
    //Finding all the users in user table
    const zoneObj = await Zone.findAll({
      where: { IsActive: 1 },
      attributes: ["Id", "ZoneName"],
    });
    if (zoneObj) {
      return res.status(200).json({ result: zoneObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "getAllZoneDetails",
      errorMessage,
      errorStatusCode,
      errorStack,
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};

exports.getZoneScannerDetails = async (req, res, next) => {
  let { zoneId } = req.params;
  let replacements = { zoneId: zoneId };
  try {
    //Finding all the users in user table
    const zoneObj = await sequelize.query(
      `select zs.ZoneId, zm.ZoneName, zs.ScannerId, sm.ScannerName from ${zoneScannerTable} zs inner join ${zoneMasterTable} zm on zm.Id = zs.ZoneId inner join ${scannerMasterTable} sm on sm.Id = zs.ScannerId where zs.ZoneId= :zoneId`,
      { replacements: replacements, type: QueryTypes.SELECT },
    );

    if (zoneObj) {
      return res.status(200).json({ result: zoneObj });
    } else {
      return res.status(200).json({ result: {} });
    }
  } catch (error) {
    //console.log("error is:" + error);
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    //write error in log file
    loggerObj.writeLogError(
      "getAllZoneDetails",
      errorMessage,
      errorStatusCode,
      errorStack,
    );
    return res.status(500).json({
      error: error.message ? error.message : error.message,
    });
  }
};

exports.addNewZone = async (req, res, next) => {
  try {
    const { ZoneName } = req.body;

    if (!ZoneName || ZoneName.trim() === "") {
      return res.status(400).json({
        error: "ZoneName is required",
      });
    }

    const existingZone = await Zone.findOne({
      where: { ZoneName: ZoneName.trim() },
    });

    if (existingZone) {
      return res.status(409).json({
        error: "Zone already exists",
      });
    }

    const zoneObj = await Zone.create({
      ZoneName: ZoneName.trim(),
      IsActive: 1,
      CreatedDate: new Date(),
      UpdatedDate: new Date(),
    });

    return res.status(200).json({
      message: "Zone added successfully",
      result: zoneObj,
    });
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // write error in log file
    loggerObj.writeLogError(
      "addNewZone",
      errorMessage,
      errorStatusCode,
      errorStack,
    );

    return res.status(500).json({
      error: error.message ? error.message : error,
    });
  }
};
