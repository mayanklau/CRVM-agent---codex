const constant = require("../../../config/constant");
const loggerObj = require("../../../core/logger.js");
const bcrypt = require("bcryptjs");
const sequelize = require("../../../core/mysql-db.js");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../../../config/tableAlias.js");
const { isArray } = require("underscore");
const moment = require('moment');


const assetMaster = tableAlias.assetMaster;
const zoneMaster = tableAlias.zoneMaster;
const scannerMaster = tableAlias.scannerMaster;
const cytwinRiskScore = tableAlias.assetCytwinScore;
const assetScoreRecord = tableAlias.envScore;
const hardwareTable = tableAlias.assetHardware;
const hardwareType = tableAlias.assetHardwareType;
const humanResource = tableAlias.assetHumanResource;
const humanResourceDepartment = tableAlias.assetHumanResourceDepartment;
const vulnerabilityScore = tableAlias.vulnerabilityScore;
const vulnerabilityDisoveryScore = tableAlias.vulnerabilityDiscoveryScore;
const ciaImpactScores = tableAlias.impactCiaScores;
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
const riskAcceptanceVulnerabilityTitle = tableAlias.riskAcceptanceVulnerabilityTitle;
const generateNewScanRefId = tableAlias.generateNewScanRefId;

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

/*get details */
exports.getScanNumbers = async (req, res, next) => {
    try {
        let { zoneId } = req.query;
        let replacements = { zoneId: zoneId };
        let query1 = `select Id from ${scannerMaster}`;
        const obj = await sequelize.query(query1, {
            replacements: replacements, type: QueryTypes.SELECT,
        });
        let result = {};
        if (obj && isArray(obj) && obj.length > 0) {
            for (let x in obj) {
                let id = obj[x]['Id'];
                result[id] = new Array();
            }
        }

        let query2 = `select gsr.Id as ScanRefNumber, gsr.ScannerId, sm.ScannerName, gsr.CreatedDate as ScanDate from ${generateNewScanRefId} gsr inner join ${scannerRecord} sr on sr.ScanRefNumber = gsr.Id inner join ${scannerMaster} sm on sm.Id=gsr.ScannerId where gsr.ZoneId= :zoneId and sr.StatusId=2 group by concat(gsr.Id,"",gsr.ScannerId)`;
        const obj2 = await sequelize.query(query2, {
            replacements: replacements, type: QueryTypes.SELECT,
        });

        if (obj2 && isArray(obj2) && obj2.length > 0) {
            for (let x in obj2) {
                let id = obj2[x]["ScannerId"];
                obj2[x]["ScanDate"] = moment(obj2[x]["ScanDate"]).format("YYYY-MM-DD hh:mm:ss");
                result[id].push(obj2[x]);
            }
        }

        return res.status(200).json({
            result: result
        });
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        //write error in log file
        loggerObj.writeLogError(
            "getScanNumbers",
            errorMessage,
            errorStatusCode,
            errorStack
        );
        return res.status(500).json({
            error: error.message ? error.message : "",
        });
    }
};
