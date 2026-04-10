const sequelize = require("../core/mysql-db.js");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../config/tableAlias.js");
const assetMaster = tableAlias.assetMaster;
const scannerRecord = tableAlias.scannerResult;
const getLatestScanReferenceNumber = tableAlias.generateNewScanRefId

exports.getLatestScanReferenceNumber = async (req) => {
  try {
    //console.log("Headers are:", req.headers);

    if (req.headers?.scanrefnumber && req.headers.scanrefnumber !== "0") {
      //console.log("Taking scan ref number from headers");
      return req.headers.scanrefnumber;
    }

    const { zoneId, scannerId } = req.query;

    if (!zoneId || !scannerId) {
      //console.log("Missing required parameters: zoneId or scannerId");
      return 0;
    }

    const query = `
            SELECT MAX(Id) AS ScanRefNumber 
            FROM ${getLatestScanReferenceNumber}
            WHERE ZoneId = :zoneId 
              AND ScannerId = :scannerId ;
        `;
    const obj = await sequelize.query(query, {
      replacements: { zoneId, scannerId },
      type: QueryTypes.SELECT,
    });

    console.log("Query result:", obj);

    return obj.length > 0 && obj[0].ScanRefNumber ? obj[0].ScanRefNumber : 0;
  } catch (error) {
    console.error("getLatestScanReferenceNumber error:", error);
    return 0;
  }
};
