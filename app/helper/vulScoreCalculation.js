const constant = require("../config/constant");
const sequelize = require("../core/mysql-db");
const { QueryTypes } = require("sequelize");
const tableAlias = require("../config/tableAlias");
const crvmVulScoreModel = require("../module/models/crvmVulScore");
const loggerObj = require("../core/logger");

const cveCweMappingDataNvd = tableAlias.cveCweMappingDataNvd;
const owaspTopTen = tableAlias.owaspTopTen;
const crvmEnvScore = tableAlias.crvmEnvScore;
const scannerResult = tableAlias.scannerResult;
const assetMaster = tableAlias.assetMaster;
const kevDataCisa = tableAlias.kevDataCisa;
const ransomwareDataCisa = tableAlias.ransomwareDataCisa;
const epssDataFirstOrg = tableAlias.epssDataFirstOrg;
const exploitDBData = tableAlias.exploitDbData;

let assetVulScoreCal = {};

let assetVulScoreCalTemplate = {
  CvssScore: 0,
  KevScore: 0,
  RansomwareScore: 0,
  OWASPScore: 0,
  EPSSScore: 0,
  ExploitDbScore: 0,
  VulScore: 0,
  VulDiscoveryScore: 0,
  CytwinRiskScore: 0,
};

const getKey = (CpmAssetId, Name) => `${CpmAssetId}_${Name}`;

const runQuery = async (label, query) => {
  try {
    const result = await sequelize.query(query, { type: QueryTypes.SELECT });
    return result;
  } catch (err) {
    loggerObj.writeLogError(label, err.message, err.statusCode, err.stack);
    return [];
  }
};

const getCVSSScore = async (zoneId, scannerId, scanRefNumber) => {
  const query = `
    SELECT 
      sr.CpmAssetId,
      sr.Name,
      AVG(
        COALESCE(
          NULLIF(sr.CvssV3BaseScore, 0),
          NULLIF(sr.CvssV2BaseScore, 0),
          0
        )
      ) AS CvssScore
    FROM ${scannerResult} sr
    INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
    WHERE 
      am.ZoneId = ${zoneId}
      AND sr.ScannerId = ${scannerId}
      AND sr.ScanRefNumber = ${scanRefNumber}
    GROUP BY am.CpmAssetId, sr.Name;
  `;
  const result = await runQuery("CVSS Score", query);
  for (let r of result) {
    const key = getKey(r.CpmAssetId, r.Name);
    if (!assetVulScoreCal[key]) {
      assetVulScoreCal[key] = {
        ...assetVulScoreCalTemplate,
        CpmAssetId: r.CpmAssetId,
        Name: r.Name,
      };
    }
    assetVulScoreCal[key].CvssScore = parseFloat(r.CvssScore || 0);
  }
};

const getOWASPScore = async (zoneId, scannerId, scanRefNumber) => {
  const query = `
    SELECT 
      sr.CpmAssetId,
      sr.Name,
      AVG(
        CASE
          WHEN CAST(SUBSTRING(owasp.OwaspId, 2) AS UNSIGNED) BETWEEN 1 AND 2 THEN 10
          WHEN CAST(SUBSTRING(owasp.OwaspId, 2) AS UNSIGNED) BETWEEN 3 AND 5 THEN 7.5
          WHEN CAST(SUBSTRING(owasp.OwaspId, 2) AS UNSIGNED) BETWEEN 6 AND 8 THEN 5
          WHEN CAST(SUBSTRING(owasp.OwaspId, 2) AS UNSIGNED) BETWEEN 9 AND 10 THEN 2.5
          ELSE 0
        END
      ) AS OwaspScore
    FROM ${scannerResult} sr
    INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
    INNER JOIN ${cveCweMappingDataNvd} cweMap ON sr.CveId = cweMap.CveId
    INNER JOIN ${owaspTopTen} owasp ON cweMap.CWEID = owasp.CWEID
    WHERE 
      am.ZoneId = ${zoneId}
      AND sr.ScannerId = ${scannerId}
      AND sr.ScanRefNumber = ${scanRefNumber}
    GROUP BY am.CpmAssetId, sr.Name;
  `;
  const result = await runQuery("OWASP Score", query);
  for (let r of result) {
    const key = getKey(r.CpmAssetId, r.Name);
    if (!assetVulScoreCal[key]) {
      assetVulScoreCal[key] = {
        ...assetVulScoreCalTemplate,
        CpmAssetId: r.CpmAssetId,
        Name: r.Name,
      };
    }
    assetVulScoreCal[key].OWASPScore = parseFloat(r.OwaspScore || 0);
  }
};

