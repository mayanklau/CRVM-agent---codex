const constant = require("../config/constant");
const sequelize = require("../core/mysql-db");
const { QueryTypes } = require('sequelize');
const { Op } = require('sequelize');
const { score_cal } = require("./ciaScoreCalculation");
const { roundOffValue } = require("./ciaScoreCalculation");
const tableAlias = require("../config/tableAlias");
const { isArray } = require("underscore");
const envScoreCalModel = require("../module/models/envScoreCal");
const envScoreModel = require("../module/models/envScore");
const crvmEnvScoreModel = require("../module/models/crvmEnvScore");
const averageCIAScoreModel = require("../module/models/averageCiaScores");
const AverageCIAScores = require("../module/models/averageCiaScores");
const ImpactCiaScores = require("../module/models/impactCiaScores");

const dataTable = tableAlias.assetData;
const assetMaster = tableAlias.assetMaster;
const envScoreCal = tableAlias.envScoreCal;
const assetHardware = tableAlias.assetHardware;
const assetTable = tableAlias.asset;
const dataClassification = tableAlias.assetDataClassifiaction;
const assetSoftware = tableAlias.assetSoftware;
const assetDatabase = tableAlias.assetDatabase;
const assetApi = tableAlias.assetApi;
const averageCiaScores = tableAlias.averageCiaScores;

const assetMasterMain = tableAlias.assetMasterMain;
const assetInherentRisk = tableAlias.assetInherentRisk;

let assetEnvScoreCal = {};
let assetEnvScoreCalTemplate = {
    AssetWeight: 0,
    AssetReachability: 0,
    AssetCriticality: 0,
    CompensatoryControl: 0,
    SeverityOfThreat: 0,
    ProbabilityOfOccurrence: 0,
    AvgCIAScore: 0,
    ImpactCiaScores: {
        AssetCIAScore: 0,
        DataCIAScore: 0,
        DatabaseCIAScore: 0,
        ApiCIAScore: 0,
        AvgCIAScore: 0,
    }
};

exports.assetWeight = async () => {
    let assetWeightResult = await sequelize.query(`select CpmAssetId, (Case 
        When AssetWeight = 'Critical' then 10
        When AssetWeight = 'High' then 7.5
        When AssetWeight = 'Medium' then 5
        When AssetWeight = 'Low' then 2.5
        ELSE 0.0
        End) as AssetWeight
        from ${assetInherentRisk};`, { type: QueryTypes.SELECT });

    if (assetWeightResult && isArray(assetWeightResult) && assetWeightResult.length > 0) {
        for (let x in assetWeightResult) {
            let CpmAssetId = assetWeightResult[x]["CpmAssetId"];
            let score = assetWeightResult[x]["AssetWeight"];
            assetEnvScoreCal[CpmAssetId].AssetWeight = score;
        }
    }
    return true;
}

exports.assetReachability = async () => {
    let result = await sequelize.query(`select CpmAssetId, (Case 
        When AssetReachability = 'Internet' then 10
        When AssetReachability = 'Intranet' then 7.5
        When AssetReachability = 'Adjacent' then 5
        When AssetReachability = 'Physical' then 2.5
        ELSE 0.0
        End) as AssetReachability from 
        ${assetInherentRisk};`, { type: QueryTypes.SELECT });

    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let CpmAssetId = result[x]["CpmAssetId"];
            let score = result[x]["AssetReachability"];
            assetEnvScoreCal[CpmAssetId].AssetReachability = score;
        }
    }
    return true;
}

exports.assetCriticalityScore = async () => {
    let result = await sequelize.query(`select CpmAssetId, (Case 
        When AssetCriticality = 'Critical' then 10
        When AssetCriticality = 'High' then 7.5
        When AssetCriticality = 'Medium' then 5
        When AssetCriticality = 'Low' then 2.5
        ELSE 0.0
        End) as AssetCriticality from ${assetInherentRisk};`, { type: QueryTypes.SELECT });

    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let CpmAssetId = result[x]["CpmAssetId"];
            let score = result[x]["AssetCriticality"];
            assetEnvScoreCal[CpmAssetId].AssetCriticality = score;
        }
    }
    return true;
}

exports.assetCompensatoryControlScore = async () => {
    let result = await sequelize.query(`select CpmAssetId, (Case 
        When CompensatoryControl = 'Internet' then 10
        When CompensatoryControl = 'Firewall' then 7.5
        When CompensatoryControl = 'AV/EDR/XDR' then 5
        When CompensatoryControl = 'Microsegment' then 2.5
        ELSE 0.0
        End) as CompensatoryControl from ${assetInherentRisk};`, { type: QueryTypes.SELECT });

    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let CpmAssetId = result[x]["CpmAssetId"];
            let score = result[x]["CompensatoryControl"];
            assetEnvScoreCal[CpmAssetId].CompensatoryControl = score;
        }
    }

    return true;
}

exports.threatScore = async () => {
    let result = await sequelize.query(`select CpmAssetId, (Case 
        When SeverityOfThreat = 'Critical' then 10
        When SeverityOfThreat = 'High' then 7.5
        When SeverityOfThreat = 'Medium' then 5
        When SeverityOfThreat = 'Low' then 2.5
        ELSE 0.0
        End) as SeverityOfThreat from ${assetInherentRisk};`, { type: QueryTypes.SELECT });

    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let CpmAssetId = result[x]["CpmAssetId"];
            let score = result[x]["SeverityOfThreat"];
            assetEnvScoreCal[CpmAssetId].SeverityOfThreat = score;
        }
    }
    return true;
}

