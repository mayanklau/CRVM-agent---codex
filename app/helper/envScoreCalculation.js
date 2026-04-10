const constant = require("../config/constant");
const sequelize = require("../core/mysql-db");
const { QueryTypes } = require("sequelize");
const { Op } = require("sequelize");
const { score_cal } = require("./ciaScoreCalculation");
const { roundOffValue } = require("./ciaScoreCalculation");
const tableAlias = require("../config/tableAlias");
const { isArray } = require("underscore");
const crvmEnvScoreModel = require("../module/models/crvmEnvScore");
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
  },
};

exports.assetWeight = async (zoneId) => {
  let assetWeightResult = await sequelize.query(
    `select ir.CpmAssetId, (Case 
        When ir.AssetWeight = 'Critical' then 10
        When ir.AssetWeight = 'High' then 7.5
        When ir.AssetWeight = 'Medium' then 5
        When ir.AssetWeight = 'Low' then 2.5
        ELSE 0.0
        End) as AssetWeight
        from ${assetInherentRisk} ir
        INNER JOIN ${tableAlias.assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
        WHERE am.ZoneId=${zoneId};`,
    { type: QueryTypes.SELECT },
  );

  if (
    assetWeightResult &&
    isArray(assetWeightResult) &&
    assetWeightResult.length > 0
  ) {
    for (let x in assetWeightResult) {
      let CpmAssetId = assetWeightResult[x]["CpmAssetId"];
      let score = assetWeightResult[x]["AssetWeight"];
      assetEnvScoreCal[CpmAssetId].AssetWeight = score;
    }
  }
  return true;
};

exports.assetReachability = async (zoneId) => {
  let result = await sequelize.query(
    `select ir.CpmAssetId, (Case 
        When ir.AssetReachability = 'Internet' then 10
        When ir.AssetReachability = 'Intranet' then 7.5
        When ir.AssetReachability = 'Adjacent' then 5
        When ir.AssetReachability = 'Physical' then 2.5
        ELSE 0.0
        End) as AssetReachability from 
        ${assetInherentRisk} ir
        INNER JOIN ${tableAlias.assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
        WHERE am.ZoneId=${zoneId};`,
    { type: QueryTypes.SELECT },
  );

  if (result && isArray(result) && result.length > 0) {
    for (let x in result) {
      let CpmAssetId = result[x]["CpmAssetId"];
      let score = result[x]["AssetReachability"];
      assetEnvScoreCal[CpmAssetId].AssetReachability = score;
    }
  }
  return true;
};

exports.assetCriticalityScore = async (zoneId) => {
  let result = await sequelize.query(
    `select ir.CpmAssetId, (Case 
        When ir.AssetCriticality = 'Critical' then 10
        When ir.AssetCriticality = 'High' then 7.5
        When ir.AssetCriticality = 'Medium' then 5
        When ir.AssetCriticality = 'Low' then 2.5
        ELSE 0.0
        End) as AssetCriticality from ${assetInherentRisk} ir
        INNER JOIN ${tableAlias.assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
        WHERE am.ZoneId=${zoneId} and am.IsActive=1;`,
    { type: QueryTypes.SELECT },
  );

  if (result && isArray(result) && result.length > 0) {
    for (let x in result) {
      let CpmAssetId = result[x]["CpmAssetId"];
      let score = result[x]["AssetCriticality"];
      assetEnvScoreCal[CpmAssetId].AssetCriticality = score;
    }
  }
  return true;
};

exports.assetCompensatoryControlScore = async (zoneId) => {
  let result = await sequelize.query(
    `select ir.CpmAssetId, (Case 
        When ir.CompensatoryControl = 'Internet' then 10
        When ir.CompensatoryControl = 'Firewall' then 7.5
        When ir.CompensatoryControl = 'AV/EDR/XDR' then 5
        When ir.CompensatoryControl = 'Microsegment' then 2.5
        ELSE 0.0
        End) as CompensatoryControl from ${assetInherentRisk} ir
        INNER JOIN ${tableAlias.assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
        WHERE am.ZoneId=${zoneId} and am.IsActive=1;`,
    { type: QueryTypes.SELECT },
  );

  if (result && isArray(result) && result.length > 0) {
    for (let x in result) {
      let CpmAssetId = result[x]["CpmAssetId"];
      let score = result[x]["CompensatoryControl"];
      assetEnvScoreCal[CpmAssetId].CompensatoryControl = score;
    }
  }

  return true;
};

exports.threatScore = async (zoneId) => {
  let result = await sequelize.query(
    `select ir.CpmAssetId, (Case 
        When ir.SeverityOfThreat = 'Critical' then 10
        When ir.SeverityOfThreat = 'High' then 7.5
        When ir.SeverityOfThreat = 'Medium' then 5
        When ir.SeverityOfThreat = 'Low' then 2.5
        ELSE 0.0
        End) as SeverityOfThreat from ${assetInherentRisk} ir
        INNER JOIN ${tableAlias.assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
        WHERE am.ZoneId=${zoneId} and am.IsActive=1;`,
    { type: QueryTypes.SELECT },
  );

  if (result && isArray(result) && result.length > 0) {
    for (let x in result) {
      let CpmAssetId = result[x]["CpmAssetId"];
      let score = result[x]["SeverityOfThreat"];
      assetEnvScoreCal[CpmAssetId].SeverityOfThreat = score;
    }
  }
  return true;
};

