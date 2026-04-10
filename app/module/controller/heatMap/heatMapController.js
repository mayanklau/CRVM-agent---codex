const constant = require("../../../config/constant");
const loggerObj = require("../../../core/logger.js");
const bcrypt = require("bcryptjs");
const sequelize = require("../../../core/mysql-db.js");
const { QueryTypes, col } = require("sequelize");
const tableAlias = require("../../../config/tableAlias.js");
const threat = tableAlias.threat;
const control = tableAlias.control;
const heatmap = tableAlias.heatmap;
const HeatmapModel = require("../../models/controlvsthreat.js");
const User = require("../../models/user.js");
const heatmapselection = require("../../models/heatMapControlThreatSelection.js");
const controlModel = require("../../models/control.js");
const threatModel = require("../../models/threat.js");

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

const getScore = async (p, i) => {
    let p_score = 0;
    let i_score = 0;
    let score = 0;

    if (p == "critical") {
        p_score = 4;
    } else if (p == "high") {
        p_score = 3;
    } else if (p == "medium") {
        p_score = 2;
    } else if (p == "low") {
        p_score = 1;
    }

    if (i == "critical") {
        i_score = 4;
    } else if (i == "high") {
        i_score = 3;
    } else if (i == "medium") {
        i_score = 2;
    } else if (i == "low") {
        i_score = 1;
    }

    score = parseInt((i_score + p_score) / 2);
    return score;
}

/*get details */
exports.getData = async (req, res, next) => {
    try {
        let query = `SELECT Id, ThreatName FROM ${threat} where IsActive=1`;
        const obj = await sequelize.query(query, {
            type: QueryTypes.SELECT,
        });

        let query2 = `SELECT Id, ControlName FROM ${control} where IsActive=1`;
        const obj2 = await sequelize.query(query2, {
            type: QueryTypes.SELECT,
        });


        if (obj && obj2) {
            return res.status(200).json({
                result: [
                    { "threats": obj },
                    { "controls": obj2 }
                ],
                totalCount: [
                    { "threats": obj.length },
                    { "controls": obj2.length }
                ]
            });
        } else {
            return res
                .status(200)
                .json({
                    result: [
                        { "threats": {} },
                        { "controls": {} }
                    ], totalCount: [
                        { "threats": 0 },
                        { "controls": 0 }
                    ]
                });
        }
    } catch (error) {
        //console.log("error is:" + error);
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        //write error in log file
        loggerObj.writeLogError(
            "getAllThreats",
            errorMessage,
            errorStatusCode,
            errorStack
        );
        return res.status(500).json({
            error: error.message ? error.message : "",
        });
    }
};


exports.addHeatMapDetails = async (req, res) => {
    try {
        let { controlId, threatId, probability, impact ,threatProtectionLevel} = req.body;
        controlId = parseInt(controlId, 10);
        threatId = parseInt(threatId, 10);

        const hasProbability = probability !== null && probability !== "";
        const hasImpact = impact !== null && impact !== "";

        const allowedValues = ["low", "medium", "high","critical"];

        if ((hasProbability && !hasImpact) || (!hasProbability && hasImpact)) {
            return res.status(400).json({
                error: "Both Probability and Impact must be provided together."
            });
        }

        if (hasProbability && hasImpact) {
            if (
                typeof probability !== "string" || !allowedValues.includes(probability.toLowerCase().trim()) ||
                typeof impact !== "string" || !allowedValues.includes(impact.toLowerCase().trim())
            ) {
                return res.status(400).json({
                    error: "Invalid Probability or Impact value. Allowed: low, medium, high, critical."
                });
            }

            probability = probability.toLowerCase().trim();
            impact = impact.toLowerCase().trim();
        }

        const score = await getScore(probability, impact);
        if (score === null || score === undefined) {
            throw new Error("Failed to compute score. Please check input values.");
        }

        const existingEntry = await HeatmapModel.findOne({
            where: { ControlId: controlId, ThreatId: threatId, IsActive: 1  }
        });

        if (!existingEntry) {

          if (!hasProbability || !hasImpact) {
                return res.status(400).json({
                    error: "Probability and Impact are required when creating a new entry."
                });
            }

            await HeatmapModel.create({
                ControlId: controlId,
                ThreatId: threatId,
                Probability: probability,
                Impact: impact,
                Score: score,
                ThreatProtectionLevel: threatProtectionLevel,
                CreatedDate: new Date(),
                UpdatedDate: new Date()
            });
            loggerObj.writeLogInfo('addHeatMapDetails', 'Details added successfully');
        } else {
    const updateData = {
        UpdatedDate: new Date()
    };

        if (hasProbability && hasImpact) {
            updateData.Probability = probability;
            updateData.Impact = impact;
            updateData.Score = score;
        }

        if (threatProtectionLevel !== null && threatProtectionLevel !== "") {
            updateData.ThreatProtectionLevel = threatProtectionLevel;
        }

        await HeatmapModel.update(updateData, {
            where: { ControlId: controlId, ThreatId: threatId, IsActive: 1 }
        });
            loggerObj.writeLogInfo('addHeatMapDetails', 'Details updated successfully');
        }

        return res.status(200).json({ message: "Details added successfully" });

    } catch (error) {
      console.log("Error: ",error)
        loggerObj.writeLogError("addHeatMapDetails", error.message || "Unexpected error", 500, error.stack || "");
        return res.status(500).json({ error: "An error occurred while processing heatmap details." });
    }
};



