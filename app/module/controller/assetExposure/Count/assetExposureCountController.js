const constant = require('../../../../config/constant.js');
const tableAlias = require("../../../../config/tableAlias.js");
const loggerObj = require("../../../../core/logger.js");
const Sequelize = require('sequelize');
const { object, result } = require("underscore");
const Op = Sequelize.Op;
const { QueryTypes } = require('sequelize');
const sequelizeDb = require("../../../../core/mysql-db.js");
const passwordLeaks = tableAlias.leakedCreds;
const owaspVuln = tableAlias.owaspVuln;
const typoSquat = tableAlias.typoSquat;
const portDetails = tableAlias.portDetails;
const emailGateWay = tableAlias.emailGateWay;

//================================================================================================================================================================================
//Total Password Leaks Count
//================================================================================================================================================================================
exports.getPasswordLeaksCountByDomain = async (req, res, next) => {
  try {
    let { domainName } = req.query;
    let replacements = { domainName: domainName };

    const query = `SELECT COUNT(*) AS Count FROM ${passwordLeaks} pl
                   WHERE pl.DomainName LIKE :domainName AND pl.IsActive = 1;`;

    const result = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (result && result.length) {
      const count = result[0]["Count"] || 0;
      return res.status(200).json({
        success: "True",
        message: `Total Password Leaks Count for domain ${domainName} is Provided`,
        payload: [ {Count: count} ],
        payloadCount: 0,
        netCount: 0,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: "Total Password Leaks Count is Not Provided",
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getPasswordLeaksCountByDomain",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: error.message ? error.message : "Internal Server Error",
    });
  }
};

//================================================================================================================================================================================
//Total Owasp Vulnerability Count
//================================================================================================================================================================================
exports.getOwaspVulnCount = async (req, res, next) => {
  try {
    let { domainName } = req.query;
    let replacements = { domainName: domainName };

    const query = `SELECT COUNT(*) AS Count FROM ${owaspVuln} ov
                   WHERE ov.DomainName LIKE :domainName AND ov.IsActive = 1;`;

    const result = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (result && result.length) {
      const count = result[0]["Count"] || 0;
      return res.status(200).json({
        success: "True",
        message: `Total Owasp Vulnerability Count for domain ${domainName} is Provided`,
        payload: [ {Count: count} ],
        payloadCount: 0,
        netCount: 0,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: "Total Owasp Vulnerability Count is Not Provided",
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getOwaspVulnCount",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: error.message ? error.message : "Internal Server Error",
    });
  }
};

//================================================================================================================================================================================
//Total Typo Squat Count
//================================================================================================================================================================================
exports.getTypoSquats = async (req, res, next) => {
  try {
    let { domainName } = req.query;
    let replacements = { domainName: domainName };

    const query = `SELECT COUNT(*) AS Count FROM ${typoSquat} ts
                   WHERE ts.DomainName LIKE :domainName AND ts.IsActive = 1;`;

    const result = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (result && result.length) {
      const count = result[0]["Count"] || 0;
      return res.status(200).json({
        success: "True",
        message: `Total Typo Squat Count for domain ${domainName} is Provided`,
        payload: [ {Count: count} ],
        payloadCount: 0,
        netCount: 0,
      });
    } else {
      return res.status(200).json({ 
        success: "False",
        message: "Total Typo Squat Count is Not Provided",
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getTypoSquats",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: error.message ? error.message : "Internal Server Error",
    });
  }
};

//================================================================================================================================================================================
//Port Details
//================================================================================================================================================================================
exports.getPortInfo = async (req, res, next) => {
  try {
    let { domainName } = req.query;
    let replacements = { domainName: domainName };

    const query = `SELECT COUNT(*) AS Count FROM ${portDetails} pd
                   WHERE pd.DomainName LIKE :domainName AND pd.IsActive = 1;`;

    const result = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (result && result.length) {
      const count = result[0]["Count"] || 0;
      return res.status(200).json({
        success: "True",
        message: `Total Port Details Count for domain ${domainName} is Provided`,
        payload: [ {Count: count} ],
        payloadCount: 0,
        netCount: 0,
      });
    } else {
      return res.status(200).json({ 
        success: "False",
        message: "Port Details Count is Not Provided",
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    loggerObj.writeLogError(
      "getPortInfo",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: error.message ? error.message : "Internal Server Error",
    });
  }
};

//================================================================================================================================================================================
// Domain Email Gateway Details
//================================================================================================================================================================================
exports.getDomainEmailGatewayDetails = async (req, res, next) => {
  try {
    let { domainName } = req.query;

    let replacements = {
      domainName: domainName,
    };

    const query = `
      SELECT
        eg.DomainName,
        eg.CheckDmarc,
        eg.CheckSpf,
        eg.DkimRecord,
        eg.DkimSelector,
        eg.MxIp,
        eg.MxHosts,
        eg.Score,
        eg.Starttls
      FROM ${emailGateWay} eg
      WHERE eg.DomainName = :domainName
        AND eg.IsActive = 1
      LIMIT 1;
    `;

    const rows = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (!rows || !rows.length) {
      return res.status(200).json({
        success: "False",
        message: `Email gateway data not found for domain ${domainName}`,
        result: null,
      });
    }

    const r = rows[0];

    let mxHosts = [];
    if (r.MxHosts) {
      try {
        const parsed = JSON.parse(r.MxHosts);
        if (Array.isArray(parsed)) {
          mxHosts = parsed;
        } else if (typeof parsed === "string") {
          mxHosts = parsed.split(",").map(s => s.trim()).filter(Boolean);
        } else {
          mxHosts = String(r.MxHosts).split(",").map(s => s.trim()).filter(Boolean);
        }
      } catch (e) {
        mxHosts = String(r.MxHosts).split(",").map(s => s.trim()).filter(Boolean);
      }
    }

    const resultObj = {
      check_dmarc: r.CheckDmarc,
      check_spf: r.CheckSpf,
      dkim_record: r.DkimRecord,
      dkim_selector: r.DkimSelector,
      domainName: r.DomainName,
      "mx-IP": r.MxIp,
      "mx-hosts": mxHosts,
      score: r.Score,
      starttls: Boolean(r.Starttls),
    };

    return res.status(200).json({
      success: "True",
      message: `Email gateway data for domain ${domainName} is provided`,
      result: resultObj,
    });
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in the log file
    loggerObj.writeLogError(
      "getDomainEmailGatewayDetails",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: error.message ? error.message : "Internal Server Error",
    });
  }
};