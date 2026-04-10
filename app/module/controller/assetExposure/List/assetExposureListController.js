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
const domainEnum = tableAlias.domainEnum;
const portDetails = tableAlias.portDetails;

var paginationFunc = async (pageNumber, pageSize) => {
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

//================================================================================================================================================================================
//Total Password Leaks List
//================================================================================================================================================================================
exports.getPasswordLeaksList = async (req, res, next) => {
  var pageNumber = req.query.pageNumber,
    pageSize = req.query.pageSize;

  var paginationData = await paginationFunc(pageNumber, pageSize);

  try {
    let { domainName } = req.query;

    let replacements = {
      domainName: domainName,
      limit: parseInt(paginationData.limit),
      offset: parseInt(paginationData.offset),
    };

    const query = `
      SELECT
        COUNT(1) OVER() AS totalCount,
        pl.Email,
        pl.Password,
        pl.RawLine
      FROM ${passwordLeaks} pl
      WHERE pl.DomainName LIKE :domainName
        AND pl.IsActive = 1
      LIMIT :limit OFFSET :offset;
    `;

    const result = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (result && result.length) {
      return res.status(200).json({
        success: "True",
        message: `Password leaks list for domain ${domainName} is provided`,
        payload: result,
        payloadCount: result.length,
        netCount: result[0]["totalCount"] || 0,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Password leaks list is not provided`,
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in the log file
    loggerObj.writeLogError(
      "getPasswordLeaksList",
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
//Total Owasp Vulnerability List
//================================================================================================================================================================================
exports.getOwaspVulnList = async (req, res, next) => {
  var pageNumber = req.query.pageNumber,
    pageSize = req.query.pageSize;

  var paginationData = await paginationFunc(pageNumber, pageSize);

  try {
    let { domainName } = req.query;

    let replacements = {
      domainName: domainName,
      limit: parseInt(paginationData.limit),
      offset: parseInt(paginationData.offset),
    };
	
    const query = `
      SELECT
        COUNT(1) OVER() AS totalCount,
        ov.Affected,
        ov.Confidence,
        ov.OwaspId,
        ov.Severity,
        ov.Template,
        ov.Title
      FROM ${owaspVuln} ov
      WHERE ov.DomainName LIKE :domainName
        AND ov.IsActive = 1
      LIMIT :limit OFFSET :offset;
    `;

    const result = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (result && result.length) {
      return res.status(200).json({
        success: "True",
        message: `Owasp Vulnerability list for domain ${domainName} is provided`,
        payload: result,
        payloadCount: result.length,
        netCount: result[0]["totalCount"] || 0,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Owasp Vulnerability list is not provided`,
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in the log file
    loggerObj.writeLogError(
      "getOwaspVulnList",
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
//Total Typo Squat List
//================================================================================================================================================================================
exports.getTypoSquatList = async (req, res, next) => {
  var pageNumber = req.query.pageNumber,
    pageSize = req.query.pageSize;

  var paginationData = await paginationFunc(pageNumber, pageSize);

  try {
    let { domainName } = req.query;

    let replacements = {
      domainName: domainName,
      limit: parseInt(paginationData.limit),
      offset: parseInt(paginationData.offset),
    };
	
    const query = `
      SELECT
        COUNT(1) OVER() AS totalCount,
        ts.DomainName,
        ts.TypoSquat,
        ts.FuzzerType,
        ts.IpAddress
      FROM ${typoSquat} ts
      WHERE ts.DomainName LIKE :domainName
        AND ts.IsActive = 1
      LIMIT :limit OFFSET :offset;
    `;

    const result = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (result && result.length) {
      return res.status(200).json({
        success: "True",
        message: `Typo Squat list for domain ${domainName} is provided`,
        payload: result,
        payloadCount: result.length,
        netCount: result[0]["totalCount"] || 0,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Typo Squat list is not provided`,
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in the log file
    loggerObj.writeLogError(
      "getTypoSquatList",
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
//Domain Enumeration List 
//================================================================================================================================================================================
exports.getDomainEnumeration = async (req, res, next) => {
  try {
    let { domainName } = req.query;

    let replacements = {
      domainName: domainName,
    };

    const query = `
      SELECT
        COUNT(1) OVER() AS totalCount,
        ts.url,
        ts.host,
        ts.resolved_ip,
        ts.issued_to,
        ts.issued_o,
        ts.issuer_c,
        ts.issuer_o,
        ts.issuer_ou,
        ts.issuer_cn,
        ts.cert_sn,
        ts.cert_sha1,
        ts.cert_alg,
        ts.cert_ver,
        ts.cert_sans,
        ts.cert_exp,
        ts.cert_valid,
        ts.valid_from,
        ts.valid_till,
        ts.validity_days,
        ts.days_left,
        ts.valid_days_to_expire,
        ts.hsts_header_enabled,
        ts.ssl_tls_score
      FROM ${domainEnum} ts
      WHERE ts.host LIKE :domainName
    `;

    const rows = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (rows && rows.length) {
      const payload = rows.map(r => {
        return {
          certInfo: {
            cert_alg: r.cert_alg,
            cert_exp: Boolean(r.cert_exp),
            cert_sans: r.cert_sans,
            cert_sha1: r.cert_sha1,
            cert_sn: r.cert_sn,
            cert_valid: Boolean(r.cert_valid),
            cert_ver: r.cert_ver,
            days_left: r.days_left,
            host: r.host,
            hsts_header_enabled: Boolean(r.hsts_header_enabled),
            issued_o: r.issued_o,
            issued_to: r.issued_to,
            issuer_c: r.issuer_c,
            issuer_cn: r.issuer_cn,
            issuer_o: r.issuer_o,
            issuer_ou: r.issuer_ou,
            resolved_ip: r.resolved_ip,
            valid_days_to_expire: r.valid_days_to_expire,
            valid_from: r.valid_from,
            valid_till: r.valid_till,
            validity_days: r.validity_days
          },
          "ssl/tlsScore": r.ssl_tls_score,
          url: r.url
        };
      });

      return res.status(200).json({
        success: "True",
        message: `Domain Enumeration Data for domain ${domainName} is provided`,
        payload: payload,
        payloadCount: payload.length,
        netCount: rows[0]["totalCount"] || payload.length,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Domain Enumeration Data is not provided`,
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in the log file
    loggerObj.writeLogError(
      "getDomainEnumeration",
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
//Port Info List
//================================================================================================================================================================================
exports.getPortInfoList = async (req, res, next) => {
  var pageNumber = req.query.pageNumber,
    pageSize = req.query.pageSize;

  var paginationData = await paginationFunc(pageNumber, pageSize);

  try {
    let { domainName } = req.query;

    let replacements = {
      domainName: domainName,
      limit: parseInt(paginationData.limit),
      offset: parseInt(paginationData.offset),
    };
	
    const query = `
      SELECT
        COUNT(1) OVER() AS totalCount,
        pd.IpAddress,
        pd.DomainName,
        pd.Protocol,
        pd.Port,
        pd.State,
        pd.Name,
        pd.Product
      FROM ${portDetails} pd
      WHERE pd.DomainName LIKE :domainName
        AND pd.IsActive = 1
      LIMIT :limit OFFSET :offset;
    `;

    const result = await sequelizeDb.query(query, {
      replacements: replacements,
      type: QueryTypes.SELECT,
    });

    if (result && result.length) {
      return res.status(200).json({
        success: "True",
        message: `Port Details List for domain ${domainName} is provided`,
        payload: result,
        payloadCount: result.length,
        netCount: result[0]["totalCount"] || 0,
      });
    } else {
      return res.status(200).json({
        success: "False",
        message: `Port Details List is not provided`,
        payload: [],
        payloadCount: 0,
        netCount: 0,
      });
    }
  } catch (error) {
    var errorMessage = error.message != undefined ? error.message : "";
    var errorStatusCode = error.statusCode != undefined ? error.statusCode : "";
    var errorStack = error.stack != undefined ? error.stack : "";

    // Write error in the log file
    loggerObj.writeLogError(
      "getPortInfoList",
      errorMessage,
      errorStatusCode,
      errorStack
    );

    return res.status(500).json({
      error: error.message ? error.message : "Internal Server Error",
    });
  }
};