exports.calculateAndUpdateScores = async (req, res) => {
    try {
        let heatmapEntries = await HeatmapModel.findAll({
            where: { 'IsActive': 1 },
            attributes: ['Id', 'Probability', 'Impact']
        });

        if (!heatmapEntries.length) {
            return res.status(404).json({ message: 'No records found to update scores' });
        }

        for (let entry of heatmapEntries) {
            if (entry.Probability && entry.Impact) {
                let score = await getScore(entry.Probability.toLowerCase(), entry.Impact.toLowerCase());
                await HeatmapModel.update(
                    { Score: score, UpdatedDate: new Date() },
                    { where: { Id: entry.Id } }
                );
            }
        }

        loggerObj.writeLogInfo('calculateAndUpdateScores', 'Scores updated successfully');
        return res.status(200).json({ message: 'Scores updated successfully' });
    } catch (error) {
        loggerObj.writeLogError(
            'calculateAndUpdateScores',
            error.message || '',
            error.statusCode || '',
            error.stack || ''
        );
        return res.status(500).json({ error: error.message || '' });
    }
};


exports.addControlOrThreatData = async (req, res, next) => {
    try {
        let { type, value } = req.body;

        if (!["control", "threat"].includes(type)) {
            return res.status(422).json({
                message: "Invalid type. It must be 'control' or 'threat'."
            });
        }

        let values = [];

        if (Array.isArray(value)) {
            values = value
                .map(v => v.name?.trim())
                .filter(v => v && v.length >= 3);
        } else if (typeof value === "string") {
            values = [value.trim()];
        } else {
            return res.status(422).json({
                message: "Invalid value format."
            });
        }

        if (values.length === 0) {
            return res.status(422).json({
                message: "Invalid value. Each name must be at least 3 characters."
            });
        }

        let modelName, colName, colId, anotherModel, anotherColId;

        if (type === "control") {
            modelName = controlModel;
            anotherModel = threatModel;
            colName = "ControlName";
            colId = "ControlId";
            anotherColId = "ThreatId";
        } else {
            modelName = threatModel;
            anotherModel = controlModel;
            colName = "ThreatName";
            colId = "ThreatId";
            anotherColId = "ControlId";
        }

        let relatedData = await anotherModel.findAll({
            where: { IsActive: 1 },
            attributes: ["Id"]
        });

        for (const name of values) {

            let ifExist = await modelName.findOne({
                where: { [colName]: name, IsActive: 1 }
            });

            if (ifExist) {
                return res.status(409).json({
                    message: `${name} already exists.`
                });
            }

            let obj = await modelName.create({
                [colName]: name,
                CreatedDate: new Date(),
                UpdatedDate: new Date()
            });

            let id = obj.Id;

            if (relatedData.length > 0) {
                let bulkInsertData = relatedData.map(item => ({
                    [colId]: id,
                    [anotherColId]: item.Id,
                    CreatedDate: new Date(),
                    UpdatedDate: new Date()
                }));

                await HeatmapModel.bulkCreate(bulkInsertData);
            }
        }

        return res.status(201).json({
            message: "Details added successfully."
        });

    } catch (error) {
        loggerObj.writeLogError(
            "addControlOrThreatData",
            error.message || "Unknown error",
            error.statusCode || 500,
            error.stack || "No stack trace available"
        );

        return res.status(500).json({
            error: "Internal server error",
            details: error.message
        });
    }
};