const getKEVScore = async (zoneId, scannerId, scanRefNumber) => {
  const query = `
    SELECT am.CpmAssetId, sr.Name, COUNT(kevl.cveID) AS Found
    FROM ${assetMaster} am
    LEFT JOIN ${scannerResult} sr ON sr.CpmAssetId = am.CpmAssetId
    LEFT JOIN ${kevDataCisa} kevl ON kevl.cveID = sr.CveId
    WHERE 
      am.ZoneId = ${zoneId}
      AND sr.ScannerId = ${scannerId}
      AND sr.ScanRefNumber = ${scanRefNumber}
    GROUP BY am.CpmAssetId, sr.Name;
  `;
  const result = await runQuery("KEV Score", query);
  for (let r of result) {
    const key = getKey(r.CpmAssetId, r.Name);
    if (!assetVulScoreCal[key]) {
      assetVulScoreCal[key] = {
        ...assetVulScoreCalTemplate,
        CpmAssetId: r.CpmAssetId,
        Name: r.Name,
      };
    }
    assetVulScoreCal[key].KevScore = r.Found > 0 ? 10 : 0;
  }
};

const getRansomwareScore = async (zoneId, scannerId, scanRefNumber) => {
  const query = `
    SELECT am.CpmAssetId, sr.Name, COUNT(rd.cveID) AS Found
    FROM ${assetMaster} am
    LEFT JOIN ${scannerResult} sr ON sr.CpmAssetId = am.CpmAssetId
    LEFT JOIN ${ransomwareDataCisa} rd ON rd.cveID = sr.CveId
    WHERE 
      am.ZoneId = ${zoneId}
      AND sr.ScannerId = ${scannerId}
      AND sr.ScanRefNumber = ${scanRefNumber}
    GROUP BY am.CpmAssetId, sr.Name;
  `;
  const result = await runQuery("Ransomware Score", query);
  for (let r of result) {
    const key = getKey(r.CpmAssetId, r.Name);
    if (!assetVulScoreCal[key]) {
      assetVulScoreCal[key] = {
        ...assetVulScoreCalTemplate,
        CpmAssetId: r.CpmAssetId,
        Name: r.Name,
      };
    }
    assetVulScoreCal[key].RansomwareScore = r.Found > 0 ? 10 : 0;
  }
};

const getExploitDbScore = async (zoneId, scannerId, scanRefNumber) => {
  const query = `
    SELECT am.CpmAssetId, sr.Name, COUNT(exp.CVEID) AS Found
    FROM ${assetMaster} am
    LEFT JOIN ${scannerResult} sr ON sr.CpmAssetId = am.CpmAssetId
    LEFT JOIN ${exploitDBData} exp ON exp.CVEID = sr.CveId
    WHERE 
      am.ZoneId = ${zoneId}
      AND sr.ScannerId = ${scannerId}
      AND sr.ScanRefNumber = ${scanRefNumber}
    GROUP BY am.CpmAssetId, sr.Name;
  `;
  const result = await runQuery("ExploitDB Score", query);
  for (let r of result) {
    const key = getKey(r.CpmAssetId, r.Name);
    if (!assetVulScoreCal[key]) {
      assetVulScoreCal[key] = {
        ...assetVulScoreCalTemplate,
        CpmAssetId: r.CpmAssetId,
        Name: r.Name,
      };
    }
    assetVulScoreCal[key].ExploitDbScore = r.Found > 0 ? 10 : 0;
  }
};

