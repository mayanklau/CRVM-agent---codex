const constant = require("../config/constant");
const sequelize = require("../core/mysql-db");
const { QueryTypes } = require('sequelize');
const { Op } = require('sequelize');
const axios = require("axios");
const { isArray } = require("underscore");
const tableAlias = require("../config/tableAlias");
const vulScoreModel = require("../module/models/vulnerabilityScore");
const scannerResult = tableAlias.scannerResult;
const assetMaster = tableAlias.assetMaster;

exports.setVulScore = async (zoneId, scannerId, scanRefNumber) => {
    try {
        let query = `select Id as AssetFkId from ${assetMaster} am where am.ZoneId=${zoneId};`;
        let result = await sequelize.query(`${query}`, { type: QueryTypes.SELECT });
        if (result && isArray(result) && result.length > 0) {
            for (let x in result) {
                let score = 0;
                let AssetFkId = result[x]["AssetFkId"];
                let query2 = `select AssetFkId, avg(COALESCE(Cvss3BaseSCore,0)) as CvssScore from ${scannerResult} sr inner join ${assetMaster} am on am.Id=sr.AssetFkId where am.ZoneId=${zoneId} and sr.ScannerId=${scannerId} and sr.ScanRefNumber=${scanRefNumber} group by AssetFkId having AssetFkId=${AssetFkId};`
                let scoreResult = await sequelize.query(`${query2}`, { type: QueryTypes.SELECT });
                if (scoreResult && isArray(scoreResult) && scoreResult.length > 0) {
                    score = Number.parseFloat(scoreResult[0]["CvssScore"]).toFixed(1);
                }
                let obj = await vulScoreModel.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
                if (!obj) {
                    let createObj = await vulScoreModel.create({
                        AssetFkId: AssetFkId,
                        ScannerId: scannerId,
                        ScanRefNumber: scanRefNumber,
                        Score: score
                    });
                } else {
                    let updateObj = await vulScoreModel.update({ Score: score }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
                }
            }
        }

        return true;
    } catch (error) {
        return false;
        //console.log("error is:" + error);
    }
}