exports.getHeatMapDetails = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    let { userId, controlId, threatId, restore } = req.body;

    let getPreviousData = await heatmapselection.findOne({
      where: { UserId: userId, IsActive: 1 },
    });
    
    let whereCondition = ` AND ct.IsActive = 1`
    let controlWhere = [];
    let threatWhere = [];


    if (
      restore === false &&
      (!Array.isArray(controlId) ||
        controlId.length === 0 ||
        !Array.isArray(threatId) ||
        threatId.length === 0)
    ) {
      await transaction.rollback();
      return res.status(200).json({ result: [] });
    }

    if (
      Array.isArray(controlId) &&
      controlId.length > 0 &&
      Array.isArray(threatId) &&
      threatId.length > 0
    ) {
      controlWhere = controlId.map(Number);
      threatWhere = threatId.map(Number);

      if (getPreviousData) {
        await heatmapselection.update(
          {
            ControlId: controlWhere.join(","),
            ThreatId: threatWhere.join(","),
            UpdatedDate: new Date(),
          },
          { where: { UserId: userId }, transaction }
        );
      } else {
        await heatmapselection.create(
          {
            UserId: userId,
            ControlId: controlWhere.join(","),
            ThreatId: threatWhere.join(","),
            CreatedDate: new Date(),
            UpdatedDate: new Date(),
            IsActive: 1,
          },
          { transaction }
        );
      }
    } else if (restore === true && getPreviousData) {
      if (getPreviousData?.ControlId) {
        controlWhere = getPreviousData.ControlId.split(",").map(Number);
      }
      if (getPreviousData?.ThreatId) {
        threatWhere = getPreviousData.ThreatId.split(",").map(Number);
      }
    }

    await transaction.commit();

    if (controlWhere.length === 0) {
      return res.status(200).json({ result: [] });
    }

    const query = `
        SELECT 
            ct.Id, ct.ControlId, c.ControlName, ct.ThreatId, t.ThreatName,ct.ThreatProtectionLevel,
            CASE 
                WHEN Probability = 'critical' THEN 'CP' 
                WHEN Probability = 'high' THEN 'HP'
                WHEN Probability = 'medium' THEN 'MP'
                WHEN Probability = 'low' THEN 'LP'
                ELSE NULL
            END as Probability,
            CASE 
                WHEN Impact = 'critical' THEN 'CI' 
                WHEN Impact = 'high' THEN 'HI'
                WHEN Impact = 'medium' THEN 'MI'
                WHEN Impact = 'low' THEN 'LI'
                ELSE NULL   
            END as Impact,
            Score, ct.IsActive
        FROM ${heatmap} ct
        INNER JOIN ${control} c ON c.Id = ct.ControlId AND c.IsActive = 1
        INNER JOIN ${threat} t ON t.Id = ct.ThreatId  AND t.IsActive = 1
        WHERE (COALESCE(:controlId) IS NULL OR ct.ControlId IN (:controlId))
        AND (COALESCE(:threatId) IS NULL OR ct.ThreatId IN (:threatId))
        ${whereCondition}
        ORDER BY ControlId, ThreatId;
        `;

    const obj2 = await sequelize.query(query, {
      replacements: {
        controlId: controlWhere,
        threatId: threatWhere.length > 0 ? threatWhere : null,
        userId: userId
      },
      type: QueryTypes.SELECT,
    });

    let result = [];
    let temp = new Map();
    let dataObj = {};

    obj2.forEach((row) => {
      if (!temp.has(row.ControlId)) {
        if (Object.keys(dataObj).length > 0) {
          result.push(dataObj);
        }
        dataObj = {
          ControlId: row.ControlId,
          ControlName: row.ControlName,
          ThreatData: [],
        };
        temp.set(row.ControlId, true);
      }

      dataObj.ThreatData.push({
        ThreatId: row.ThreatId,
        ThreatName: row.ThreatName,
        Value: `${row.Probability}, ${row.Impact}`,
        Score: row.Score,
        Enabled: row.IsActive,
        ThreatProtectionLevel: row.ThreatProtectionLevel
      });
    });

    if (Object.keys(dataObj).length > 0) {
      result.push(dataObj);
    }

    return res.status(200).json({ result });
  } catch (error) {
    console.log(error)
  console.error("Error in getHeatMapDetails:", error);
    try {
      await transaction.rollback();
    } catch (rollbackErr) {
      console.error("Rollback failed:", rollbackErr.message);
    }
    loggerObj.writeLogError(
      "getHeatMapDetails",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.deactivateControlThreat = async (req, res, next) => {
    try {
      const { controlId, threatId } = req.body;
  
      if (
        (!Array.isArray(controlId) || controlId.length === 0) &&
        (!Array.isArray(threatId) || threatId.length === 0)
      ) {
        return res.status(400).json({ error: "At least one of controlId or threatId is required." });
      }
  
      if (Array.isArray(controlId) && controlId.length > 0) {
        const controlResult = await controlModel.update(
          { IsActive: 0 },
          {
            where: { Id: controlId.map(Number) },
          }
        );
  
        if (controlResult[0] === 0) {
          return res.status(404).json({ error: "No matching control IDs found." });
        }
      }
  
      if (Array.isArray(threatId) && threatId.length > 0) {
        const threatResult = await threatModel.update(
          { IsActive: 0 },
          {
            where: { Id: threatId.map(Number) },
          }
        );
  
        if (threatResult[0] === 0) {
          return res.status(404).json({ error: "No matching threat IDs found." });
        }
      }
  
      return res.status(200).json({ message: "Data has been updated" });
    } catch (error) {
      loggerObj.writeLogError(
        "deactivateControlThreat",
        error.message,
        error.statusCode || 500,
        error.stack || ""
      );
  
      return res.status(500).json({
        error: "Internal server error",
        details: process.env.NODE_ENV !== "production" ? error.message : undefined,
      });
    }
  };


exports.getExistingHeatMap = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    let { userId, controlId, threatId, restore } = req.body;

    let getPreviousData = await heatmapselection.findOne({
      where: { UserId: userId, IsActive: 1 },
    });
    
    let whereCondition = ` AND ct.IsActive = 1`
    let controlWhere = [];
    let threatWhere = [];

    // if (userId){
    //   whereCondition += ` AND ct.UserId = :userId`
    // }

    if (
      restore === false &&
      (!Array.isArray(controlId) ||
        controlId.length === 0 ||
        !Array.isArray(threatId) ||
        threatId.length === 0)
    ) {
      await transaction.rollback();
      return res.status(200).json({ result: [] });
    }

    if (
      Array.isArray(controlId) &&
      controlId.length > 0 &&
      Array.isArray(threatId) &&
      threatId.length > 0
    ) {
      controlWhere = controlId.map(Number);
      threatWhere = threatId.map(Number);

      if (getPreviousData) {
        await heatmapselection.update(
          {
            ControlId: controlWhere.join(","),
            ThreatId: threatWhere.join(","),
            UpdatedDate: new Date(),
          },
          { where: { UserId: userId }, transaction }
        );
      } else {
        await heatmapselection.create(
          {
            UserId: userId,
            ControlId: controlWhere.join(","),
            ThreatId: threatWhere.join(","),
            CreatedDate: new Date(),
            UpdatedDate: new Date(),
            IsActive: 1,
          },
          { transaction }
        );
      }
    } else if (restore === true && getPreviousData) {
      if (getPreviousData?.ControlId) {
        controlWhere = getPreviousData.ControlId.split(",").map(Number);
      }
      if (getPreviousData?.ThreatId) {
        threatWhere = getPreviousData.ThreatId.split(",").map(Number);
      }
    }

    await transaction.commit();

    if (controlWhere.length === 0) {
      return res.status(200).json({ result: [] });
    }

    const query = `
        SELECT 
            ct.Id, ct.ControlId, c.ControlName, ct.ThreatId, t.ThreatName,
            CASE 
                WHEN Probability = 'critical' THEN 'CP' 
                WHEN Probability = 'high' THEN 'HP'
                WHEN Probability = 'medium' THEN 'MP'
                WHEN Probability = 'low' THEN 'LP'
                ELSE NULL
            END as Probability,
            CASE 
                WHEN Impact = 'critical' THEN 'CI' 
                WHEN Impact = 'high' THEN 'HI'
                WHEN Impact = 'medium' THEN 'MI'
                WHEN Impact = 'low' THEN 'LI'
                ELSE NULL   
            END as Impact,
            Score, ct.IsActive
        FROM ${heatmap} ct
        INNER JOIN ${control} c ON c.Id = ct.ControlId AND c.IsActive = 1
        INNER JOIN ${threat} t ON t.Id = ct.ThreatId  AND t.IsActive = 1
        WHERE (COALESCE(:controlId) IS NULL OR ct.ControlId IN (:controlId))
        AND (COALESCE(:threatId) IS NULL OR ct.ThreatId IN (:threatId))
        ${whereCondition}
        ORDER BY ControlId DESC , ThreatId;
        `;

    const obj2 = await sequelize.query(query, {
      replacements: {
        controlId: controlWhere,
        threatId: threatWhere.length > 0 ? threatWhere : null,
        userId: userId
      },
      type: QueryTypes.SELECT,
    });

    let result = [];
    let temp = new Map();
    let dataObj = {};

    obj2.forEach((row) => {
      if (!temp.has(row.ControlId)) {
        if (Object.keys(dataObj).length > 0) {
          result.push(dataObj);
        }
        dataObj = {
          ControlId: row.ControlId,
          ControlName: row.ControlName,
          ThreatData: [],
        };
        temp.set(row.ControlId, true);
      }

      dataObj.ThreatData.push({
        ThreatId: row.ThreatId,
        ThreatName: row.ThreatName,
        Value: `${row.Probability}, ${row.Impact}`,
        Score: row.Score,
        Enabled: row.IsActive,
      });
    });

    if (Object.keys(dataObj).length > 0) {
      result.push(dataObj);
    }

    return res.status(200).json({ result });
  } catch (error) {
  console.error("Error in getHeatMapDetails:", error);
    try {
      await transaction.rollback();
    } catch (rollbackErr) {
      console.error("Rollback failed:", rollbackErr.message);
    }
    loggerObj.writeLogError(
      "getHeatMapDetails",
      error.message,
      error.statusCode || 500,
      error.stack || ""
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.clearProbabilityImpact = async (req, res) => {
  let { threatId, controlId, mode } = req.query;

  try {
    if (!mode || (mode !== 'single' && mode !== 'all')) {
      return res.status(400).json({
        status: "error",
        message: "Invalid mode. Use mode=single or mode=all"
      });
    }

    let query = '';
    let replacements = {};
    let whereCondition = `WHERE Id > 0`;

    if (mode === 'single') {
      if (!threatId || !controlId) {
        return res.status(400).json({
          status: "error",
          message: "For mode=single, both threatId and controlId are required"
        });
      }
      whereCondition += ` AND ThreatId = :threatId AND ControlId = :controlId`;
      replacements = { threatId, controlId };
    }

    if (mode === 'all') {
      if (threatId || controlId) {
        return res.status(400).json({
          status: "error",
          message: "For mode=all, do not provide threatId or controlId"
        });
      }
    }

    query = `UPDATE ${heatmap} SET Probability = NULL, Impact = NULL, Score = NULL, ThreatProtectionLevel = NULL ${whereCondition}`;

    await sequelize.query(query, {
      type: QueryTypes.UPDATE,
      replacements
    });

    loggerObj.writeLogInfo('clearProbabilityImpact', `Scores updated in ${mode} mode`);

    return res.status(200).json({
      status: "success",
      message: `Updated successfully in ${mode} mode`
    });

  } catch (error) {
    loggerObj.writeLogError(
      'clearProbabilityImpact',
      error.message || '',
      error.statusCode || '',
      error.stack || ''
    );
    return res.status(500).json({ error: error.message || 'Something went wrong' });
  }
};

 
exports.getcontrolthreatCount = async (req, res, next) => {
    try {
         const threatQuery = `
      SELECT COUNT(DISTINCT ThreatId) AS threatCount
      FROM ${tableAlias.heatmap}
      WHERE IsActive = 1 AND Score > 0
    `;

    const controlQuery = `
      SELECT COUNT(DISTINCT ControlId) AS controlCount
      FROM ${tableAlias.heatmap}
      WHERE IsActive = 1 AND Score > 0
    `;

    const threatObj = await sequelize.query(threatQuery, {
      type: QueryTypes.SELECT,
    });
    const controlObj = await sequelize.query(controlQuery, {
      type: QueryTypes.SELECT,
    });

        if (threatObj && controlObj) {
            return res.status(200).json({
                success: true,
                message: "Data Fetched Successfully",
                result: [
                    { "threats": threatObj[0].threatCount },
                    { "controls": controlObj[0].controlCount }
                ]
            });
        } else {
            return res
                .status(200)
                .json({
                    success: false,
                    message: "No Data Found",
                    result: [
                        { "threats": {} },
                        { "controls": {} }
                    ], totalCount: [
                        { "threats": 0 },
                        { "controls": 0 }
                    ]
                });
        }
    } catch (error) {
        var errorMessage = error.message != undefined ? error.message : "";
        var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
        var errorStack = error.stack != undefined ? error.stack : "";

        loggerObj.writeLogError(
            "getAllThreats",
            errorMessage,
            errorStatusCode,
            errorStack
        );
        return res.status(500).json({
            error: error.message ? error.message : "",
        });
    }
};
