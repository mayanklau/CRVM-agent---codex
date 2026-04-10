const sequelize = require("../core/mysql-db");
const { QueryTypes } = require("sequelize");
const loggerObj = require("../core/logger");
const crvmAssetScoreModel = require("../module/models/crvmAssetScore");

exports.calculateAssetScores = async (zoneId, scannerId, scanRefNumber) => {
  try {
    console.log("[AssetScore] Started calculation", {
      zoneId,
      scannerId,
      scanRefNumber
    });

    const query = `
      SELECT
        am.CpmAssetId,

        ROUND(
          COALESCE(
            AVG(
              CASE
                WHEN sev.has_ch = 1 AND sr.Severity IN ('Critical','High')
                  THEN vs.VulScore
                WHEN sev.has_ch = 0 AND sev.has_medium = 1 AND sr.Severity = 'Medium'
                  THEN vs.VulScore
                WHEN sev.has_ch = 0 AND sev.has_medium = 0 AND sev.has_low = 1 AND sr.Severity = 'Low'
                  THEN vs.VulScore
              END
            ),
            0
          ), 2
        ) AS VulScore,

        ROUND(
          COALESCE(
            AVG(
              CASE
                WHEN sev.has_ch = 1 AND sr.Severity IN ('Critical','High')
                  THEN vs.VulDiscoveryScore
                WHEN sev.has_ch = 0 AND sev.has_medium = 1 AND sr.Severity = 'Medium'
                  THEN vs.VulDiscoveryScore
                WHEN sev.has_ch = 0 AND sev.has_medium = 0 AND sev.has_low = 1 AND sr.Severity = 'Low'
                  THEN vs.VulDiscoveryScore
              END
            ),
            0
          ), 2
        ) AS VulDiscoveryScore,

        ROUND(
          COALESCE(
            AVG(
              CASE
                WHEN sev.has_ch = 1 AND sr.Severity IN ('Critical','High')
                  THEN vs.CytwinRiskScore
                WHEN sev.has_ch = 0 AND sev.has_medium = 1 AND sr.Severity = 'Medium'
                  THEN vs.CytwinRiskScore
                WHEN sev.has_ch = 0 AND sev.has_medium = 0 AND sev.has_low = 1 AND sr.Severity = 'Low'
                  THEN vs.CytwinRiskScore
              END
            ),
            0
          ), 2
        ) AS CytwinRiskScore

      FROM asset_master_main am

      LEFT JOIN asset_adversarial_risk sr
        ON sr.CpmAssetId = am.CpmAssetId
       AND sr.ScannerId = :scannerId
       AND sr.ScanRefNumber = :scanRefNumber

      LEFT JOIN crvm_vul_score vs
        ON vs.CpmAssetId = sr.CpmAssetId
       AND vs.ScannerId = sr.ScannerId
       AND vs.ScanRefNumber = sr.ScanRefNumber

      LEFT JOIN (
        SELECT
          CpmAssetId,
          MAX(Severity IN ('Critical','High')) AS has_ch,
          MAX(Severity = 'Medium') AS has_medium,
          MAX(Severity = 'Low') AS has_low
        FROM asset_adversarial_risk
        WHERE ScannerId = :scannerId
          AND ScanRefNumber = :scanRefNumber
        GROUP BY CpmAssetId
      ) sev ON sev.CpmAssetId = am.CpmAssetId

      WHERE am.ZoneId = :zoneId
      GROUP BY am.CpmAssetId
    `;

    console.log("[AssetScore] Running aggregation query");

    const results = await sequelize.query(query, {
      replacements: { zoneId, scannerId, scanRefNumber },
      type: QueryTypes.SELECT
    });

    console.log("[AssetScore] Query result count:", results.length);

    if (!results.length) {
      console.warn("[AssetScore] No rows returned — nothing to insert/update");
      return;
    }

    for (const row of results) {
      console.log("[AssetScore] Processing asset:", row.CpmAssetId, row);

      const exists = await crvmAssetScoreModel.findOne({
        where: {
          CpmAssetId: row.CpmAssetId,
          ScannerId: scannerId,
          ScanRefNumber: scanRefNumber
        }
      });

      if (!exists) {
        console.log("[AssetScore] Inserting new asset score:", row.CpmAssetId);

        await crvmAssetScoreModel.create({
          CpmAssetId: row.CpmAssetId,
          VulScore: row.VulScore,
          VulDiscoveryScore: row.VulDiscoveryScore,
          CytwinRiskScore: row.CytwinRiskScore,
          ScannerId: scannerId,
          ScanRefNumber: scanRefNumber
        });
      } else {
        console.log("[AssetScore] Updating existing asset score:", row.CpmAssetId);

        await crvmAssetScoreModel.update(
          {
            VulScore: row.VulScore,
            VulDiscoveryScore: row.VulDiscoveryScore,
            CytwinRiskScore: row.CytwinRiskScore
          },
          {
            where: {
              CpmAssetId: row.CpmAssetId,
              ScannerId: scannerId,
              ScanRefNumber: scanRefNumber
            }
          }
        );
      }
    }

    console.log("[AssetScore] Calculation completed successfully");

  } catch (err) {
    console.error("[AssetScore] FAILED", err);

    loggerObj.writeLogError(
      "calculateAssetScores",
      err.message || "",
      err.statusCode || "",
      err.stack || ""
    );
  }
};
