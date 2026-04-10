const constant = require("../config/constant");
const sequelize = require("../core/mysql-db");
const { QueryTypes } = require('sequelize');
const { Op } = require('sequelize');
const tableAlias = require("../config/tableAlias");
const riskScoreCal = require("../module/models/riskScoreCal");
const riskScore = require("../module/models/riskScore");
const EnvScore = require("../module/models/envScore");
const { isArray } = require("underscore");
const assetMaster = tableAlias.assetMaster;
const envScoreTable = tableAlias.envScore;
const vulnerabilityDiscoveryScore = tableAlias.vulnerabilityDiscoveryScore;
const crvmScoreModel = require("../module/models/crvmEnvScore");


exports.setRiskScore = async (zoneId, scannerId, scanRefNumber) => {
    try {
        let query1 = `select Id as AssetFkId from ${assetMaster} am where am.ZoneId=${zoneId}`;
        let result = await sequelize.query(`${query1}`, { type: QueryTypes.SELECT });
        //console.log(result);

        if (result && isArray(result) && result.length > 0) {
            for (let x in result) {
                let AssetFkId = result[x]["AssetFkId"];
                let query2 = `select Score from ${envScoreTable} es inner join ${assetMaster} am on am.Id=es.AssetFkId where am.ZoneId=${zoneId} and AssetFkId=${AssetFkId};`;
                let envResult = await sequelize.query(`${query2}`, { type: QueryTypes.SELECT });
                let envScore = 0;
                if (envResult && isArray(envResult) && envResult.length > 0) {
                    envScore = envResult[0]["Score"];
                }

                let query3 = `select VulDiscoveryScore from ${vulnerabilityDiscoveryScore} vd inner join ${assetMaster} am on am.Id=vd.AssetFkId where am.ZoneId=${zoneId} and vd.ScannerId=${scannerId} and vd.ScanRefNumber=${scanRefNumber} and vd.AssetFkId=${AssetFkId}`;
                let vulDiscoveryResult = await sequelize.query(`${query3}`, { type: QueryTypes.SELECT });
                let vulDiscoveryScore = 0;
                if (vulDiscoveryResult && isArray(vulDiscoveryResult) && vulDiscoveryResult.length > 0) {
                    vulDiscoveryScore = vulDiscoveryResult[0]["VulDiscoveryScore"];
                }

                let cytwinScore = (Number.parseFloat(envScore) + Number.parseFloat(vulDiscoveryScore)) / 2;
                cytwinScore = parseFloat(cytwinScore).toFixed(1);

                let obj = await riskScoreCal.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
                //console.log(obj);
                if (!obj) {
                    let createObj = await riskScoreCal.create({
                        AssetFkId: AssetFkId,
                        ScannerId: scannerId,
                        ScanRefNumber: scanRefNumber,
                        EnvScore: envScore,
                        VulDiscoveryScore: vulDiscoveryScore,
                        CytwinRiskScore: cytwinScore
                    });
                } else {
                    let updateObj = await riskScoreCal.update({
                        CytwinRiskScore: cytwinScore,
                        EnvScore: envScore,
                        VulDiscoveryScore: vulDiscoveryScore,
                    }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
                }

                let obj2 = await riskScore.findOne({ where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
                if (!obj2) {
                    let createObj = await riskScore.create({
                        AssetFkId: AssetFkId,
                        ScannerId: scannerId,
                        ScanRefNumber: scanRefNumber,
                        CytwinRiskScore: cytwinScore
                    });
                } else {
                    let updateObj = await riskScore.update({
                        CytwinRiskScore: cytwinScore,
                    }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
                }

                let obj3 = await crvmScoreModel.findOne({
                    where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber }
                });
                if (!obj3) {
                    let createObj = await crvmScoreModel.create({
                        AssetFkId: AssetFkId,
                        ScannerId: scannerId,
                        ScanRefNumber: scanRefNumber,
                        CyTwinScore: cytwinScore
                    });
                } else {
                    let updateObj = await crvmScoreModel.update({ CyTwinScore: cytwinScore }, { where: { AssetFkId: AssetFkId, ScannerId: scannerId, ScanRefNumber: scanRefNumber } });
                }
            }
        }

        return true;
    } catch (err) {
        return false;
        //console.log("error is", err);
    }
} 
