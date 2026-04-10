const constant = require("../config/constant");
const sequelize = require("../core/mysql-db");
const { QueryTypes } = require('sequelize');
const { Op } = require('sequelize');
const { score_cal } = require("./ciaScoreCalculation");
const { roundOffValue } = require("./ciaScoreCalculation");
const tableAlias = require("../config/tableAlias");
const { isArray } = require("underscore");


const dataTable = tableAlias.assetData;
const assetMaster = tableAlias.assetMaster;
const assetHardware = tableAlias.assetHardware;
const assetSoftware = tableAlias.assetSoftware;
const assetDatabase = tableAlias.assetDatabase;
const assetApi = tableAlias.assetApi;
const impactCiaScores = require("../module/models/impactCiaScores");

exports.scoreCalculation = async () => {
    let query1 = `select Id as AssetFkId from ${assetMaster} am;`
    let result1 = await sequelize.query(query1, { type: QueryTypes.SELECT });
    if (result1 && isArray(result1) && result1.length > 0) {
        for (let x in result1) {
            let hardwareCIAScore = 0;
            let softwareCIAScore = 0;
            let dataCIAScore = 0;
            let databaseCIAScore = 0;
            let apiCIAScore = 0;

            let AssetFkId = result1[x]["AssetFkId"];
            let query2 = `select ConfidentialityCIA, IntegrityCIA, AvailabilityCIA from ${assetHardware} where AssetFkId=${AssetFkId}`;
            let result2 = await sequelize.query(query2, { type: QueryTypes.SELECT });
            if (result2 && isArray(result2) && result2.length > 0) {
                let c = result2[0]["ConfidentialityCIA"];
                let i = result2[0]["IntegrityCIA"];
                let a = result2[0]["AvailabilityCIA"];
                hardwareCIAScore = score_cal(c, i, a);
            }

            let query3 = `select ConfidentialityCIA, IntegrityCIA, AvailabilityCIA from ${assetSoftware} where AssetFkId=${AssetFkId}`;
            let result3 = await sequelize.query(query3, { type: QueryTypes.SELECT });
            if (result3 && isArray(result3) && result3.length > 0) {
                let c = result3[0]["ConfidentialityCIA"];
                let i = result3[0]["IntegrityCIA"];
                let a = result3[0]["AvailabilityCIA"];
                softwareCIAScore = score_cal(c, i, a);
            }

            let query4 = `select ConfidentialityCIA, IntegrityCIA, AvailabilityCIA from ${dataTable} where AssetFkId=${AssetFkId}`;
            let result4 = await sequelize.query(query4, { type: QueryTypes.SELECT });
            if (result4 && isArray(result4) && result4.length > 0) {
                let c = result4[0]["ConfidentialityCIA"];
                let i = result4[0]["IntegrityCIA"];
                let a = result4[0]["AvailabilityCIA"];
                dataCIAScore = score_cal(c, i, a);
            }


            let query5 = `select ConfidentialityCIA, IntegrityCIA, AvailabilityCIA from ${assetApi} where AssetFkId=${AssetFkId}`;
            let result5 = await sequelize.query(query5, { type: QueryTypes.SELECT });
            if (result5 && isArray(result5) && result5.length > 0) {
                let c = result5[0]["ConfidentialityCIA"];
                let i = result5[0]["IntegrityCIA"];
                let a = result5[0]["AvailabilityCIA"];
                apiCIAScore = score_cal(c, i, a);
            }


            let query6 = `select ConfidentialityCIA, IntegrityCIA, AvailabilityCIA from ${assetDatabase} where AssetFkId=${AssetFkId}`;
            let result6 = await sequelize.query(query6, { type: QueryTypes.SELECT });
            if (result6 && isArray(result6) && result6.length > 0) {
                let c = result6[0]["ConfidentialityCIA"];
                let i = result6[0]["IntegrityCIA"];
                let a = result6[0]["AvailabilityCIA"];
                databaseCIAScore = score_cal(c, i, a);
            }
            let obj = await impactCiaScores.findOne({ where: { AssetFkId: AssetFkId } });
            if (!obj) {
                let createObj = await impactCiaScores.create({
                    AssetFkId: AssetFkId,
                    HardwareCIAScore: hardwareCIAScore,
                    SoftwareCIAScore: softwareCIAScore,
                    DataCIAScore: dataCIAScore,
                    DatabaseCIAScore: databaseCIAScore,
                    ApiCIAScore: apiCIAScore,
                    HRCIAScore: hardwareCIAScore
                });
            } else {
                let updateObj = await impactCiaScores.update({
                    HardwareCIAScore: hardwareCIAScore,
                    SoftwareCIAScore: softwareCIAScore,
                    DataCIAScore: dataCIAScore,
                    DatabaseCIAScore: databaseCIAScore,
                    ApiCIAScore: apiCIAScore,
                    HRCIAScore: hardwareCIAScore
                }, { where: { AssetFkId: AssetFkId } });
            }
        }
    }
    return true;
}