exports.probabilityScore = async (zoneId) => {
  let result = await sequelize.query(
    `select ir.CpmAssetId, ir.ProbabilityOfOccurrence as Score from ${assetInherentRisk} ir 
    INNER JOIN ${tableAlias.assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
    WHERE am.ZoneId=${zoneId} and am.IsActive=1;`,
    { type: QueryTypes.SELECT },
  );
  if (result && isArray(result) && result.length > 0) {
    for (let x in result) {
      let CpmAssetId = result[x]["CpmAssetId"];
      let score = result[x]["Score"] > 10 ? 10 : result[x]["Score"];
      assetEnvScoreCal[CpmAssetId].ProbabilityOfOccurrence = score;
    }
  }
  return true;
};

exports.averageCIAScore = async (zoneId) => {
  let result = await sequelize.query(
    `select ir.CpmAssetId, ir.ConfidentialityValue,ir.AvailabilityValue,ir.IntegrityValue,ir.ApiConfidentiality,ir.ApiIntegrity,
    ir.ApiAvailability,ir.DataAvailability,ir.DataIntegrity,ir.DataConfidentiality,ir.DbConfidentiality,ir.DbIntegrity,
    ir.DbAvailability from ${assetInherentRisk} ir 
    INNER JOIN ${tableAlias.assetMaster} am ON ir.CpmAssetId = am.CpmAssetId
    WHERE am.ZoneId=${zoneId}  and am.IsActive=1;`,
    { type: QueryTypes.SELECT },
  );

  if (result && isArray(result) && result.length > 0) {
    for (let x in result) {
      let CpmAssetId = result[x]["CpmAssetId"];
      let assetCIAScore = 0;
      let dataCIAScore = 0;
      let databaseCIAScore = 0;
      let apiCIAScore = 0;
      let avg = 0;
      let ciaScore = 0;

      assetCIAScore = roundOffValue(
        score_cal(
          result[x]["ConfidentialityValue"],
          result[x]["IntegrityValue"],
          result[x]["AvailabilityValue"],
        ),
      );

      dataCIAScore = roundOffValue(
        score_cal(
          result[x]["DataConfidentiality"],
          result[x]["DataIntegrity"],
          result[x]["DataAvailability"],
        ),
      );

      databaseCIAScore = roundOffValue(
        score_cal(
          result[x]["DbConfidentiality"],
          result[x]["DbIntegrity"],
          result[x]["DbAvailability"],
        ),
      );

      apiCIAScore = roundOffValue(
        score_cal(
          result[x]["ApiConfidentiality"],
          result[x]["ApiIntegrity"],
          result[x]["ApiAvailability"],
        ),
      );

      assetEnvScoreCal[CpmAssetId]["ImpactCiaScores"]["AssetCIAScore"] =
        assetCIAScore;
      assetEnvScoreCal[CpmAssetId]["ImpactCiaScores"]["DataCIAScore"] =
        dataCIAScore;
      assetEnvScoreCal[CpmAssetId]["ImpactCiaScores"]["DatabaseCIAScore"] =
        databaseCIAScore;
      assetEnvScoreCal[CpmAssetId]["ImpactCiaScores"]["ApiCIAScore"] =
        apiCIAScore;

      avg =
        (Number(assetCIAScore) +
          Number(dataCIAScore) +
          Number(databaseCIAScore) +
          Number(apiCIAScore)) /
        4;

      ciaScore = parseFloat(((avg / 99) * 10).toFixed(1));

      assetEnvScoreCal[CpmAssetId]["ImpactCiaScores"]["AvgCIAScore"] = ciaScore;
      assetEnvScoreCal[CpmAssetId]["AvgCIAScore"] = ciaScore;
    }
  }
  return true;
};

exports.getFinalResult = async (zoneId) => {
  let [rows] = await sequelize.query(
    `SELECT CpmAssetId FROM ${tableAlias.assetMaster} WHERE IsActive=1 AND ZoneId=${zoneId};`,
  );

  assetEnvScoreCal = {};

  for (let r of rows) {
    assetEnvScoreCal[r.CpmAssetId] = {
      ...assetEnvScoreCalTemplate,
      ImpactCiaScores: { ...assetEnvScoreCalTemplate.ImpactCiaScores },
    };
  }

  await this.averageCIAScore(zoneId);
  await this.assetWeight(zoneId);
  await this.assetReachability(zoneId);
  await this.assetCriticalityScore(zoneId);
  await this.assetCompensatoryControlScore(zoneId);
  await this.threatScore(zoneId);
  await this.probabilityScore(zoneId);

  for (let cpmId of Object.keys(assetEnvScoreCal)) {
    let sum = 0;
    let impactScoresDict = {};
    let parse = (v) => (isNaN(parseFloat(v)) ? 0 : parseFloat(v));

    for (let key of Object.keys(assetEnvScoreCalTemplate)) {
      if (key === "ImpactCiaScores") {
        impactScoresDict = { ...assetEnvScoreCal[cpmId][key] };
        continue;
      }
      sum += parse(assetEnvScoreCal[cpmId][key]);
    }

    let defaultScore = process.env.DEFAULT_ENV_SCORE
      ? parseFloat(process.env.DEFAULT_ENV_SCORE)
      : null;

    let finalResult =
      defaultScore !== null
        ? defaultScore.toFixed(1)
        : parseFloat(sum / 7).toFixed(1);


    let obj = await crvmEnvScoreModel.findOne({ where: { CpmAssetId: cpmId } });

    if (!obj) {
      await crvmEnvScoreModel.create({
        CpmAssetId: cpmId,
        EnvScore: finalResult,
        ...impactScoresDict,
      });
    } else {
      await crvmEnvScoreModel.update(
        { EnvScore: finalResult, ...impactScoresDict },
        { where: { CpmAssetId: cpmId } },
      );
    }
  }
};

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
 