const getEPSSScore = async (zoneId, scannerId, scanRefNumber) => {
  const query = `
    SELECT sr.CpmAssetId, sr.Name, AVG(ep.EPSSPercentile) * 10 AS EPSSValue
    FROM ${scannerResult} sr
    INNER JOIN ${assetMaster} am ON am.CpmAssetId = sr.CpmAssetId
    INNER JOIN ${epssDataFirstOrg} ep ON ep.cveID = sr.CveId
    WHERE 
      am.ZoneId = ${zoneId}
      AND sr.ScannerId = ${scannerId}
      AND sr.ScanRefNumber = ${scanRefNumber}
    GROUP BY am.CpmAssetId, sr.Name;
  `;
  const result = await runQuery("EPSS Score", query);
  for (let r of result) {
    const key = getKey(r.CpmAssetId, r.Name);
    if (!assetVulScoreCal[key]) {
      assetVulScoreCal[key] = {
        ...assetVulScoreCalTemplate,
        CpmAssetId: r.CpmAssetId,
        Name: r.Name,
      };
    }
    assetVulScoreCal[key].EPSSScore = parseFloat(r.EPSSValue || 0);
  }
};

exports.getFinalResult = async (zoneId, scannerId, scanRefNumber) => {
  assetVulScoreCal = {};
  try {
    await Promise.all([
      getCVSSScore(zoneId, scannerId, scanRefNumber),
      getOWASPScore(zoneId, scannerId, scanRefNumber),
      getKEVScore(zoneId, scannerId, scanRefNumber),
      getRansomwareScore(zoneId, scannerId, scanRefNumber),
      getEPSSScore(zoneId, scannerId, scanRefNumber),
      getExploitDbScore(zoneId, scannerId, scanRefNumber),
    ]);

    const envScores = await sequelize.query(
      `
      SELECT am.CpmAssetId, env.EnvScore AS AvgEnvScore
      FROM ${crvmEnvScore} env
      INNER JOIN ${assetMaster} am ON am.CpmAssetId = env.CpmAssetId
      WHERE am.ZoneId = ${zoneId}
      GROUP BY am.CpmAssetId;
    `,
      { type: QueryTypes.SELECT }
    );

    const envMap = {};
    envScores.forEach((e) => (envMap[e.CpmAssetId] = e.AvgEnvScore));

    const bulkData = [];

    for (let key of Object.keys(assetVulScoreCal)) {
      const data = assetVulScoreCal[key];
      const sum = Object.keys(assetVulScoreCalTemplate).reduce(
        (a, k) => a + parseFloat(data[k] || 0),
        0
      );
      const envScore = envMap[data.CpmAssetId] || 0;

      data.VulScore = data.CvssScore;
      data.VulDiscoveryScore = parseFloat(sum / 6).toFixed(1);
      data.CytwinRiskScore = parseFloat(
        (Number(envScore) + Number(data.VulDiscoveryScore)) / 2
      ).toFixed(1);

      bulkData.push({
        CpmAssetId: data.CpmAssetId,
        Name: data.Name,
        VulScore: data.VulScore,
        VulDiscoveryScore: data.VulDiscoveryScore,
        CytwinRiskScore: data.CytwinRiskScore,
        ScannerId: scannerId,
        ScanRefNumber: scanRefNumber,
      });
    }

    const BATCH_SIZE = 1000;

    for (let i = 0; i < bulkData.length; i += BATCH_SIZE) {
      const batch = bulkData.slice(i, i + BATCH_SIZE);
      await crvmVulScoreModel.bulkCreate(batch, {
        updateOnDuplicate: [
          "VulScore",
          "VulDiscoveryScore",
          "CytwinRiskScore",
        ],
      });
    }
  } catch (err) {
    loggerObj.writeLogError("getFinalResult", err.message, err.statusCode, err.stack);
  }
};