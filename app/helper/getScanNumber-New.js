const sequelize = require("../core/mysql-db.js");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../config/tableAlias.js");
const assetMaster = tableAlias.assetMaster;
const scannerRecord = tableAlias.scannerResult;
const loggerObj = require("../core/logger.js");


exports.getLatestScanReferenceNumber = async (req) => {
    try {
        let scanRefNumber = req.headers?.scanrefnumber;

        if (scanRefNumber && /^\d+$/.test(scanRefNumber)) { 
            return parseInt(scanRefNumber, 10);
        }

        let { zoneId, scannerId } = req.query;

        zoneId = parseInt(zoneId, 10);
        scannerId = parseInt(scannerId, 10);

        if (isNaN(zoneId) || isNaN(scannerId)) {
            return { error: "Invalid zoneId or scannerId. Must be an integer." };
        }

        const query = `
            SELECT MAX(ScanRefNumber) AS ScanRefNumber 
            FROM ${scannerRecord} sr
            INNER JOIN ${assetMaster} am ON am.Id = sr.AssetFkId
            WHERE am.ZoneId = :zoneId 
              AND sr.ScannerId = :scannerId 
              AND sr.StatusId = 2;
        `;

        const obj = await sequelize.query(query, {
            replacements: { zoneId, scannerId },
            type: QueryTypes.SELECT,
        });

        if (!obj || obj.length === 0 || !obj[0].ScanRefNumber) {
            return { error: "No scan reference number found" };
        }

        return obj[0].ScanRefNumber;
    } catch (error) {
        console.error("getLatestScanReferenceNumber error:", error);
        loggerObj.writeLogError(
            "getLatestScanReferenceNumber",
            error.message,
            error.statusCode || 500,
            error.stack || ""
        );
        return { error: "Internal server error" };
    }
};