exports.probabilityScore = async () => {
    let result = await sequelize.query(`select CpmAssetId, ProbabilityOfOccurrence as Score from ${assetInherentRisk};`, { type: QueryTypes.SELECT });

    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let CpmAssetId = result[x]["CpmAssetId"];
            let score = result[x]["Score"];
            assetEnvScoreCal[CpmAssetId].ProbabilityOfOccurrence = score;
        }
    }
    return true;
}

exports.averageCIAScore = async () => {
    let result = await sequelize.query(`select CpmAssetId,ConfidentialityValue,AvailabilityValue,IntegrityValue,ApiConfidentiality,ApiIntegrity,ApiAvailability,DataAvailability,DataIntegrity,DataConfidentiality,DbConfidentiality,DbIntegrity,DbAvailability from ${assetInherentRisk};`, { type: QueryTypes.SELECT });
    if (result && isArray(result) && result.length > 0) {
        for (let x in result) {
            let CpmAssetId = result[x]["CpmAssetId"];
            // let hardwareCIAScore = 0;
            // let softwareCIAScore = 0;
            let assetCIAScore = 0;
            let dataCIAScore = 0;
            let databaseCIAScore = 0;
            let apiCIAScore = 0;
            let avg = 0;
            let ciaScore = 0;
            assetEnvScoreCal[CpmAssetId]["ImpactCiaScores"]["AssetCIAScore"] = assetCIAScore = roundOffValue(score_cal(result[x]["ConfidentialityValue"], result[x]["IntegrityValue"], result[x]["AvailabilityValue"]));;
            assetEnvScoreCal[CpmAssetId]["ImpactCiaScores"]["DataCIAScore"] = dataCIAScore = roundOffValue(score_cal(result[x]["DataConfidentiality"], result[x]["DataIntegrity"], result[x]["DataAvailability"]));
            assetEnvScoreCal[CpmAssetId]["ImpactCiaScores"]["DatabaseCIAScore"] = databaseCIAScore = roundOffValue(score_cal(result[x]["DbConfidentiality"], result[x]["DbIntegrity"], result[x]["DbAvailability"]));
            assetEnvScoreCal[CpmAssetId]["ImpactCiaScores"]["ApiCIAScore"] = apiCIAScore = roundOffValue(score_cal(result[x]["ApiConfidentiality"], result[x]["ApiIntegrity"], result[x]["ApiAvailability"]));
            avg =  parseInt(parseInt(assetCIAScore) + parseInt(dataCIAScore) + parseInt(databaseCIAScore) + parseInt(apiCIAScore) / 4);
            assetEnvScoreCal[CpmAssetId]["ImpactCiaScores"]["AvgCIAScore"] = ciaScore = parseFloat((avg / 99) * 10).toFixed(1);
            assetEnvScoreCal[CpmAssetId]["AvgCIAScore"] = ciaScore;
            //console.log(assetEnvScoreCal[CpmAssetId])
        }
    }
    return true;
}

exports.getFinalResult = async (CpmAssetId,zoneId) => {
    console.log("getFinalResult")
    let CpmAssetIdList = await sequelize.query(`select CpmAssetId from ${assetInherentRisk}`);
    for(let cpmId of CpmAssetIdList[0]){assetEnvScoreCal[cpmId.CpmAssetId]={...assetEnvScoreCalTemplate,ImpactCiaScores: { ...assetEnvScoreCalTemplate.ImpactCiaScores }};}
    let CIAScore = await this.averageCIAScore(CpmAssetId);
    let assetWeight = await this.assetWeight(CpmAssetId);
    let assetReachabilityScore = await this.assetReachability(CpmAssetId);
    let assetCriticalScore = await this.assetCriticalityScore(CpmAssetId);
    let compensatoryControlScore = await this.assetCompensatoryControlScore(CpmAssetId);
    let threatScore = await this.threatScore(CpmAssetId);
    let probabilityScore = await this.probabilityScore(CpmAssetId);
    
    CpmAssetIdList = Object.keys(assetEnvScoreCal);
    if (CpmAssetIdList && isArray(CpmAssetIdList) && CpmAssetIdList.length > 0) {
        for (let cpmId of CpmAssetIdList) {
            let impactScoresDict={};
            let parse = (v) => {
            let parsed = parseFloat(v);
            return isNaN(parsed) ? 0 : parsed};
            let sum = 0;
            for(let key of Object.keys(assetEnvScoreCalTemplate)){
                if(key==="ImpactCiaScores"){
                    //for(let impactKey of Object.keys(assetEnvScoreCalTemplate[key])){impactScoresDict[impactKey]=assetEnvScoreCal[cpmId][key][impactKey];}
                    impactScoresDict={...assetEnvScoreCal[cpmId][key]};
                    continue;
                }
                sum += parse(assetEnvScoreCal[cpmId][key]);
            }
            let finalResult = parseFloat(sum / 7).toFixed(1);
            console.log(`final result ${finalResult}`);
            let obj3 = await crvmEnvScoreModel.findOne({
                where: { CpmAssetId: cpmId }
            });
            if (!obj3) {
                let createObj = await crvmEnvScoreModel.create({
                    CpmAssetId: cpmId,
                    EnvScore: finalResult,
                    ...impactScoresDict
                });
            } else {
                let updateObj = await crvmEnvScoreModel.update({ EnvScore: finalResult,...impactScoresDict }, { where: { CpmAssetId: cpmId} });
            }

        }
    }
}

/*
exports.calculateAssetScore = async ( scannerId) => {
    let CIAScore = await this.averageCIAScore();
    let assetWeight = await this.assetWeight();
    let assetReachabilityScore = await this.assetReachability();
    let assetCriticalScore = await this.assetCriticalityScore();
    let compensatoryControlScore = await this.assetCompensatoryControlScore();
    let threatScore = await this.threatScore();
    let probabilityScore = await this.probabilityScore();
    let result = await this.getFinalResult(scannerId);


    return true;
}
    */
